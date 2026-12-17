export default async ({ page }) => {
  console.log(await page.evaluate(async () => {
    const h = { Accept: 'application/json' };
    const a = await fetch('/rest/api/3/issue/createmeta/RR/issuetypes', { headers: h });
    const b = await fetch('/rest/api/3/project/RR', { headers: h });
    const pj = await b.json();
    return a.status + ' ' + (await a.text()).slice(0, 500) + ' || type=' + pj.projectTypeKey + ' style=' + pj.style + ' issueTypes=' + (pj.issueTypes || []).map((t) => t.name).join(',');
  }));
};
