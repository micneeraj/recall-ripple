export default async ({ page, shot }) => {
  for (const f of page.frames()) if (/atlassian-dev/.test(f.url())) console.log('FRAMETEXT', (await f.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 900));
  const r = await page.evaluate(async () => { const res = await fetch('/rest/api/3/search/jql?jql=project%3DRR&fields=summary,status&maxResults=20', { headers: { Accept: 'application/json' } }); return (await res.text()).slice(0, 1200); });
  console.log('ISSUES', r);
  await shot('setup-2-state');
};
