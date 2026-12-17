// Connects to the ONE open browser window (scripts/browser-host.mjs) and runs a step file.
// Usage: node scripts/drive.mjs <steps.mjs>   (steps.mjs default-exports async ({ page, ctx, shot }) => ...)
import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const browser = await chromium.connectOverCDP('http://localhost:9333');
const ctx = browser.contexts()[0];
const page = ctx.pages().find((p) => /atlassian\.net/.test(p.url())) ?? ctx.pages()[0];
const shot = async (name) => { await page.bringToFront(); return page.screenshot({ path: path.resolve(import.meta.dirname, `../eval/shots/${name}.png`) }); };
const steps = await import(pathToFileURL(path.resolve(process.argv[2])).href);
try { await steps.default({ page, ctx, shot }); } finally { await browser.close(); } // closes only this connection, not the window
