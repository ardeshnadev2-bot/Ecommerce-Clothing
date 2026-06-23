import asyncio
from playwright.async_api import async_playwright
import re

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        
        url = "https://www.amazon.in/s?k=sari+for+women&crid=7FUA9D1L34E9&sprefix=sar+for+women%2Caps%2C327&ref=nb_sb_ss_mvt-t11-ranker_1_13"
        print(f"Loading URL: {url}")
        
        await page.set_extra_http_headers({
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        })
        
        await page.goto(url, wait_until="domcontentloaded")
        await page.evaluate("window.scrollBy(0, 1500)")
        await asyncio.sleep(2)
        
        items = await page.query_selector_all('div[data-component-type="s-search-result"]')
        print(f"Total search result items: {len(items)}")
        
        for i, item in enumerate(items[:15]):
            try:
                img_el = await item.query_selector('img.s-image')
                if not img_el:
                    print(f"Item {i+1}: skipped (no img.s-image)")
                    continue
                img_url = await img_el.get_attribute("src")
                
                h2s = await item.query_selector_all("h2")
                if len(h2s) >= 2:
                    brand = (await h2s[0].inner_text()).strip()
                    title = (await h2s[1].inner_text()).strip()
                elif len(h2s) == 1:
                    brand = "E-Commerce"
                    title = (await h2s[0].inner_text()).strip()
                else:
                    print(f"Item {i+1}: skipped (no h2s)")
                    continue
                
                # Check reviews element
                num_reviews_el = await item.query_selector('.a-size-base.s-underline-text')
                num_reviews_str = await num_reviews_el.inner_text() if num_reviews_el else "15"
                num_reviews = int(re.sub(r"[^\d]", "", num_reviews_str)) if re.sub(r"[^\d]", "", num_reviews_str) else 15
                
                print(f"Item {i+1}: success - {brand} | {title[:20]} | reviews={num_reviews}")
            except Exception as e:
                print(f"Item {i+1}: Error - {e}")
                
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
