const DARK = `html[data-color-mode]{--ds-surface:#1f1f21 !important;--ds-surface-raised:#242528 !important;--ds-surface-sunken:#18191a !important;--ds-text:#cecfd2 !important;--ds-text-subtle:#a9abaf !important;--ds-border:#ffffff24 !important;--ds-link:#669df1 !important;--ds-border-focused:#669df1 !important;--ds-background-danger:#42221f !important;--ds-text-danger:#fd9891 !important;--ds-background-warning:#38291b !important;--ds-text-warning:#f5cd47 !important;--ds-background-success:#1c3329 !important;--ds-text-success:#7ee2b8 !important;--ds-background-neutral:#ffffff0f !important;--ds-background-brand-bold:#669df1 !important;--ds-background-brand-bold-hovered:#8fb8f6 !important;--ds-text-inverse:#1f1f21}`;
export default async ({ page }) => {
  const issue = process.env.ISSUE;
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/' + issue, { waitUntil: 'load' });
  await page.waitForTimeout(14000);
  const fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  const fe = await fr.frameElement();
  const grab = async (tag) => {
    for (let i = 0; i < 3; i++) {
      await fe.evaluate((e) => e.scrollIntoView({ block: 'start' }));
      if (i) await fe.evaluate((e, n) => { let p = e.parentElement; while (p) { if (p.scrollHeight > p.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(p).overflowY)) { p.scrollTop += n * 640; break; } p = p.parentElement; } }, i);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `eval/shots/${issue}-${tag}-${i + 1}.png` });
    }
  };
  await grab('light');
  await fr.evaluate((css) => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }, DARK);
  await page.waitForTimeout(500);
  await grab('dark');
  console.log('ok');
};
