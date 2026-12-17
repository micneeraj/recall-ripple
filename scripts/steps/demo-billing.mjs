export default async ({ page, shot }) => {
  await page.goto('https://admin.atlassian.com/', { waitUntil: 'load' });
  await page.waitForTimeout(6000);
  await page.getByRole('link', { name: /one-atlas-c0v2l/ }).first().click({ timeout: 8000 }).catch(async () => { await page.getByText('one-atlas-c0v2l').first().click(); });
  await page.waitForTimeout(8000);
  console.log('URL', page.url().slice(0, 140));
  const links = await page.evaluate(() => [...document.querySelectorAll('a')].map((a) => (a.textContent || '').trim() + ' -> ' + a.getAttribute('href')).filter((s) => /billing|subscri|rovo|credit|usage/i.test(s)).slice(0, 15));
  console.log('LINKS', JSON.stringify(links));
  await shot('demo-org');
};
