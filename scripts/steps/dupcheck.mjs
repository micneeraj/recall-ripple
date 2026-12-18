export default async ({ page }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/jira/your-work', { waitUntil: 'load' });
  await page.waitForTimeout(5000);
  const out = await page.evaluate(async () => {
    const g = async (u) => (await fetch(u, { headers: { Accept: 'application/json' } })).json();
    const s = await g('/rest/api/3/search/jql?jql=' + encodeURIComponent('project=RR ORDER BY key DESC') + '&fields=summary,status&maxResults=8');
    const rr1 = await g('/rest/api/3/issue/RR-1?fields=status');
    return { latest: s.issues.map((x) => `${x.key} ${x.fields.summary.slice(0, 55)} [${x.fields.status.name}]`), RR1: rr1.fields.status.name };
  });
  console.log(JSON.stringify(out, null, 1));
};
