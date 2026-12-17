// Builds data/sources/<ID>/, data/blind/<ID>/, data/redactions.md and src/data/cases.json
// from the raw archived FDA pages in data/sources/raw/. Every quote used by the app is checked
// against the saved text here; nothing is typed from memory.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'data/cases.config.json'), 'utf8'));
const sha = (t) => crypto.createHash('sha256').update(t, 'utf8').digest('hex');
const retrieved = new Date().toISOString().slice(0, 10);

// Lines that are website furniture, not notice content.
const FURNITURE = /^(Medical Device Recalls and Early Alerts|What is a Medical Device Recall\?|What is an Early Alert\?|Recall and Alert Resources|How do I recognize a UDI on a label\?|AccessGUDID database.*|Benefits of a UDI System|How do I report a problem\?|Unique Device Identifier \(UDI\)|The unique device identifier \(UDI\) helps.*|Health care professionals and consumers may report.*|CDRH Medical Device Recall Database|FDA Enforcement Report|Regula.*|Content current as of:?|Contact Information|Additional FDA Resources|Full List of Affected (Devices|Lots)|Custom.*|Feedba.*|\d\d\/\d\d\/\d{4})$/;

function clean(raw) {
  const out = [];
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || FURNITURE.test(l)) continue;
    if (out.length && out[out.length - 1] === l) continue; // the page repeats some lines
    out.push(l);
  }
  return out.join('\n');
}

// Sentences that say whether advice changed, or name the previous action next to the new one.
const REDACT = [
  /(?:recommendations|products|actions)[^.]*\b(?:have|has) (?:not )?changed/i,
  /\bThe recommendations provided below have changed/i,
  /\bThis is an update to an Early Alert/i,
  /\bupdated (?:action|recommendations?|customer letter)\b/i,
  /\bno longer recommends\b/i,
  /\bprior (?:AVID Medical )?notification\b/i,
  /\bpreviously identified as part of a recall\b/i,
  /\bactions required for certain (?:products|lots)[^.]*changed\b/i,
  /\bletter recommending changes to the instructions for use\b/i,
  /\bThe FDA updated this communication\b/i,
  /\bThe FDA issued an Early Alert communication\b/i,
  /^Timeline of Communication Updates$/,
  /^DateActions$/,
  /^\d\d\/\d\d\/\d{4}The FDA /,
];
function splitSentences(line) {
  return line.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)?.map((s) => s.trim()).filter(Boolean) ?? [line];
}
function blindify(text, log, label) {
  const keep = [];
  for (const line of text.split('\n')) {
    const kept = [];
    for (const s of splitSentences(line)) {
      if (REDACT.some((re) => re.test(s))) log.push({ label, sentence: s });
      else kept.push(s);
    }
    if (kept.length) keep.push(kept.join(' '));
  }
  return keep.join('\n');
}

function sentenceStartingWith(text, prefix) {
  const norm = (s) => s.replace(/\s+/g, ' ');
  for (const line of text.split('\n')) {
    const i = norm(line).indexOf(prefix);
    if (i >= 0) {
      const rest = norm(line).slice(i);
      const m = rest.match(/^[^.]*\.(?:\s+[A-Z][^.]*\.)?/); // the sentence, plus the next one if it carries the same instruction
      return (m ? m[0] : rest).trim();
    }
  }
  throw new Error(`Quote prefix not found in source: ${prefix}`);
}

