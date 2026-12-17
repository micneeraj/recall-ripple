export default async ({ page, shot }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/jira/settings/apps/9f6a4826-4c58-48ff-9fb3-2d06e64c18ec/edf4c6e3-02ab-4cec-8c7d-56a230a57ba0', { waitUntil: 'domcontentloaded' });
  const f = page.frameLocator('iframe').first();
  await f.locator('#project option').first().waitFor({ state: 'attached', timeout: 90000 });
  await f.locator('#project').selectOption({ label: 'Recall Ripple Demo (RR)' });
  await f.getByRole('button', { name: 'Load the six public FDA cases' }).click();
  await f.getByText(/Loaded 6 cases|Could not load/).first().waitFor({ timeout: 280000 });
  console.log('RESULT', (await f.locator('body').innerText()).replace(/\n+/g, ' | ').slice(300, 1500));
};
