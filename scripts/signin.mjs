// Opens a visible browser so Neeraj can sign in to Jira himself. As soon as Jira loads, the session is
// saved to .playwright-session/state.json (git-ignored) so later headless runs can reuse it.
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
const dir = path.resolve(import.meta.dirname, '../.playwright-session');
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 } });
const page = await ctx.newPage();
await page.goto('https://micneeraj.atlassian.net/jira/your-work');
console.log('WAITING_FOR_SIGNIN');
const deadline = Date.now() + 15 * 60 * 1000;
let ok = false, stable = 0;
while (Date.now() < deadline) {
  await new Promise((r) => setTimeout(r, 2000));
  let url = ''; try { url = page.url(); } catch { break; }
  if (/^https:\/\/micneeraj\.atlassian\.net\/(jira|wiki)\//.test(url)) stable++; else stable = 0;
  if (stable >= 4) { ok = true; break; }
}
if (ok) { await ctx.storageState({ path: path.join(dir, 'state.json') }); console.log('SIGNED_IN_SAVED'); } else console.log('TIMEOUT');
await browser.close();
