export default async ({ page, shot }) => {
  await page.goto('https://micneeraj.atlassian.net/browse/RR-1', { waitUntil: 'load' });
  await page.waitForTimeout(15000);
  await page.getByRole('button', { name: 'View app actions' }).first().click({ timeout: 15000 });
  await page.waitForTimeout(2000);
  const cands = await page.evaluate(() => [...document.querySelectorAll('button,[role="menuitem"],a,[role="checkbox"],label')].map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim()).filter((s) => s && s.length < 40 && /ripple|add app/i.test(s)));
  console.log('CANDS', JSON.stringify(cands));
  const target = page.getByText('Recall Ripple', { exact: true }).first();
  await target.click({ timeout: 10000 });
  await page.waitForTimeout(15000);
  const fr = page.frames().filter((f) => /atlassian-dev/.test(f.url()));
  console.log('FRAMES', fr.length);
  for (const f of fr) console.log('TEXT', (await f.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 600));
  await shot('rr1-panel-added');
};
