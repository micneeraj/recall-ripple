export default async ({ page }) => {
  console.log(await page.evaluate(async () => {
    const h = { Accept: 'application/json' };
    const s = await (await fetch('/rest/api/3/project/RR/permissionscheme', { headers: h })).json();
    const p = await (await fetch('/rest/api/3/mypermissions?projectKey=RR&permissions=CREATE_ISSUES', { headers: h })).json();
    return JSON.stringify({ scheme: s.name, id: s.id, create: p.permissions.CREATE_ISSUES.havePermission });
  }));
};
