// Jira calls. Everything runs as the signed-in user (asUser), so Jira's own permissions apply.
const { route } = require('@forge/api');
const api = require('@forge/api').default ?? require('@forge/api');

const adf = (paras) => ({ type: 'doc', version: 1, content: paras.map((p) => (typeof p === 'string' ? { type: 'paragraph', content: [{ type: 'text', text: p }] } : p)) });
const heading = (t) => ({ type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: t }] });
const quote = (t) => ({ type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: t }] }] });
const link = (text, href) => ({ type: 'paragraph', content: [{ type: 'text', text, marks: [{ type: 'link', attrs: { href } }] }] });

async function call(method, path, body) {
  const res = await api.asUser().requestJira(path, { method, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  if (!res.ok) throw new Error(`Jira ${method} ${path.value ?? path} failed (${res.status}): ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

async function listProjects() {
  const r = await call('GET', route`/rest/api/3/project/search?maxResults=50`);
  return r.values.map((p) => ({ key: p.key, name: p.name }));
}

async function pickIssueType(projectKey) {
  const r = await call('GET', route`/rest/api/3/issue/createmeta/${projectKey}/issuetypes`);
  const types = r.issueTypes ?? r.values ?? [];
  const t = types.find((x) => !x.subtask && /task/i.test(x.name)) ?? types.find((x) => !x.subtask);
  if (!t) throw new Error('No usable issue type in this project.');
  return t.id;
}

async function createIssue(projectKey, summary, description, labels) {
  const issuetype = { id: await pickIssueType(projectKey) };
  const r = await call('POST', route`/rest/api/3/issue`, { fields: { project: { key: projectKey }, issuetype, summary, description, labels } });
  return r.key;
}

/** Closes the decision issue when the project allows it, so it reads as a closed decision. Best effort. */
async function tryClose(key) {
  try {
    const t = await call('GET', route`/rest/api/3/issue/${key}/transitions`);
    const names = t.transitions.map((x) => `${x.name}->${x.to?.name}(${x.to?.statusCategory?.key})`).join(', ');
    const done = t.transitions.find((x) => x.to?.statusCategory?.key === 'done') ?? t.transitions.find((x) => /done|close|resolve|complete/i.test(x.name));
    if (!done) return { closed: false, reason: `No transition to a done status. Available: ${names || 'none'}` };
    await call('POST', route`/rest/api/3/issue/${key}/transitions`, { transition: { id: done.id } });
    return { closed: true, reason: null };
  } catch (e) { return { closed: false, reason: String(e.message).slice(0, 240) }; }
}

async function createDecisionIssue({ projectKey, def, label, titleSuffix }) {
  const paras = [
    { type: 'paragraph', content: [{ type: 'text', text: label, marks: [{ type: 'strong' }] }] },
    heading('Decision'),
    quote(def.decision.actionQuote),
    ...(def.decision.reasonQuote ? [heading('Reason given'), quote(def.decision.reasonQuote)] : []),
    heading('Source'),
    link(def.full.old.label + ' (' + def.full.old.url + ')', def.full.old.url),
    ...(def.full.old.note ? [def.full.old.note] : []),
    ...(def.recall ? [`FDA recall number ${def.recall.number}, ${def.recall.classification}, initiated ${def.recall.initiated}.`] : []),
    heading('Products in scope'),
    ...def.inventory.map((i) => `${i.label}`),
  ];
  const key = await createIssue(projectKey, `Safety decision: ${def.title}${titleSuffix ? ' (' + titleSuffix + ')' : ''}`, adf(paras), ['recall-ripple', 'decision-record']);
  const closed = await tryClose(key);
  return { key, closed };
}

async function createImpactIssue({ decisionKey, def, record, source, label }) {
  const m = record.match;
  const paras = [
    { type: 'paragraph', content: [{ type: 'text', text: label, marks: [{ type: 'strong' }] }] },
    `Old decision: ${decisionKey}. It has not been edited or reopened.`,
    heading('What broke'), record.oldAssumption, record.whatChanged,
    heading('Then'), quote(record.oldQuote),
    heading('Now'), quote(record.newQuote), link(source.url, source.url),
    ...(def.recall ? [heading('FDA recall'), `Recall number ${def.recall.number} (${def.recall.classification}, initiated ${def.recall.initiated}). Source: openFDA enforcement report.`] : []),
    heading('Affected (from the code match)'),
    ...(m.products.length ? m.products : ['No product in the inventory is named in the new notice.']),
    ...(m.lots.length ? [`Lots: ${m.lots.join(', ')}`] : []),
    heading('Action needed'), record.actionNeeded,
    { type: 'paragraph', content: [{ type: 'text', text: 'A person must approve or reject this in the Recall Ripple panel.' }] },
  ];
  const key = await createIssue(decisionKey.split('-')[0], `Impact Reassessment Needed: ${def.title}`, adf(paras), ['recall-ripple', 'impact-reassessment']);
  try {
    const types = await call('GET', route`/rest/api/3/issueLinkType`);
    const t = types.issueLinkTypes.find((x) => /relate/i.test(x.name)) ?? types.issueLinkTypes[0];
    await call('POST', route`/rest/api/3/issueLink`, { type: { name: t.name }, inwardIssue: { key }, outwardIssue: { key: decisionKey } });
  } catch (e) { console.warn('Could not link issues', e.message); }
  return key;
}

async function commentOnIssue(key, text) {
  await call('POST', route`/rest/api/3/issue/${key}/comment`, { body: adf([text]) });
}

async function displayName(accountId) {
  try { const u = await call('GET', route`/rest/api/3/user?accountId=${accountId}`); return u.displayName; } catch { return null; }
}

module.exports = { listProjects, createDecisionIssue, createImpactIssue, commentOnIssue, displayName };
