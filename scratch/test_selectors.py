import asyncio
from playwright.async_api import async_playwright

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
        
        if items:
            for i, item in enumerate(items[:5]):
                print(f"\n--- Item {i+1} ---")
                
                # Check all img tags inside item
                imgs = await item.query_selector_all("img")
                print(f"Img tags count: {len(imgs)}")
                for j, img in enumerate(imgs):
                    src = await img.get_attribute("src")
                    cls = await img.get_attribute("class")
                    print(f"  Img {j+1}: src={src[:50]}... class={cls}")
                
                # Check all h2 tags
                h2s = await item.query_selector_all("h2")
                print(f"H2 tags count: {len(h2s)}")
                for j, h2 in enumerate(h2s):
                    text = await h2.inner_text()
                    print(f"  H2 {j+1}: text={text[:60]}")
                    
                # Let's print the outerHTML of the item header
                html = await item.inner_html()
                print(f"HTML sample (first 300 chars): {html[:300]}")
                
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
