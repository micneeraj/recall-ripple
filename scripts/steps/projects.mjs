export default async ({ page }) => {
  const r = await page.evaluate(async () => {
    const res = await fetch('/rest/api/3/project/search?maxResults=50', { headers: { Accept: 'application/json' } });
    return { status: res.status, body: (await res.text()).slice(0, 600) };
  });
  console.log(JSON.stringify(r));
  const f = page.frames().find((x) => /atlassian-dev/.test(x.url()));
  if (f) console.log('FRAMETEXT', (await f.locator('body').innerText()).slice(0, 400).replace(/\n+/g, ' | '));
};
