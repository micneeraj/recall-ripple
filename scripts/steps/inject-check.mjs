export default async ({ page }) => {
  const out = await page.evaluate(async () => {
    const h = { Accept: 'application/json' };
    const g = async (u) => (await fetch(u, { headers: h })).json();
    const i = await g('/rest/api/3/issue/RR-16?fields=status,issuelinks,summary');
    const s = await g('/rest/api/3/search/jql?jql=' + encodeURIComponent('project=RR AND created >= -3h AND summary ~ "Impact Reassessment" ORDER BY created DESC') + '&fields=summary,created');
    return { status: i.fields.status.name, links: i.fields.issuelinks.length, impactIssuesLast3h: s.issues.map((x) => x.key + ' ' + x.fields.summary.slice(0, 70)) };
  });
  console.log(JSON.stringify(out));
};
