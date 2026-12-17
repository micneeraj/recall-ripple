export default async ({ page, shot }) => {
  await page.goto('https://micneeraj.atlassian.net/jira/settings/apps/9f6a4826-4c58-48ff-9fb3-2d06e64c18ec/edf4c6e3-02ab-4cec-8c7d-56a230a57ba0', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  console.log('URL', page.url());
  console.log('FRAMES', page.frames().map((f) => f.url().slice(0, 90)).join(' | '));
  await shot('setup-1');
};
