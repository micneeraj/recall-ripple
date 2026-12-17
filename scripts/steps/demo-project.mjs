export default async ({ page }) => {
  await page.goto('https://one-atlas-c0v2l.atlassian.net/jira/your-work', { waitUntil: 'load' });
  await page.waitForTimeout(6000);
  console.log(await page.evaluate(async () => {
    const h = { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Atlassian-Token': 'no-check' };
    const list = await (await fetch('/rest/api/3/project/search?maxResults=50', { headers: h })).json();
    const out = { existing: list.values.map((p) => `${p.key}:${p.projectTypeKey}`) };
    if (!list.values.some((p) => p.key === 'RR')) {
      const me = await (await fetch('/rest/api/3/myself', { headers: h })).json();
      const c = await fetch('/rest/api/3/project', { method: 'POST', headers: h, body: JSON.stringify({ key: 'RR', name: 'Recall Ripple Demo', projectTypeKey: 'business', projectTemplateKey: 'com.atlassian.jira-core-project-templates:jira-core-simplified-task-tracking', leadAccountId: me.accountId, assigneeType: 'UNASSIGNED' }) });
      out.create = c.status + ' ' + (await c.text()).slice(0, 200);
      const roles = await (await fetch('/rest/api/3/project/RR/role', { headers: h })).json();
      out.roles = Object.keys(roles);
      for (const [name, url] of Object.entries(roles)) if (/^(Administrators|atlassian-member-role)$/.test(name)) {
        const id = url.split('/').pop();
        const r = await fetch(`/rest/api/3/project/RR/role/${id}`, { method: 'POST', headers: h, body: JSON.stringify({ user: [me.accountId] }) });
        out['role_' + name] = r.status;
      }
    }
    return JSON.stringify(out);
  }));
};
