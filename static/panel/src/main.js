import { invoke, view, router } from '@forge/bridge';
import { h, svg, ICONS, fmtTime } from '../../shared/dom.js';

const root = document.getElementById('root');
let auditOpen = false;
let formFor = null; // 'APPROVED' | 'REJECTED' | null

view.theme.enable().catch(() => {});

function draw(...nodes) { root.replaceChildren(...nodes); }

function skeleton() {
  return h('div', { class: 'stack', role: 'status', 'aria-label': 'Loading Recall Ripple' },
    h('div', { class: 'skel', style: 'height:64px' }),
    h('div', { class: 'pair' }, h('div', { class: 'skel', style: 'height:140px' }), h('div', { class: 'skel', style: 'height:140px' })),
    h('div', { class: 'skel', style: 'height:48px' }));
}

function errorView(msg, retry) {
  return h('div', { class: 'empty' }, h('h2', {}, 'Recall Ripple could not load'),
    h('p', {}, msg || 'Something went wrong while reading the saved check.'),
    h('p', { class: 'muted' }, 'Nothing was changed. Try again; if it keeps failing, reload the issue.'),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: retry }, 'Try again')));
}

function verdictBlock(s) {
  const a = s.assessment;
  if (!a) {
    return h('section', { class: 'verdict v-neutral' }, svg(ICONS.unknown, 24),
      h('div', {}, h('h1', {}, 'Not checked yet'),
        h('p', { class: 'sub' }, 'Open Rovo chat, choose Recall Ripple and ask it to check ' + s.issueKey + '. A saved result appears here.')));
  }
  const when = h('p', { class: 'muted' }, `Saved verdict made ${fmtTime(a.madeAt)} by ${a.madeBy.name}.`);
  const decided = a.decidedBy ? h('p', { class: 'muted' }, `${a.status === 'APPROVED' ? 'Approved' : 'Rejected'} by ${a.decidedBy.name} on ${fmtTime(a.decidedAt)}. Reason: ${a.decisionReason}`) : null;
  const chip = (t) => h('span', { class: 'state-chip' }, t);
  if (a.verdict === 'NO_LONGER_HOLDS' && a.verified) {
    return h('section', { class: 'verdict v-break' }, svg(ICONS.broken, 24),
      h('div', {}, h('h1', {}, 'This decision no longer holds'),
        s.caseId === 'A' ? h('p', { class: 'sub' }, 'Same kit. Same lot. The old decision no longer holds.') : null,
        chip(statusText(a.status)), when, decided));
  }
  if (a.verdict === 'STRICTER_THAN_NEEDED' && a.verified) {
    return h('section', { class: 'verdict v-review' }, svg(ICONS.review, 24),
      h('div', {}, h('h1', {}, 'This decision is stricter than it needs to be'),
        h('p', { class: 'sub' }, 'A person reviews this. Nothing is relaxed automatically.'), chip(statusText(a.status)), when, decided));
  }
  if (a.verdict === 'STILL_HOLDS') {
    return h('section', { class: 'verdict v-ok' }, svg(ICONS.ok, 24),
      h('div', {}, h('h1', {}, 'Checked, no change needed'), h('p', { class: 'sub' }, 'There was an update, but the reason and the action still stand.'), when));
  }
  return h('section', { class: 'verdict v-neutral' }, svg(ICONS.unknown, 24),
    h('div', {}, h('h1', {}, 'Not enough evidence to say'),
      h('p', { class: 'sub' }, a.confidenceNote || 'A source is missing or unclear, so no verdict is shown.'), when));
}
const statusText = (st) => ({ PENDING_REVIEW: 'Waiting for a person to review', APPROVED: 'Approved', REJECTED: 'Rejected' }[st] ?? st);

function sourceLink(src) {
  return h('a', { href: src.url, class: 'src', onclick: (e) => { e.preventDefault(); router.open(src.url); } }, 'Open the source page');
}
function dateOf(src) { return src.noticeDate ? `Notice dated ${src.noticeDate}` : src.date ? `FDA page dated ${src.date}` : 'Date not shown'; }

function evidence(s) {
  const a = s.assessment;
  if (!a || !a.verified || !(a.oldQuote && a.newQuote)) return null;
  const card = (title, src, quote, note) => h('article', { class: 'card' },
    h('h2', {}, title, h('span', { class: 'muted' }, dateOf(src))),
    h('blockquote', {}, quote), note ? h('p', { class: 'muted' }, note) : null, sourceLink(src));
  return h('div', { class: 'pair' },
    card('Then', s.oldSource, a.oldQuote, s.oldSource.note || s.oldSource.label),
    card('Now', s.newSource, a.newQuote, s.newSource.label));
}

function whatBroke(s) {
  const a = s.assessment;
  if (!a || !a.verified || !['NO_LONGER_HOLDS', 'STRICTER_THAN_NEEDED'].includes(a.verdict)) return null;
  return h('section', { class: 'section' }, h('h2', {}, 'What broke'),
    h('p', {}, a.oldAssumption), h('p', {}, a.whatChanged));
}

