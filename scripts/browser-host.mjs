// Keeps ONE visible browser window open on a local debugging port so Neeraj signs in once
// and every later check (scripts/drive.mjs) runs in that same window. Profile lives in .playwright-session (git-ignored).
import { chromium } from 'playwright';
import path from 'node:path';
const dir = path.resolve(import.meta.dirname, '../.playwright-session/profile');
const ctx = await chromium.launchPersistentContext(dir, { headless: false, viewport: null, args: ['--remote-debugging-port=9333', '--window-size=1360,940'] });
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto('https://micneeraj.atlassian.net/jira/your-work');
console.log('HOST_READY');
ctx.on('close', () => process.exit(0));
setInterval(() => {}, 1 << 30);
