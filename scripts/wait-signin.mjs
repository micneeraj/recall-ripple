import { chromium } from 'playwright';
const browser = await chromium.connectOverCDP('http://localhost:9333');
const page = browser.contexts()[0].pages()[0];
const end = Date.now() + 14 * 60 * 1000; let stable = 0;
while (Date.now() < end) {
  await new Promise((r) => setTimeout(r, 2000));
  const urls = browser.contexts()[0].pages().map((p) => p.url());
  if (urls.some((u) => /^https:\/\/micneeraj\.atlassian\.net\/(jira|wiki)\//.test(u))) stable++; else stable = 0;
  if (stable >= 3) { console.log('SIGNED_IN'); break; }
}
if (stable < 3) console.log('TIMEOUT');
await browser.close();
