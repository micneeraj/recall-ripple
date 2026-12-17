export default async ({ page, shot }) => {
  await page.waitForTimeout(15000);
  console.log('URL', page.url().slice(0, 130));
  console.log('TEXT', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 700));
  await shot('demo-2');
};
