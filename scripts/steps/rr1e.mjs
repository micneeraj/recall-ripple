export default async ({ page, shot }) => {
  await page.getByRole('button', { name: 'View app actions' }).first().click({ timeout: 10000 });
  await page.waitForTimeout(2500);
  const items = await page.evaluate(() => [...document.querySelectorAll('[role="menu"] *, [role="dialog"] *, [data-testid*="app"]')].map((e) => e.children.length === 0 ? e.textContent.trim() : '').filter(Boolean).slice(0, 40));
  console.log('MENU', JSON.stringify(items));
  await shot('rr1-appactions');
};
