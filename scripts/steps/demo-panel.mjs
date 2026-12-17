// Opens RR-1, adds the Recall Ripple panel if needed, reads the panel text, screenshots just the panel frame.
export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/' + (process.env.ISSUE || 'RR-1'), { waitUntil: 'load' });
  await page.waitForTimeout(14000);
  let fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  if (!fr) {
    await page.getByRole('button', { name: 'View app actions' }).first().click({ timeout: 15000 });
    await page.waitForTimeout(2000);
    await page.getByText('Recall Ripple', { exact: true }).first().click({ timeout: 10000 });
    await page.waitForTimeout(14000);
    fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  }
  if (process.env.OPEN_AUDIT) await fr.getByRole('button', { name: /Audit trail/ }).click();
  await page.waitForTimeout(1500);
  console.log('PANEL', (await fr.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 2500));
  const el = await page.locator('iframe').filter({ has: page.locator('xpath=.') }).first().elementHandle().catch(() => null);
  await shot(process.env.SHOT || 'demo-panel');
};
