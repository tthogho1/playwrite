import { execSync } from 'child_process';

// ─── Helper: run an agent-browser command and return stdout ───
function ab(command: string): string {
  try {
    return execSync(`agent-browser ${command}`, {
      encoding: 'utf-8',
      timeout: 30_000,
    }).trim();
  } catch (err: any) {
    console.error(`agent-browser command failed: ${command}`);
    console.error(err.stderr ?? err.message);
    throw err;
  }
}

// ─── Helper: run a command and parse the JSON response ───
function abJson<T = any>(command: string): T {
  const raw = ab(`${command} --json`);
  return JSON.parse(raw) as T;
}

// ─── Main workflow ───
async function main(): Promise<void> {
  const searchTerm = 'Iran';

  console.log('=== agent-browser: Search Demo (DuckDuckGo) ===\n');

  // 1. Open DuckDuckGo (bot-friendly, no CAPTCHA)
  console.log('1) Opening DuckDuckGo…');
  ab('open https://duckduckgo.com');

  // 2. Wait for the page to be fully loaded
  ab('wait --load networkidle');

  // 3. Take a snapshot of interactive elements to discover refs
  console.log('2) Taking snapshot of interactive elements…');
  const snapshot = ab('snapshot -i');
  console.log(snapshot);

  // 4. Fill the search box and submit
  console.log(`\n3) Filling search box with "${searchTerm}"…`);
  ab(`fill "input[name=q]" "${searchTerm}"`);

  // 5. Submit the form
  console.log('4) Submitting search…');
  ab('press Enter');

  // 6. Wait for the results page to settle
  ab('wait --load networkidle');

  // 7. Get the result page URL & title
  const url = ab('get url');
  const title = ab('get title');
  console.log(`\n5) Results page: ${title}`);
  console.log(`   URL: ${url}`);

  // 8. Take a screenshot of the results page
  const screenshotPath = './search-results.png';
  ab(`screenshot ${screenshotPath}`);
  console.log(`\n6) Screenshot saved to ${screenshotPath}`);

  // 9. Grab a new snapshot and print result headings
  console.log('\n7) Search result snapshot (interactive elements):');
  const resultsSnapshot = ab('snapshot -i -c');
  console.log(resultsSnapshot);

  // 10. Close the browser
  ab('close');
  console.log('\n✓ Done – browser closed.');
}

main().catch((err) => {
  // Make sure the browser is closed on error
  try { ab('close'); } catch { /* ignore */ }
  console.error('Script failed:', err.message);
  process.exit(1);
});
