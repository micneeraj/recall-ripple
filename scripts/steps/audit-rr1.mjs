export default async ({ page }) => {
  process.env.OPEN_AUDIT = '1';
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/RR-1', { waitUntil: 'load' });
  await page.waitForTimeout(14000);
  const fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  await fr.getByRole('button', { name: /Audit trail/ }).click();
  await page.waitForTimeout(1000);
  console.log((await fr.locator('body').innerText()).replace(/\n+/g, ' | '));
};
