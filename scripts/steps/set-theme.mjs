export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/RR-1', { waitUntil: 'load' });
  await page.waitForTimeout(8000);
  await page.getByRole('button', { name: /profile|account/i }).first().click({ timeout: 8000 });
  await page.waitForTimeout(2500);
  await shot('avatar-menu');
  console.log((await page.evaluate(() => document.body.innerText)).match(/Theme[\s\S]{0,120}/i)?.[0] || 'no theme text');
};
