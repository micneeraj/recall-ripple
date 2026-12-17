export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/jira/your-work', { waitUntil: 'load' });
  await page.waitForTimeout(12000);
  console.log('URL', page.url().slice(0, 150));
  const body = await page.locator('body').innerText();
  console.log('ASK_ROVO', /Ask Rovo/i.test(body), 'Rovo mentions', (body.match(/Rovo/gi) || []).length);
  await shot('demo-1');
};
