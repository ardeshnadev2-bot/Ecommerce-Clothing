import asyncio
import traceback
from playwright.async_api import async_playwright
import re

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
    
    for i, item in enumerate(items):
        try:
            # 1. Image
            img_el = await item.query_selector('img.s-image')
            if not img_el:
                print(f"Item {i+1}: skipped - no img.s-image")
                continue
            img_url = await img_el.get_attribute("src")
            if not img_url or "placeholder" in img_url:
                print(f"Item {i+1}: skipped - placeholder image")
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
                print(f"Item {i+1}: skipped - no h2s")
                continue
                
            if not title:
                print(f"Item {i+1}: skipped - empty title")
                continue
                
            # 3. Rating
            rating_el = await item.query_selector('.a-icon-alt')
            rating_str = await rating_el.get_attribute("innerHTML") if rating_el else "4.2 out of 5 stars"
            rating_match = re.search(r"([0-9.]+)\s+out", rating_str)
            rating = float(rating_match.group(1)) if rating_match else 4.2
            
            # 4. Price
            price_whole_el = await item.query_selector('.a-price-whole')
            price_str = await price_whole_el.inner_text() if price_whole_el else ""
            price_str = re.sub(r"[^\d]", "", price_str)
            discounted_price = int(price_str) if price_str else 1999
            
            # Original price
            price_orig_el = await item.query_selector('.a-text-price span.a-offscreen')
            if not price_orig_el:
                price_orig_el = await item.query_selector('.a-text-price')
            orig_price_str = await price_orig_el.inner_text() if price_orig_el else ""
            orig_price_str = re.sub(r"[^\d]", "", orig_price_str)
            original_price = int(orig_price_str) if orig_price_str else int(discounted_price * 1.3)
            
            if original_price < discounted_price:
                original_price = int(discounted_price * 1.3)
                
            # Division by zero check
            if original_price == 0:
                print(f"Item {i+1}: skipped - original price is 0")
                continue
                
            discount_pct = int(((original_price - discounted_price) / original_price) * 100)
            if discount_pct <= 0 or discount_pct >= 90:
                discount_pct = 20
                original_price = int(discounted_price / (1 - discount_pct/100))
            
            high_res_img = clean_image_url(img_url)
            
            # Extract number of reviews
            num_reviews_el = await item.query_selector('.a-size-base.s-underline-text')
            num_reviews_str = await num_reviews_el.inner_text() if num_reviews_el else "15"
            num_reviews = int(re.sub(r"[^\d]", "", num_reviews_str)) if re.sub(r"[^\d]", "", num_reviews_str) else 15
            
            products.append({
                "name": title,
                "brand": brand,
                "originalPrice": original_price,
                "discountPercentage": discount_pct,
                "images": [high_res_img],
                "averageRating": rating,
                "numReviews": num_reviews
            })
            print(f"Item {i+1}: Success!")
        except Exception as e:
            print(f"Item {i+1}: Error - {e}")
            traceback.print_exc()
            
    return products

async def main():
    url = "https://www.amazon.in/s?k=sari+for+women&crid=7FUA9D1L34E9&sprefix=sar+for+women%2Caps%2C327&ref=nb_sb_ss_mvt-t11-ranker_1_13"
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
        )
        page = await context.new_page()
        products = await scrape_page(page, url)
        print(f"Total successes: {len(products)}")
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
