export default async ({ page }) => {
  const out = await page.evaluate(async () => {
    const h = { Accept: 'application/json' };
    const i = await (await fetch('/rest/api/3/issue/RR-7?fields=summary,status,labels,issuelinks,description', { headers: h })).json();
    const old = await (await fetch('/rest/api/3/issue/RR-1?fields=status,summary', { headers: h })).json();
    const flat = (n) => (n.text ? n.text : (n.content || []).map(flat).join(' '));
    return { summary: i.fields.summary, status: i.fields.status.name, labels: i.fields.labels, links: i.fields.issuelinks.map((l) => (l.type.name + ' ' + (l.outwardIssue || l.inwardIssue).key)), description: flat(i.fields.description).slice(0, 1500), RR1_status: old.fields.status.name };
  });
  console.log(JSON.stringify(out, null, 1));
  await page.goto('https://admin.atlassian.com/o/a04fa53e-e9cb-42db-9f22-ba0e02deaaa7/meters/ai-credit/allocation-group/012f6af7-c561-3a2d-a2c9-2c21751210ab?tab=usage', { waitUntil: 'load' });
  await page.waitForTimeout(12000);
  const t = (await page.locator('body').innerText()).replace(/\n+/g, ' | ');
  console.log('METER', t.slice(t.indexOf('Monthly average'), t.indexOf('Monthly average') + 120), '||', t.slice(t.indexOf('Allowance sources'), t.indexOf('Allowance sources') + 330));
};
