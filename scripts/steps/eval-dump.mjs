import fs from 'node:fs';
export default async ({ page }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/jira/settings/apps/9f6a4826-4c58-48ff-9fb3-2d06e64c18ec/edf4c6e3-02ab-4cec-8c7d-56a230a57ba0', { waitUntil: 'domcontentloaded' });
  const f = page.frameLocator('iframe').first();
  await f.getByRole('button', { name: 'Show saved runs' }).click({ timeout: 90000 });
  await page.waitForTimeout(4000);
  const t = await f.locator('pre').innerText();
  fs.writeFileSync('eval/saved-runs.raw.json', t);
  console.log('bytes', t.length);
};
