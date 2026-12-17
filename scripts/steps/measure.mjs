export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/RR-8', { waitUntil: 'load' });
  await page.waitForTimeout(14000);
  let fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  if (!fr) {
    await page.getByRole('button', { name: 'View app actions' }).first().click({ timeout: 15000 });
    await page.waitForTimeout(2000);
    await page.getByText('Recall Ripple', { exact: true }).first().click({ timeout: 10000 });
    await page.waitForTimeout(14000);
    fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  }
  const m = await fr.evaluate(() => ({ docH: document.documentElement.scrollHeight, winH: window.innerHeight, text: document.body.innerText.slice(0, 200) }));
  console.log(JSON.stringify(m));
  await shot('rr8-panel');
};
