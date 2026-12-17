// The evidence gate. Runs BEFORE anything is saved. Pure code, no AI.
const { quoteInSource } = require('./text');
const { strayNumbers } = require('./match');

const VERDICTS = ['NO_LONGER_HOLDS', 'STRICTER_THAN_NEEDED', 'STILL_HOLDS', 'NOT_ENOUGH_EVIDENCE'];
const NEEDS_BOTH_QUOTES = ['NO_LONGER_HOLDS', 'STRICTER_THAN_NEEDED'];

/**
 * input: {verdict, oldQuote, newQuote, oldAssumption, whatChanged, actionNeeded, confidenceNote, products?, lots?}
 * caseData: {oldSource:{text}, newSource:{text}, match:{products:[], lots:[]}}
 * Returns {ok:true} or {ok:false, reasons:[...]}.
 */
function checkEvidence(input, caseData) {
  const reasons = [];
  if (!VERDICTS.includes(input.verdict)) reasons.push(`Unknown verdict "${input.verdict}".`);

  if (NEEDS_BOTH_QUOTES.includes(input.verdict) && (!input.oldQuote || !input.newQuote)) {
    reasons.push(`${input.verdict} needs both an old quote and a new quote.`);
  }
  if (input.oldQuote && !quoteInSource(input.oldQuote, caseData.oldSource?.text)) {
    reasons.push('The old quote is not word for word in the stored old source.');
  }
  if (input.newQuote && !quoteInSource(input.newQuote, caseData.newSource?.text)) {
    reasons.push('The new quote is not word for word in the stored new source.');
  }
  // Products and lots must come from the code match. Agent text may not add any.
  const allowedLots = new Set((caseData.match?.lots ?? []).map(String));
  const allowedProducts = new Set((caseData.match?.products ?? []).map(String));
  for (const l of input.lots ?? []) if (!allowedLots.has(String(l))) reasons.push(`Lot "${l}" is not in the code match.`);
  for (const p of input.products ?? []) if (!allowedProducts.has(String(p))) reasons.push(`Product "${p}" is not in the code match.`);


  const stray = strayNumbers([input.oldAssumption, input.whatChanged, input.actionNeeded, input.confidenceNote], [...allowedLots], caseData.oldSource?.text, caseData.newSource?.text);
  if (stray.length) reasons.push(`The number(s) ${stray.join(', ')} appear in your text but not in the code match or the sources.`);

  return reasons.length ? { ok: false, reasons } : { ok: true };
}

/** Second failure becomes NOT_ENOUGH_EVIDENCE; first failure returns the reasons so the agent can retry once. */
function decideOutcome(failedAttempts, gateResult) {
  if (gateResult.ok) return { action: 'save' };
  return failedAttempts >= 1 ? { action: 'save-not-enough-evidence', reasons: gateResult.reasons } : { action: 'retry', reasons: gateResult.reasons };
}

module.exports = { VERDICTS, checkEvidence, decideOutcome };