function affected(s) {
  const a = s.assessment;
  if (!a || !a.verified || !['NO_LONGER_HOLDS', 'STRICTER_THAN_NEEDED'].includes(a.verdict)) return null;
  const rows = s.affected?.length ? s.affected : [];
  const rec = s.recall ? h('p', { class: 'muted' }, `FDA recall number ${s.recall.number} (${s.recall.classification}, initiated ${s.recall.initiated}). Same notice as the Then card.`) : null;
  if (!rows.length) return h('section', { class: 'section' }, h('h2', {}, 'Affected'), h('p', { class: 'muted' }, 'No product in your list is named in the new notice.'));
  return h('section', { class: 'section' }, h('h2', {}, 'Affected'), rec,
    h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Kit or product'), h('th', { scope: 'col' }, 'Catalogue number'), h('th', { scope: 'col' }, 'Lot'))),
      h('tbody', {}, rows.map((r) => h('tr', {}, h('td', {}, r.item), h('td', {}, r.catalogue ?? 'Not listed'), h('td', {}, r.lot ?? 'Not listed'))))));
}

function actionBlock(s, reload) {
  const a = s.assessment;
  if (!a || !a.verified || !['NO_LONGER_HOLDS', 'STRICTER_THAN_NEEDED'].includes(a.verdict)) return null;
  const parts = [h('h2', {}, 'Action needed'), h('p', {}, a.actionNeeded)];
  if (a.impactIssueKey) parts.push(h('p', { class: 'muted' }, 'Impact issue: ' + a.impactIssueKey));
  return h('section', { class: 'section' }, parts);
}

/** Approve / Reject sit right under the verdict so they are easy to find. */
function reviewBar(s, reload) {
  const a = s.assessment;
  if (!a || !a.verified || !['NO_LONGER_HOLDS', 'STRICTER_THAN_NEEDED'].includes(a.verdict) || a.status !== 'PENDING_REVIEW') return null;
  if (formFor) return decisionForm(reload);
  return h('section', { class: 'review-bar', 'aria-label': 'Your decision' },
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', onclick: () => { formFor = 'APPROVED'; reload(false); } }, 'Approve'),
      h('button', { class: 'btn', onclick: () => { formFor = 'REJECTED'; reload(false); } }, 'Reject')),
    h('p', { class: 'muted' }, 'A person must decide. You will be asked for a reason, and it is saved with your name.'));
}

function decisionForm(reload) {
  const verb = formFor === 'APPROVED' ? 'Approve' : 'Reject';
  const ta = h('textarea', { id: 'why', 'aria-describedby': 'why-err' });
  const err = h('p', { class: 'err', id: 'why-err', role: 'alert' });
  const go = h('button', { class: 'btn primary', type: 'submit' }, 'Confirm ' + verb.toLowerCase());
  const form = h('form', { class: 'form', novalidate: true, onsubmit: async (e) => {
    e.preventDefault();
    if (ta.value.trim().length < 3) { err.textContent = 'A reason is required.'; ta.focus(); return; }
    go.disabled = true; err.textContent = '';
    try {
      const r = await invoke('decide', { decision: formFor, reason: ta.value.trim() });
      if (!r.ok) { err.textContent = r.error; go.disabled = false; return; }
      formFor = null; reload(true);
    } catch (x) { err.textContent = 'Could not save: ' + (x.message || x); go.disabled = false; }
  } },
    h('label', { for: 'why' }, verb + ': reason (required)'), ta, err,
    h('div', { class: 'row' }, go, h('button', { class: 'btn', type: 'button', onclick: () => { formFor = null; reload(false); } }, 'Cancel')));
  queueMicrotask(() => ta.focus());
  return form;
}

function auditBlock(s) {
  const trail = s.audit || [];
  const btn = h('button', { class: 'btn disclosure', 'aria-expanded': String(auditOpen), 'aria-controls': 'trail', onclick: () => { auditOpen = !auditOpen; draw(...view_(s)); } },
    svg(ICONS.chevron, 16), `Audit trail (${trail.length} ${trail.length === 1 ? 'entry' : 'entries'})`);
  const list = h('ol', { class: 'timeline', id: 'trail', hidden: !auditOpen },
    trail.map((e) => h('li', {},
      h('div', { class: 'when' }, fmtTime(e.time), ' by ', e.actorType === 'person' ? e.actor : `${e.actor} (${e.actorType})`),
      h('div', { class: 'what' }, e.event, e.verdict ? ` : ${e.verdict}` : ''),
      e.detail ? h('div', {}, e.detail) : null,
      e.sourceHash ? h('div', { class: 'hash' }, 'Source SHA-256 ' + e.sourceHash) : null,
      h('div', { class: 'hash' }, 'Previous entry ' + String(e.prevHash).slice(0, 16))))
  );
  return h('section', { class: 'section' }, btn, list, h('p', { class: 'muted' }, s.chainOk ? 'The chain of entries is intact.' : 'The chain of entries has been altered.'));
}

let reloadFn = () => {};
function view_(s) {
  return [
    h('div', { class: 'stack' },
      verdictBlock(s), reviewBar(s, reloadFn), evidence(s), whatBroke(s), affected(s), actionBlock(s, reloadFn), auditBlock(s),
      h('p', { class: 'label-note' }, s.label))
  ];
}

async function load(showSkeleton = true) {
  if (showSkeleton) draw(skeleton());
  try {
    const s = await invoke('panelState');
    if (s.kind === 'none') {
      draw(h('div', { class: 'empty' }, h('h2', {}, 'No Recall Ripple decision here'),
        h('p', {}, 'This issue is not one of the decisions Recall Ripple watches.'),
        h('p', { class: 'muted' }, 'An admin can add the six public FDA cases from Apps, then Recall Ripple setup.')));
      return;
    }
    draw(...view_(s));
  } catch (e) { draw(errorView(String(e.message || e), () => load())); }
}
reloadFn = (full) => load(full === true);
load();
