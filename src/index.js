// Entry points. Thin on purpose: all rules live in src/lib/service.js.
import Resolver from '@forge/resolver';
const { makeService } = require('./lib/service');
const store = require('./lib/store');
const jira = require('./lib/jira');
const cases = require('./data/cases.json');

const svc = makeService({ store, jira, cases });
const agentActor = { type: 'agent', name: 'Recall Ripple agent (Rovo)' };
const inputsOf = (p) => (p && p.inputs ? p.inputs : p) ?? {};

// ----- Rovo actions (the agent's tools; the first, second and fourth are also the MCP tools) -----
export const listDecisions = async () => ({ decisions: await svc.listDecisions() });
export const getDecisionCase = async (p) => svc.getDecisionCase(String(inputsOf(p).issueKey ?? '').trim());
export const getAuditTrail = async (p) => svc.getAuditTrail(String(inputsOf(p).issueKey ?? '').trim());
export const submitAssessment = async (p) => svc.submitAssessment(inputsOf(p), agentActor);

// ----- Panel and setup page (humans only: approve, reject, load cases, paste a notice) -----
const resolver = new Resolver();
const personOf = async (req) => {
  const accountId = req.context.accountId;
  return { accountId, name: (await jira.displayName(accountId)) ?? accountId };
};
resolver.define('panelState', async (req) => {
  const key = req.context.extension?.issue?.key;
  return key ? svc.panelState(key) : { kind: 'none' };
});
resolver.define('decide', async (req) => {
  const p = await personOf(req);
  const { decision, reason } = req.payload;
  const key = (await svc.panelState(req.context.extension.issue.key)).decisionKey;
  return svc.decide({ issueKey: key, decision, reason, accountId: p.accountId, displayName: p.name });
});
resolver.define('setupState', async () => ({ projects: await jira.listProjects(), decisions: await svc.listDecisions() }));
resolver.define('loadCase', async (req) => {
  const p = await personOf(req);
  const { caseId, projectKey, mode } = req.payload;
  return svc.loadCase({ caseId, projectKey, mode: mode === 'blind' ? 'blind' : 'full', actor: { type: 'person', name: p.name } });
});
resolver.define('loadCopy', async (req) => {
  const p = await personOf(req);
  return svc.loadCopy({ caseId: req.payload.caseId, projectKey: req.payload.projectKey, actor: { type: 'person', name: p.name } });
});
resolver.define('loadEvalSet', async (req) => {
  const p = await personOf(req);
  return svc.loadEvalSet({ projectKey: req.payload.projectKey, actor: { type: 'person', name: p.name } });
});
resolver.define('caseIds', async () => ({ ids: svc.caseIds() }));
resolver.define('pasteNotice', async (req) => {
  const p = await personOf(req);
  return svc.pasteNotice({ ...req.payload, actor: { type: 'person', name: p.name } });
});
resolver.define('evalRuns', async () => { const out = {}; for (const c of cases) out[c.id] = await svc.getEval(c.id); return out; });
resolver.define('clearEval', async () => { await svc.clearEval(); return { ok: true }; });
export const panelHandler = resolver.getDefinitions();
