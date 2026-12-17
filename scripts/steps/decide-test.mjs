export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/browse/' + process.env.ISSUE, { waitUntil: 'load' });
  await page.waitForTimeout(14000);
  const fr = page.frames().find((f) => /atlassian-dev/.test(f.url()));
  await fr.getByRole('button', { name: process.env.VERB }).click();
  await page.waitForTimeout(1000);
  const confirm = fr.getByRole('button', { name: /^Confirm/ });
  await confirm.click();                                   // empty
  await page.waitForTimeout(800);
  console.log('EMPTY ->', await fr.locator('#why-err').innerText(), '| still pending:', await fr.getByText('Waiting for a person to review').count());
  await fr.locator('#why').fill('   ');                    // spaces only
  await confirm.click(); await page.waitForTimeout(800);
  console.log('SPACES ->', await fr.locator('#why-err').innerText());
  await shot('decide-blocked');
  if (process.env.REASON) {
    await fr.locator('#why').fill(process.env.REASON);
    await confirm.click(); await page.waitForTimeout(6000);
    console.log('AFTER ->', (await fr.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 600));
  }
};
