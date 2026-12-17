export default async ({ page, shot }) => {
  await page.goto('https://admin.atlassian.com/o/a04fa53e-e9cb-42db-9f22-ba0e02deaaa7/meters/ai-credit/allocation-group/012f6af7-c561-3a2d-a2c9-2c21751210ab?tab=usage', { waitUntil: 'load' });
  await page.waitForTimeout(14000);
  const t = (await page.locator('body').innerText()).replace(/\n+/g, ' | ');
  const a = t.indexOf('Credits this period');
  console.log('METER', t.slice(a, a + 80), '||', t.slice(t.indexOf('Monthly allowance'), t.indexOf('Monthly allowance') + 90), '||', t.slice(t.indexOf('pay as you go'), t.indexOf('pay as you go') + 80));
  const rows = t.match(/Dec \d+, 2026[^|]*\|[^|]*\|[^|]*/g);
  console.log('ROWS', JSON.stringify(rows?.slice(0, 12)));
  await shot('meter-after');
};
