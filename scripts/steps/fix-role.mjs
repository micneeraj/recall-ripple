export default async ({ page }) => {
  const r = await page.evaluate(async () => {
    const h = { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Atlassian-Token': 'no-check' };
    const me = await (await fetch('/rest/api/3/myself', { headers: h })).json();
    const add = await fetch('/rest/api/3/project/RR/role/10006', { method: 'POST', headers: h, body: JSON.stringify({ user: [me.accountId] }) });
    const addText = add.status + ' ' + (await add.text()).slice(0, 200);
    const p = await (await fetch('/rest/api/3/mypermissions?projectKey=RR&permissions=CREATE_ISSUES', { headers: h })).json();
    return { addText, createIssues: p.permissions.CREATE_ISSUES.havePermission };
  });
  console.log(JSON.stringify(r));
};
