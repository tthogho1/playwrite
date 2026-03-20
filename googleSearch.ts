import { chromium } from 'playwright';

// Search term to look up on Google
const SEARCH_TERM = 'Iran';

async function runGoogleSearch(searchTerm: string): Promise<void> {
  // Launch Chromium in headless mode
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    // Navigate to Google homepage
    await page.goto('https://www.google.com');

    // Locate the main search input and type the search term
    const searchInput = page.locator('textarea[name="q"], input[name="q"]').first();
    await searchInput.fill(searchTerm);

    // Submit the search by pressing Enter and wait for results to load
    await Promise.all([
      page.waitForLoadState('domcontentloaded'),
      searchInput.press('Enter'),
    ]);

    // Log the current page URL after navigation
    console.log('Results URL:', page.url());

    // Collect the first 3–5 result links from the search results page
    const resultLinks = page.locator('a[href]:has(h3)');
    const count = Math.min(await resultLinks.count(), 5);

    console.log(`\nTop ${count} result link(s):`);
    for (let i = 0; i < count; i++) {
      const href = await resultLinks.nth(i).getAttribute('href');
      const title = await resultLinks.nth(i).locator('h3').textContent();
      console.log(`  ${i + 1}. [${title?.trim()}] ${href}`);
    }
  } finally {
    // Close the browser regardless of success or failure
    await browser.close();
  }
}

runGoogleSearch(SEARCH_TERM).catch((err) => {
  console.error('Script failed:', err);
  process.exit(1);
});
