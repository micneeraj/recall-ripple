export default async ({ page, shot }) => {
  await page.goto('https://developer.atlassian.com/console/myapps/9f6a4826-4c58-48ff-9fb3-2d06e64c18ec/manage/distribution', { waitUntil: 'load' });
  await page.waitForTimeout(12000);
  const t = (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ');
  console.log(t.slice(0, 2500));
  await shot('distribution');
};
