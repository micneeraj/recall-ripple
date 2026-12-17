export default async ({ page, shot }) => {
  await page.getByText('Recall Ripple', { exact: true }).last().click({ timeout: 10000 });
  await page.waitForTimeout(4000);
  const box = page.locator('[contenteditable="true"], textarea').last();
  await box.click();
  await page.keyboard.type('Check decision RR-1 against its new notice.', { delay: 20 });
  await shot('rovo-run1-typed');
  await page.keyboard.press('Enter');
  const start = Date.now();
  let last = '';
  while (Date.now() - start < 240000) {
    await page.waitForTimeout(8000);
    const t = await page.evaluate(() => document.body.innerText);
    const tail = t.slice(-1500);
    if (/Allow|Approve|Confirm|Run action|Always allow/i.test(tail) && !/Verdict|verdict/.test(tail)) {
      console.log('POSSIBLE_PROMPT', tail.slice(-400).replace(/\n+/g, ' | '));
    }
    if (tail === last && Date.now() - start > 40000) break;
    last = tail;
  }
  await shot('rovo-run1-result');
  console.log('FINAL', (await page.evaluate(() => document.body.innerText)).slice(-2500).replace(/\n+/g, ' | '));
};
