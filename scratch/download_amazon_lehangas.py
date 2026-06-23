import asyncio
import os
import re
import json
import requests
from playwright.async_api import async_playwright

# Setup paths
FRONTEND_IMAGES_DIR = r"c:\123\123\frontend\public\images\products"
METADATA_FILE = r"c:\123\123\backend\utils\lehenga_products.json"

os.makedirs(FRONTEND_IMAGES_DIR, exist_ok=True)
os.makedirs(os.path.dirname(METADATA_FILE), exist_ok=True)

# Suffix list for cleaning Amazon image URLs to high-res
def clean_image_url(url):
    # E.g. https://m.media-amazon.com/images/I/71a2Jp0A4zL._AC_UL320_.jpg -> https://m.media-amazon.com/images/I/71a2Jp0A4zL.jpg
    # E.g. https://m.media-amazon.com/images/I/81dG2q9d8QL._SR38,50_.jpg -> https://m.media-amazon.com/images/I/81dG2q9d8QL.jpg
    match = re.search(r"(https://m\.media-amazon\.com/images/I/[A-Za-z0-9_-]+)\.", url)
    if match:
        return match.group(1) + ".jpg"
    return url

async def scrape_page(page, url):
    print(f"Loading URL: {url}")
    await page.goto(url, wait_until="domcontentloaded")
    
    # Scroll down gradually to load lazy images
    print("Scrolling to load all products and images...")
    for scroll in range(10):
        await page.evaluate("window.scrollBy(0, 800)")
        await asyncio.sleep(0.5)
    
    # Wait another second to be safe
    await asyncio.sleep(1)
    
    products = []
    # Find all search result items
    items = await page.query_selector_all('div[data-component-type="s-search-result"]')
    print(f"Found {len(items)} product elements on this page.")
    
    for item in items:
        try:
            # 1. Image
            img_el = await item.query_selector('img.s-image')
            if not img_el:
                continue
            img_url = await img_el.get_attribute("src")
            if not img_url or "placeholder" in img_url:
                continue
                
            # 2. Title
            title_el = await item.query_selector('h2 a span')
            if not title_el:
                title_el = await item.query_selector('.a-size-base-plus.a-color-base.a-text-normal')
            title = await title_el.inner_text() if title_el else ""
            title = title.strip()
            if not title:
                continue
                
            # 3. Brand
            brand_el = await item.query_selector('.s-line-clamp-1')
            if not brand_el:
                brand_el = await item.query_selector('.a-size-base-plus.a-color-base')
            brand = await brand_el.inner_text() if brand_el else "E-Commerce"
            brand = brand.strip()
            
            # 4. Rating
            rating_el = await item.query_selector('.a-icon-alt')
            rating_str = await rating_el.get_attribute("innerHTML") if rating_el else "4.2 out of 5 stars"
            # Extract rating float, e.g. "4.3 out of 5 stars" -> 4.3
            rating_match = re.search(r"([0-9.]+)\s+out", rating_str)
            rating = float(rating_match.group(1)) if rating_match else 4.2
            
            # 5. Price
            price_whole_el = await item.query_selector('.a-price-whole')
            price_str = await price_whole_el.inner_text() if price_whole_el else ""
            price_str = re.sub(r"[^\d]", "", price_str)
            discounted_price = int(price_str) if price_str else 2999
            
            # Original price (if discount exists)
            price_orig_el = await item.query_selector('.a-text-price span.a-offscreen')
            if not price_orig_el:
                price_orig_el = await item.query_selector('.a-text-price')
            orig_price_str = await price_orig_el.inner_text() if price_orig_el else ""
            orig_price_str = re.sub(r"[^\d]", "", orig_price_str)
            original_price = int(orig_price_str) if orig_price_str else int(discounted_price * 1.25)
            
            # Ensure originalPrice is greater than or equal to discountedPrice
            if original_price < discounted_price:
                original_price = int(discounted_price * 1.25)
                
            discount_pct = int(((original_price - discounted_price) / original_price) * 100)
            if discount_pct <= 0 or discount_pct >= 90:
                discount_pct = 20
                original_price = int(discounted_price / (1 - discount_pct/100))
            
            # Clean image URL to high-res
            high_res_img = clean_image_url(img_url)
            
            products.append({
                "name": title,
                "brand": brand,
                "originalPrice": original_price,
                "discountPercentage": discount_pct,
                "images": [high_res_img],
                "averageRating": rating,
                "numReviews": int(re.sub(r"[^\d]", "", await (await item.query_selector('.a-size-base.s-underline-text')).inner_text())) if await item.query_selector('.a-size-base.s-underline-text') else 12
            })
        except Exception as e:
            # Skip any single error product
            continue
            
    return products

async def main():
    base_url = "https://www.amazon.in/s?k=lehanga+for+women&crid=P8VRNBFV4VG7&sprefix=lehanga+for+women%2Caps%2C354&ref=nb_sb_noss_2"
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        # Use a real user agent
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
        )
        page = await context.new_page()
        
        all_products = []
        page_num = 1
        
        while len(all_products) < 120 and page_num <= 4:
            url = base_url if page_num == 1 else f"{base_url}&page={page_num}"
            try:
                products = await scrape_page(page, url)
                if not products:
                    print("No more products found, stopping scraping.")
                    break
                all_products.extend(products)
                print(f"Total products collected so far: {len(all_products)}")
                page_num += 1
            except Exception as e:
                print(f"Error scraping page {page_num}: {e}")
                break
                
        await browser.close()
        
    # Keep only unique products based on image URL
    seen_images = set()
    unique_products = []
    for prod in all_products:
        img_url = prod["images"][0]
        if img_url not in seen_images:
            seen_images.add(img_url)
            unique_products.append(prod)
            
    print(f"Total unique products: {len(unique_products)}")
    
    # Download images and prepare final metadata
    final_products = []
    count = 1
    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
    })
    
    for prod in unique_products:
        if count > 100:
            break
            
        img_url = prod["images"][0]
        filename = f"lehenga_{count}.jpg"
        filepath = os.path.join(FRONTEND_IMAGES_DIR, filename)
        
        print(f"[{count}/100] Downloading image: {img_url} ...")
        try:
            res = session.get(img_url, timeout=15)
            if res.status_code == 200:
                with open(filepath, "wb") as f:
                    f.write(res.content)
                
                # Check if it's a valid image and not empty
                if os.path.getsize(filepath) > 1000:
                    # Update product images property to match public folder relative path
                    prod["images"] = [f"/images/products/{filename}"]
                    final_products.append(prod)
                    count += 1
                else:
                    print(f"Downloaded image {filename} was too small or corrupt, skipping.")
                    if os.path.exists(filepath):
                        os.remove(filepath)
            else:
                print(f"Failed to download image: HTTP {res.status_code}")
        except Exception as e:
            print(f"Error downloading image {img_url}: {e}")
            
    print(f"Successfully downloaded {len(final_products)} images.")
    
    # Save metadata JSON
    with open(METADATA_FILE, "w", encoding="utf-8") as f:
        json.dump(final_products, f, indent=2, ensure_ascii=False)
    print(f"Saved product metadata to {METADATA_FILE}")

if __name__ == "__main__":
    asyncio.run(main())
