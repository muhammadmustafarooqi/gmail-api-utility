import { log } from '../utils/logger.js';

// in-memory cache – reset every restart
const labelCache = new Map();

export async function ensureLabels(client, labelNames) {
  const ids = [];
  for (const name of labelNames) {
    if (labelCache.has(name)) {
      ids.push(labelCache.get(name));
      continue;
    }
    // stub: pretend we created it and got an id
    const fakeId = `LABEL_ID_${name.replace(/[^a-zA-Z0-9]/g, '_')}`.toUpperCase();
    labelCache.set(name, fakeId);
    log(`[LABEL] ensured "${name}" -> ${fakeId}`);
    ids.push(fakeId);
  }
  return ids;
}