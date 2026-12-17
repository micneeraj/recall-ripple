export default async ({ page }) => {
  const issue = process.env.ISSUE, tag = process.env.TAG;
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/' + issue, { waitUntil: 'load' });
  await page.waitForTimeout(15000);
  const fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  const m = await fr.evaluate(() => ({ contentH: document.documentElement.scrollHeight, frameH: window.innerHeight, bodyScrollable: document.documentElement.scrollHeight > window.innerHeight + 1, bg: getComputedStyle(document.body).backgroundColor, mode: document.documentElement.getAttribute('data-color-mode') }));
  console.log('HEIGHT', JSON.stringify(m));
  const fe = await fr.frameElement();
  for (let i = 0; i < 3; i++) {
    await fe.evaluate((e) => e.scrollIntoView({ block: 'start' }));
    if (i) await fe.evaluate((e, n) => { let p = e.parentElement; while (p) { if (p.scrollHeight > p.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(p).overflowY)) { p.scrollTop += n * 420; break; } p = p.parentElement; } }, i);
    await page.waitForTimeout(800);
    await page.screenshot({ path: `eval/shots/${issue}-${tag}-${i + 1}.png` });
  }
};
