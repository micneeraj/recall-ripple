export default async ({ page, shot }) => {
  await page.getByRole('button', { name: /Confirm selected/i }).first().click({ timeout: 15000 });
  const start = Date.now(); let last = '';
  while (Date.now() - start < 200000) {
    await page.waitForTimeout(8000);
    const t = await page.evaluate(() => document.body.innerText);
    const tail = t.slice(-1800);
    if (tail === last && Date.now() - start > 30000) break;
    last = tail;
  }
  await shot('rovo-run1-after-confirm');
  const t = await page.evaluate(() => document.body.innerText);
  const i = t.lastIndexOf('Sent by Rovo');
  console.log('ROVO_REPLY', t.slice(i, i + 2200).replace(/\n+/g, ' | '));
};
