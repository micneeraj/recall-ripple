// Real Rovo run: ISSUE=RR-x, optional PROMPT. Opens a NEW chat with Recall Ripple, confirms the write, prints the reply.
export default async ({ page, shot }) => {
  const issue = process.env.ISSUE;
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/' + issue, { waitUntil: 'load' });
  await page.waitForTimeout(9000);
  await page.getByRole('button', { name: /Ask Rovo/i }).first().click({ timeout: 15000 });
  await page.waitForTimeout(5000);
  await page.getByRole('button', { name: /Change agent/i }).first().click({ timeout: 10000 });
  await page.waitForTimeout(2000);
  await page.getByPlaceholder(/search/i).last().fill('Recall Ripple');
  await page.waitForTimeout(3000);
  await page.getByText('Recall Ripple', { exact: true }).last().click();
  await page.waitForTimeout(4000);
  await page.locator('[contenteditable="true"], textarea').last().click();
  await page.keyboard.type(process.env.PROMPT || `Check decision ${issue} against its new notice.`, { delay: 10 });
  await page.keyboard.press('Enter');
  const start = Date.now(); let confirmed = 0, last = '';
  while (Date.now() - start < 170000) {
    await page.waitForTimeout(6000);
    const b = page.getByRole('button', { name: /Confirm selected/i }).first();
    if (await b.count() && await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); confirmed++; await page.waitForTimeout(3000); continue; }
    const t = (await page.evaluate(() => document.body.innerText)).slice(-1600);
    if (confirmed && /verdict for decision|has been created|could not|failed/i.test(t)) break;
    last = t;
  }
  const t = await page.evaluate(() => document.body.innerText);
  const i = t.indexOf('Sent by user');
  console.log('CONFIRMS', confirmed, 'SECONDS', Math.round((Date.now() - start) / 1000));
  console.log('CHAT', t.slice(i, i + 3500).replace(/\n+/g, ' | '));
};
