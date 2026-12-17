import { invoke, view } from '@forge/bridge';
import { h, fmtTime } from '../../shared/dom.js';

const root = document.getElementById('root');
view.theme.enable().catch(() => {});
let state = null, busy = '', message = '', evalRuns = null;

function draw() {
  if (!state) { root.replaceChildren(h('div', { class: 'skel', style: 'height:120px', role: 'status', 'aria-label': 'Loading' })); return; }
  const project = h('select', { id: 'project' }, state.projects.map((p) => h('option', { value: p.key }, `${p.name} (${p.key})`)));
  const mode = h('select', { id: 'mode' },
    h('option', { value: 'full' }, 'Full notice text (for the live demo)'),
    h('option', { value: 'blind' }, 'Blind copies (for the fair test; no issues are raised)'));
  const noProject = !state.projects.length;
  const load = h('button', { class: 'btn primary', disabled: !!busy || noProject, onclick: async () => {
    busy = 'load'; message = ''; draw();
    try {
      const { ids } = await invoke('caseIds'); const done = []; const notes = [];
      for (const id of ids) {
        message = `Loading case ${id} (${done.length + 1} of ${ids.length})`; draw();
        const r = await invoke('loadCase', { caseId: id, projectKey: project.value, mode: mode.value });
        if (!r.ok) throw new Error(r.error);
        done.push(r.issueKey); if (r.closed === false) notes.push(`${r.issueKey}: left open (${r.closeNote})`);
      }
      message = `Loaded ${done.length} cases: ${done.join(', ')}.` + (notes.length ? ' ' + notes.join(' ') : '');
      await refresh();
    } catch (e) { message = 'Could not load the cases: ' + (e.message || e); }
    busy = ''; draw();
  } }, busy === 'load' ? 'Loading' : 'Load the six public FDA cases');

  const copyCase = h('select', { id: 'copycase' }, ['A','B','C','D','E','F'].map((c) => h('option', { value: c }, c === 'A' ? 'A  AVID IV start kit (the main demo)' : 'Case ' + c)));
  const copyBtn = h('button', { class: 'btn', disabled: !!busy || noProject, onclick: async () => {
    busy = 'copy'; message = ''; draw();
    try { const r = await invoke('loadCopy', { caseId: copyCase.value, projectKey: project.value }); message = r.ok ? `New unchecked copy created: ${r.issueKey}. Open it to see "Not checked yet".` : r.error; await refresh(); } catch (e) { message = 'Could not create the copy: ' + (e.message || e); }
    busy = ''; draw();
  } }, 'Add a fresh copy');
  const evalBtn = h('button', { class: 'btn', disabled: !!busy || noProject, onclick: async () => {
    busy = 'eval'; message = 'Creating the blind test issues...'; draw();
    try { const r = await invoke('loadEvalSet', { projectKey: project.value }); message = (r.existing ? 'The blind test set already exists: ' : 'Blind test set created: ') + Object.entries(r.set).map(([k, v]) => `${k}=${v}`).join(', '); await refresh(); } catch (e) { message = 'Could not create the test set: ' + (e.message || e); }
    busy = ''; draw();
  } }, 'Create the blind test set');

  const decisions = state.decisions.length
    ? h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Issue'), h('th', { scope: 'col' }, 'Decision'), h('th', { scope: 'col' }, 'Status'))),
        h('tbody', {}, state.decisions.map((d) => h('tr', {}, h('td', {}, d.issueKey), h('td', {}, d.title), h('td', {}, d.verdict ? `${d.status} (${d.verdict})` : d.status)))))
    : h('p', { class: 'muted' }, 'No decisions loaded yet. Pick a project above and load the six cases.');

  const pick = h('select', { id: 'pk' }, state.decisions.map((d) => h('option', { value: d.issueKey }, `${d.issueKey}  ${d.title}`)));
  const text = h('textarea', { id: 'ntext', style: 'min-height:120px' });
  const url = h('input', { type: 'text', id: 'nurl', placeholder: 'https://' });
  const date = h('input', { type: 'text', id: 'ndate', placeholder: 'For example 2026-12-01' });
  const err = h('p', { class: 'err', role: 'alert' });
  const paste = h('form', { class: 'form', onsubmit: async (e) => {
    e.preventDefault(); err.textContent = '';
    try { const r = await invoke('pasteNotice', { issueKey: pick.value, text: text.value, url: url.value, date: date.value });
      if (!r.ok) { err.textContent = r.error; return; } message = 'Notice saved. The decision is ready for a new check.'; text.value = ''; await refresh(); draw();
    } catch (x) { err.textContent = String(x.message || x); }
  } },
    h('label', { for: 'pk' }, 'Decision to check against'), pick,
    h('label', { for: 'ntext' }, 'Notice text'), text,
    h('label', { for: 'nurl' }, 'Source URL'), url,
    h('label', { for: 'ndate' }, 'Notice date'), date, err,
    h('div', { class: 'row' }, h('button', { class: 'btn', type: 'submit', disabled: !state.decisions.length }, 'Save the new notice')));

  const evalBox = evalRuns ? h('pre', { style: 'white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px' }, JSON.stringify(evalRuns, null, 1)) : null;

  root.replaceChildren(h('div', { class: 'stack', style: 'max-width:760px' },
    h('h1', { style: 'font-size:20px' }, 'Recall Ripple setup'),
    h('p', {}, 'Recall Ripple checks whether new outside evidence, such as an FDA notice, has broken the reason behind an old closed safety decision. It stays quiet when the advice still stands.'),
    h('section', { class: 'section' }, h('h2', {}, 'Load the six public FDA cases'),
      h('p', { class: 'muted' }, 'Creates six closed decision issues in the project you choose. They are reconstructed from public FDA notices for demonstration.'),
      noProject ? h('p', { class: 'err', role: 'alert' }, 'This site has no Jira project yet. Create one (any type), then reload this page.') : null,
      h('div', {}, h('label', { for: 'project' }, 'Project'), project),
      h('div', {}, h('label', { for: 'mode' }, 'Text to use'), mode),
      h('div', { class: 'row' }, load), message ? h('p', { role: 'status' }, message) : null),
    h('section', { class: 'section' }, h('h2', {}, 'Start again from "Not checked yet"'),
      h('p', { class: 'muted' }, 'Adds a new, unchecked copy of one case. Earlier issues are not touched. Use it to record a demo from the start.'),
      h('div', {}, h('label', { for: 'copycase' }, 'Case'), copyCase), h('div', { class: 'row' }, copyBtn)),
    h('section', { class: 'section' }, h('h2', {}, 'Fair test set'),
      h('p', { class: 'muted' }, 'Six extra issues with the blind copies of the notices. Checks on them are recorded but never raise an impact issue.'),
      h('div', { class: 'row' }, evalBtn)),
    h('section', { class: 'section' }, h('h2', {}, 'Decisions'), decisions),
    h('section', { class: 'section' }, h('h2', {}, 'Paste a new notice'), paste),
    h('section', { class: 'section' }, h('h2', {}, 'Fair test runs'),
      h('p', { class: 'muted' }, 'Raw saved agent runs from blind mode.'),
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: async () => { evalRuns = await invoke('evalRuns'); draw(); } }, 'Show saved runs'),
        h('button', { class: 'btn', onclick: async () => { await invoke('clearEval'); evalRuns = null; message = 'Saved runs cleared.'; draw(); } }, 'Clear saved runs')), evalBox),
    h('p', { class: 'label-note' }, 'Reconstructed from public FDA notices for demonstration. Not a real company\'s internal record.')));
}
async function refresh() { try { state = await invoke('setupState'); } catch (e) { message = 'Could not read setup state: ' + (e.message || e); state = { projects: [], decisions: [] }; } }
draw(); refresh().then(draw);
