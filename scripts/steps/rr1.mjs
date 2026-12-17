export default async ({ page, shot }) => {
  await page.goto('https://micneeraj.atlassian.net/browse/RR-1', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(12000);
  const body = await page.locator('body').innerText();
  console.log('ASK_ROVO_VISIBLE', /Ask Rovo/i.test(body), '| Rovo mentions:', (body.match(/Rovo/gi) || []).length);
  console.log('TITLE', await page.title());
  console.log('FRAMES', page.frames().filter((f) => /atlassian-dev/.test(f.url())).length);
  await shot('rr1-notchecked');
};
