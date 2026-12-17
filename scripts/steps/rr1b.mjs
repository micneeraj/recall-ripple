export default async ({ page, shot }) => {
  await page.goto('https://micneeraj.atlassian.net/browse/RR-1', { waitUntil: 'load' });
  await page.waitForTimeout(25000);
  const body = await page.locator('body').innerText();
  console.log('HAS_PANEL_TEXT', /Recall Ripple|Not checked yet|No Recall Ripple/i.test(body), '| Rovo mentions', (body.match(/Rovo/gi) || []).length, '| status', (body.match(/To Do|Done|In Progress/) || [])[0]);
  console.log('FRAMES', page.frames().filter((f) => /atlassian-dev/.test(f.url())).length);
  await shot('rr1-full');
};
