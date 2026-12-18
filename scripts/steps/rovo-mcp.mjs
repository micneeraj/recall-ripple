export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/jira/your-work', { waitUntil: 'load' });
  await page.waitForTimeout(8000);
  await page.getByRole('button', { name: /Ask Rovo/i }).first().click({ timeout: 15000 });
  await page.waitForTimeout(5000);
  const box = page.locator('[contenteditable="true"], textarea').last();
  await box.click();
  await page.keyboard.type('Use the Recall Ripple (read only) tools to list the closed safety decisions and their status.', { delay: 10 });
  await page.keyboard.press('Enter');
  const start = Date.now(); let last = '';
  while (Date.now() - start < 150000) {
    await page.waitForTimeout(7000);
    const b = page.getByRole('button', { name: /Confirm selected|Allow|Run/i }).first();
    if (await b.count() && await b.isVisible().catch(() => false)) { console.log('CONFIRM_BUTTON'); await b.click().catch(() => {}); await page.waitForTimeout(3000); continue; }
    const t = (await page.evaluate(() => document.body.innerText)).slice(-1500);
    if (/Good response/.test(t) && t === last) break;
    last = t;
  }
  const t = await page.evaluate(() => document.body.innerText);
  const i = t.indexOf('Sent by user');
  console.log('CHAT', t.slice(i, i + 2500).replace(/\n+/g, ' | '));
  await shot('rovo-mcp');
};
