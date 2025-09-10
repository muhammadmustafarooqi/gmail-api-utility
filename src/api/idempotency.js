// in-memory stub – reset every restart
const seen = new Set();

export async function checkIdempotency(orgId, key) {
  if (!key) return false; // no key = no guard
  const composite = `${orgId}:${key}`;
  if (seen.has(composite)) return true;
  seen.add(composite);
  return false;
}