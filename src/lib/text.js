// Text helpers. Normalisation changes ONLY whitespace and quote marks, nothing else.
const crypto = require('node:crypto');

/** Collapse all whitespace runs to one space and map curly quotes/dashes' quote forms to plain ones. */
function normalize(text) {
  return String(text ?? '')
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„‟″]/g, '"')
    .replace(/[  -​  　]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** SHA-256 hex of a string. */
function sha256(text) {
  return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex');
}

/** True when `quote` appears word for word inside `source` (after normalisation). */
function quoteInSource(quote, source) {
  const q = normalize(quote);
  if (q.length < 12) return false; // a tiny fragment proves nothing
  return normalize(source).includes(q);
}

module.exports = { normalize, sha256, quoteInSource };