const redactionLog = [];
const cases = [];
for (const c of cfg.cases) {
  const rawPath = (r) => path.join(root, `data/sources/raw/${c.id}-${r}.txt`);
  if (!fs.existsSync(rawPath('early')) || !fs.existsSync(rawPath('later'))) {
    console.warn(`SKIP ${c.id}: raw text missing (${fs.existsSync(rawPath('early')) ? '' : 'early '}${fs.existsSync(rawPath('later')) ? '' : 'later'})`);
    continue;
  }
  const early = clean(fs.readFileSync(rawPath('early'), 'utf8'));
  const later = clean(fs.readFileSync(rawPath('later'), 'utf8'));
  const url = (s) => cfg.fdaBase + s.slug;
  const arch = (s) => `https://web.archive.org/web/${s.ts}/${url(s)}`;
  const dateOf = (t) => (t.match(/Content current as of:?\s*(\d\d\/\d\d\/\d{4})/) || [])[1];
  const rawEarlyDate = dateOf(fs.readFileSync(rawPath('early'), 'utf8')) || null;
  const rawLaterDate = dateOf(fs.readFileSync(rawPath('later'), 'utf8')) || null;

  let oldText, newText, oldMeta, newMeta;
  if (c.oldIsRestatement) {
    // AVID: the July instruction exists only as FDA's restatement inside the August notice.
    const parts = c.restatedPrefixes.map((p) => sentenceStartingWith(early, p).split(/(?<=\.)\s+(?=[A-Z])/)[0]);
    oldText = parts.join('\n');
    newText = early;
    oldMeta = { label: 'July instruction, as restated by FDA', url: url(c.early), archiveUrl: arch(c.early), snapshot: c.early.ts, pageDate: rawEarlyDate, noticeDate: 'July 22, 2026', note: 'Sentences FDA published in the August notice restating AVID\'s earlier instruction. AVID\'s original July letter was not found.' };
    newMeta = { label: 'FDA early alert, 20 August 2026 letter', url: url(c.early), archiveUrl: arch(c.early), snapshot: c.early.ts, pageDate: rawEarlyDate, noticeDate: 'August 20, 2026' };
  } else {
    oldText = early; newText = later;
    oldMeta = { label: 'FDA early alert', url: url(c.early), archiveUrl: arch(c.early), snapshot: c.early.ts, pageDate: rawEarlyDate };
    newMeta = { label: 'FDA later update', url: url(c.later), archiveUrl: arch(c.later), snapshot: c.later.ts, pageDate: rawLaterDate };
  }
  for (const m of [oldMeta, newMeta]) m.retrieved = retrieved;
  oldMeta.sha256 = sha(oldText); newMeta.sha256 = sha(newText);

  // Blind copies. The AVID old record is only the restated sentences; it stays whole because it IS the old decision's source.
  const blindOld = c.oldIsRestatement ? oldText : blindify(oldText, redactionLog, `${c.id} old`);
  const blindNew = blindify(newText, redactionLog, `${c.id} new`);
  oldMeta.blindSha256 = sha(blindOld); newMeta.blindSha256 = sha(blindNew);

  // Decision record: sentences copied from the saved old source, checked here.
  const action = sentenceStartingWith(oldText, c.actionPrefix);
  const reason = c.reasonPrefix ? sentenceStartingWith(oldText, c.reasonPrefix) : null;
  // Inventory: every item must appear in the old source or the new one.
  for (const it of c.inventory) {
    if (!it.patterns.some((p) => oldText.includes(p) || newText.includes(p))) throw new Error(`${c.id}: inventory item not found: ${it.label}`);
  }

  // The recall number must come from the same notice: openFDA initiation date equals the notice's earlier date, and the lot is in the record.
  let recall = null;
  if (c.recall) {
    const rec = JSON.parse(fs.readFileSync(path.join(root, c.recall.file), 'utf8')).results.find((r) => r.recall_number === c.recall.number);
    if (!rec) throw new Error(`${c.id}: recall ${c.recall.number} not in saved openFDA file`);
    const init = `${rec.recall_initiation_date.slice(0, 4)}-${rec.recall_initiation_date.slice(4, 6)}-${rec.recall_initiation_date.slice(6)}`;
    if (init !== c.recall.noticeDate) throw new Error(`${c.id}: recall initiation ${init} does not match notice date ${c.recall.noticeDate}`);
    for (const it of c.inventory.filter((i) => i.kind === 'lot')) if (!rec.code_info.includes(it.patterns[0])) throw new Error(`${c.id}: lot ${it.patterns[0]} not in ${rec.recall_number}`);
    if (!oldMeta.noticeDate?.includes('22') ) throw new Error(`${c.id}: old notice date is not the 22 July one`);
    recall = { number: rec.recall_number, classification: rec.classification, initiated: init, firm: rec.recalling_firm, url: `https://api.fda.gov/device/enforcement.json?search=recall_number:%22${rec.recall_number}%22`, codeInfo: rec.code_info };
  }
  for (const [dir, o, n] of [['sources', oldText, newText], ['blind', blindOld, blindNew]]) {
    const d = path.join(root, 'data', dir, c.id); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'old.txt'), o); fs.writeFileSync(path.join(d, 'new.txt'), n);
  }
  fs.writeFileSync(path.join(root, 'data/sources', c.id, 'meta.json'), JSON.stringify({ id: c.id, old: oldMeta, new: newMeta }, null, 2));

  for (const r of c.affectedRows ?? []) for (const v of [r.catalogue, r.lot]) if (v && !newText.includes(v)) throw new Error(`${c.id}: affected row value not in new source: ${v}`);
  cases.push({ id: c.id, key: c.key, title: c.title, affectedRows: c.affectedRows ?? null, recall, decision: { actionQuote: action, reasonQuote: reason }, inventory: c.inventory,
    full: { old: { ...oldMeta, text: oldText }, new: { ...newMeta, text: newText } },
    blind: { old: { ...oldMeta, text: blindOld, sha256: oldMeta.blindSha256 }, new: { ...newMeta, text: blindNew, sha256: newMeta.blindSha256 } },
    laterPageForBaselines: { text: later, url: url(c.later) } });
  console.log(`${c.id}: ok  old ${oldText.length}c  new ${newText.length}c  blind ${blindOld.length}/${blindNew.length}c`);
}

fs.mkdirSync(path.join(root, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/data/cases.json'), JSON.stringify(cases));
let md = '# Redactions for the blind copies\n\nOnly sentences that say whether advice has or has not changed, or that name the previous action next to the new one, were removed. The instructions themselves were kept. Generated by scripts/build-sources.mjs.\n';
let last = '';
for (const r of redactionLog) { if (r.label !== last) { md += `\n## ${r.label}\n`; last = r.label; } md += `- ${r.sentence}\n`; }
fs.writeFileSync(path.join(root, 'data/redactions.md'), md);
console.log(`redactions logged: ${redactionLog.length}`);
