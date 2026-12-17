export default async ({ page, shot }) => {
  await page.goto('https://admin.atlassian.com/o/a04fa53e-e9cb-42db-9f22-ba0e02deaaa7/meters/ai-credit/allocation-group/012f6af7-c561-3a2d-a2c9-2c21751210ab?tab=usage', { waitUntil: 'load' });
  await page.waitForTimeout(12000);
  console.log('METER', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 1800));
  await shot('demo-meter');
};
