import asyncio
import os
import re
import json
import requests
from playwright.async_api import async_playwright

# Setup paths
FRONTEND_IMAGES_DIR = r"c:\123\123\frontend\public\images\products\nightwear"
METADATA_FILE = r"c:\123\123\backend\utils\nightwear_products.json"

os.makedirs(FRONTEND_IMAGES_DIR, exist_ok=True)
os.makedirs(os.path.dirname(METADATA_FILE), exist_ok=True)

# Suffix list for cleaning Amazon image URLs to high-res
def clean_image_url(url):
    match = re.search(r"(https://m\.media-amazon\.com/images/I/[A-Za-z0-9_-]+)\.", url)
    if match:
        return match.group(1) + ".jpg"
    return url

async def scrape_page(page, url):
    print(f"Loading URL: {url}")
    await page.goto(url, wait_until="domcontentloaded")
    
    # Scroll down gradually to load lazy images
    print("Scrolling to load all products and images...")
    for scroll in range(12):
        await page.evaluate("window.scrollBy(0, 800)")
        await asyncio.sleep(0.4)
    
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
                
            # 2. Brand & Title from H2 elements
            h2s = await item.query_selector_all("h2")
            if len(h2s) >= 2:
                brand = (await h2s[0].inner_text()).strip()
                title = (await h2s[1].inner_text()).strip()
            elif len(h2s) == 1:
                brand = "E-Commerce"
                title = (await h2s[0].inner_text()).strip()
            else:
                continue
                
            if not title:
                continue
                
            # 3. Rating
            rating_el = await item.query_selector('.a-icon-alt')
            rating_str = await rating_el.inner_text() if rating_el else "4.2 out of 5 stars"
            if not rating_str:
                rating_str = "4.2 out of 5 stars"
            rating_match = re.search(r"([0-9.]+)", rating_str)
            rating = float(rating_match.group(1)) if rating_match else 4.2
            
            # 4. Price
            price_whole_el = await item.query_selector('.a-price-whole')
            price_str = await price_whole_el.inner_text() if price_whole_el else ""
            price_str = re.sub(r"[^\d]", "", price_str)
            discounted_price = int(price_str) if price_str else 899
            
            # Original price
            price_orig_el = await item.query_selector('.a-text-price span.a-offscreen')
            if not price_orig_el:
                price_orig_el = await item.query_selector('.a-text-price')
            orig_price_str = await price_orig_el.inner_text() if price_orig_el else ""
            orig_price_str = re.sub(r"[^\d]", "", orig_price_str)
            original_price = int(orig_price_str) if orig_price_str else int(discounted_price * 1.4)
            
            if original_price < discounted_price:
                original_price = int(discounted_price * 1.4)
                
            discount_pct = int(((original_price - discounted_price) / original_price) * 100)
            if discount_pct <= 0 or discount_pct >= 90:
                discount_pct = 25
                original_price = int(discounted_price / (1 - discount_pct/100))
            
            high_res_img = clean_image_url(img_url)
            
            # Extract number of reviews
            num_reviews_el = await item.query_selector('.a-size-base.s-underline-text')
            num_reviews_str = await num_reviews_el.inner_text() if num_reviews_el else "25"
            num_reviews = int(re.sub(r"[^\d]", "", num_reviews_str)) if re.sub(r"[^\d]", "", num_reviews_str) else 25
            
            products.append({
                "name": title,
                "brand": brand,
                "originalPrice": original_price,
                "discountPercentage": discount_pct,
                "images": [high_res_img],
                "averageRating": rating,
                "numReviews": num_reviews
            })
        except Exception as e:
            continue
            
    return products

async def main():
    base_url = "https://www.amazon.in/s?k=nightwear+for+men&crid=1IVCYCYYMHX0O&sprefix=nightwear+for+men%2Caps%2C362&ref=nb_sb_noss_1"
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
        )
        page = await context.new_page()
        
        all_products = []
        page_num = 1
        
        while len(all_products) < 140 and page_num <= 5:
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
        
    # Deduplicate
    seen_images = set()
    unique_products = []
    for prod in all_products:
        img_url = prod["images"][0]
        if img_url not in seen_images:
            seen_images.add(img_url)
            unique_products.append(prod)
            
    print(f"Total unique products found: {len(unique_products)}")
    
    # Download images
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
        filename = f"nightwear_{count}.jpg"
        filepath = os.path.join(FRONTEND_IMAGES_DIR, filename)
        
        print(f"[{count}/100] Downloading image: {img_url} ...")
        try:
            res = session.get(img_url, timeout=15)
            if res.status_code == 200:
                with open(filepath, "wb") as f:
                    f.write(res.content)
                
                if os.path.getsize(filepath) > 1000:
                    prod["images"] = [f"/images/products/nightwear/{filename}"]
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
            
    print(f"Successfully downloaded {len(final_products)} nightwear images.")
    
    # Save metadata JSON
    with open(METADATA_FILE, "w", encoding="utf-8") as f:
        json.dump(final_products, f, indent=2, ensure_ascii=False)
    print(f"Saved product metadata to {METADATA_FILE}")

if __name__ == "__main__":
    asyncio.run(main())
