// Code-made product and lot match. The agent never produces this list.
const { normalize } = require('./text');

/** inventory: [{label, kind:'product'|'lot', patterns:[...]}]. Returns what the new notice names. */
function matchInventory(inventory, newText) {
  const hay = normalize(newText).toLowerCase();
  const hits = inventory.filter((it) => it.patterns.some((p) => hay.includes(normalize(p).toLowerCase())));
  return {
    products: hits.filter((i) => i.kind === 'product').map((i) => i.label),
    lots: hits.filter((i) => i.kind === 'lot').map((i) => i.patterns[0]),
    lotLabels: hits.filter((i) => i.kind === 'lot').map((i) => i.label),
    checked: inventory.length,
    matched: hits.length,
  };
}

/** Long digit strings in the agent's own words must come from the match or from a stored source. */
function strayNumbers(texts, allowedLots, ...sources) {
  const haystack = sources.map(normalize).join(' ');
  const bad = new Set();
  for (const t of texts) {
    for (const m of String(t ?? '').match(/\d{6,}/g) ?? []) {
      if (!allowedLots.includes(m) && !haystack.includes(m)) bad.add(m);
    }
  }
  return [...bad];
}
module.exports = { matchInventory, strayNumbers };
