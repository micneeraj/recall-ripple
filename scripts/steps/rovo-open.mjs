export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/RR-1', { waitUntil: 'load' });
  await page.waitForTimeout(10000);
  await page.getByRole('button', { name: /Ask Rovo/i }).first().click({ timeout: 15000 });
  await page.waitForTimeout(6000);
  const txt = (await page.locator('body').innerText()).replace(/\n+/g, ' | ');
  console.log('AFTER_OPEN', txt.slice(0, 200).length, /Change agent|Choose an agent|agent/i.test(txt));
  const btns = await page.evaluate(() => [...document.querySelectorAll('button,[role="button"],[role="tab"]')].map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim()).filter((s) => s && s.length < 50));
  console.log('BUTTONS', JSON.stringify([...new Set(btns)].filter((s) => /agent|rovo|chat|new|search/i.test(s))));
  await shot('rovo-open');
};
