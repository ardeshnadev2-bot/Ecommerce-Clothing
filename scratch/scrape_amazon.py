import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        # Launch browser headlessly
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        
        # Navigate to the Amazon URL
        url = "https://www.amazon.in/s?k=lehanga+for+women&crid=P8VRNBFV4VG7&sprefix=lehanga+for+women%2Caps%2C354&ref=nb_sb_noss_2"
        print(f"Navigating to: {url}")
        
        # Set user agent to sound natural
        await page.set_extra_http_headers({
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        })
        
        await page.goto(url, wait_until="domcontentloaded")
        
        # Let's wait a bit for images to load
        await page.wait_for_timeout(3000)
        
        # Extract images
        images = await page.query_selector_all("img.s-image")
        print(f"Found {len(images)} product images on page 1")
        
        for i, img in enumerate(images[:5]):
            src = await img.get_attribute("src")
            alt = await img.get_attribute("alt")
            print(f"Image {i+1}: {alt[:30]}... -> {src}")
            
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
