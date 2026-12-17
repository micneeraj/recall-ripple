export default async ({ page, shot }) => {
  await page.getByRole('button', { name: /apps|app panels|more/i }).first().waitFor({ timeout: 5000 }).catch(() => {});
  await page.mouse.click(1232, 369);
  await page.waitForTimeout(3000);
  const items = await page.evaluate(() => [...document.querySelectorAll('[role="menuitem"],[role="menuitemcheckbox"],[role="option"],button')].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 60));
  console.log('ITEMS', JSON.stringify(items.filter((s) => s.length < 60)));
  await shot('rr1-appsmenu');
};
