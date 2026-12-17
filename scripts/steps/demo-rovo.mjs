export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/jira/your-work', { waitUntil: 'load' });
  await page.waitForTimeout(12000);
  const body = await page.locator('body').innerText();
  console.log('JIRA ASK_ROVO', /Ask Rovo/i.test(body), 'mentions', (body.match(/Rovo/gi) || []).length);
  await shot('demo-jira');
  await page.goto('https://admin.atlassian.com/', { waitUntil: 'load' });
  await page.waitForTimeout(10000);
  console.log('ADMIN URL', page.url().slice(0, 120));
  console.log('ADMIN TEXT', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 600));
  await shot('demo-admin');
};
