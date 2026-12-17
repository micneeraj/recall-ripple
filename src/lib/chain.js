// Append-only audit chain. Each entry stores the hash of the previous entry.
const { sha256 } = require('./text');

const GENESIS = '0'.repeat(64);

function entryHash(e) {
  return sha256(JSON.stringify([e.time, e.actorType, e.actor, e.event, e.sourceUrl ?? null, e.sourceHash ?? null, e.verdict ?? null, e.detail ?? null, e.prevHash]));
}

/** Build the next entry from the last one (or null). Never mutates earlier entries. */
function nextEntry(prev, fields) {
  const e = { ...fields, time: fields.time ?? new Date().toISOString(), prevHash: prev ? prev.hash : GENESIS };
  e.hash = entryHash(e);
  return e;
}

/** Returns {ok:true} or {ok:false, brokenAt:index}. */
function verifyChain(entries) {
  let prev = GENESIS;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (e.prevHash !== prev || e.hash !== entryHash(e)) return { ok: false, brokenAt: i };
    prev = e.hash;
  }
  return { ok: true };
}

module.exports = { GENESIS, nextEntry, verifyChain, entryHash };
