export default async ({ page, shot }) => {
  await page.goto('https://micneeraj.atlassian.net/jira/settings/apps/9f6a4826-4c58-48ff-9fb3-2d06e64c18ec/edf4c6e3-02ab-4cec-8c7d-56a230a57ba0', { waitUntil: 'domcontentloaded' });
  const f = page.frameLocator('iframe[src*="atlassian-dev"], iframe').first();
  await f.locator('#project option').first().waitFor({ state: 'attached', timeout: 60000 });
  await f.locator('#project').selectOption({ index: 0 });
  await f.getByRole('button', { name: 'Load the six public FDA cases' }).click();
  await f.getByText(/Loaded 6 cases|Could not load/).first().waitFor({ timeout: 240000 });
  console.log('RESULT', (await f.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 1200));
  await shot('setup-2-loaded');
};
