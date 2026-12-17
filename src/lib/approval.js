// Approval rules. Approve/Reject are human panel buttons only.
function canDecide({ verdict, status, accountId, reason }) {
  if (!accountId) return { ok: false, error: 'No signed-in user.' };
  if (!reason || String(reason).trim().length < 3) return { ok: false, error: 'A reason is required.' };
  if (status !== 'PENDING_REVIEW') return { ok: false, error: 'Nothing is waiting for review.' };
  if (!['NO_LONGER_HOLDS', 'STRICTER_THAN_NEEDED'].includes(verdict)) return { ok: false, error: 'This verdict needs no review.' };
  return { ok: true };
}
module.exports = { canDecide };
