export default async ({ page }) => {
  const r = await page.evaluate(async () => {
    const g = async (u) => { const res = await fetch(u, { headers: { Accept: 'application/json' } }); return res.status + ' ' + (await res.text()).slice(0, 700); };
    return { perms: await g('/rest/api/3/mypermissions?projectKey=RR&permissions=CREATE_ISSUES,BROWSE_PROJECTS,ADMINISTER_PROJECTS'), roles: await g('/rest/api/3/project/RR/role') };
  });
  console.log(JSON.stringify(r, null, 1));
};
