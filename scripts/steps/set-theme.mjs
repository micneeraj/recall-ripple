export default async ({ page, shot }) => {
  const want = process.env.THEME; // Dark | Light
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/RR-1', { waitUntil: 'load' });
  await page.waitForTimeout(9000);
  await page.mouse.click(1252, 27);
  await page.waitForTimeout(1500);
  await page.getByText('Theme', { exact: true }).first().click();
  await page.waitForTimeout(1500);
  await shot('theme-menu');
  const opts = await page.evaluate(() => [...document.querySelectorAll('[role=menuitemradio],[role=radio],[role=option],label,button')].map((e) => e.textContent.trim()).filter((s) => /^(Light|Dark|Auto|Sync|Match|System)/i.test(s)));
  console.log('OPTIONS', JSON.stringify(opts));
  await page.getByText(new RegExp('^' + want), { exact: false }).first().click({ timeout: 8000 });
  await page.waitForTimeout(3000);
  await shot('theme-' + want);
};
