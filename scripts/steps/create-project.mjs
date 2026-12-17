export default async ({ page }) => {
  const r = await page.evaluate(async () => {
    const j = async (url, opt) => { const res = await fetch(url, { headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Atlassian-Token': 'no-check' }, ...opt }); return { status: res.status, body: (await res.text()) }; };
    const me = JSON.parse((await j('/rest/api/3/myself')).body);
    const created = await j('/rest/api/3/project', { method: 'POST', body: JSON.stringify({ key: 'RR', name: 'Recall Ripple Demo', projectTypeKey: 'business', projectTemplateKey: 'com.atlassian.jira-core-project-templates:jira-core-simplified-task-tracking', leadAccountId: me.accountId, assigneeType: 'UNASSIGNED' }) });
    return { status: created.status, body: created.body.slice(0, 400) };
  });
  console.log(JSON.stringify(r));
};
