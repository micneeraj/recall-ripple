export default async ({ page, shot }) => {
  const pane = page.locator('[data-testid="issue.views.issue-base.context.status-and-approvals"], body');
  for (let i = 0; i < 8; i++) { await page.mouse.move(900, 700); await page.mouse.wheel(0, 900); await page.waitForTimeout(1500); }
  await page.waitForTimeout(6000);
  console.log('FRAMES', page.frames().filter((f) => /atlassian-dev|forge/.test(f.url())).map((f) => f.url().slice(0, 60)).join(' | '));
  const t = await page.evaluate(() => [...document.querySelectorAll('h2,h3,span')].map((e) => e.textContent.trim()).filter((s) => /Recall Ripple|Apps|panel/i.test(s)).slice(0, 12));
  console.log('TEXTS', JSON.stringify(t));
  await shot('rr1-scrolled');
};
