export default async ({ page, shot }) => {
  await page.getByRole('button', { name: /Change agent/i }).first().click({ timeout: 10000 });
  await page.waitForTimeout(3000);
  const search = page.getByPlaceholder(/search/i).last();
  await search.fill('Recall Ripple').catch(() => {});
  await page.waitForTimeout(4000);
  const txt = await page.evaluate(() => [...document.querySelectorAll('[role="dialog"] *, [role="listbox"] *, [role="menu"] *')].filter((e) => e.children.length === 0).map((e) => e.textContent.trim()).filter(Boolean).slice(0, 40));
  console.log('PICKER', JSON.stringify(txt));
  await shot('rovo-picker');
};
