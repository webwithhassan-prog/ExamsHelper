// Explicit allowlist: authentication, cached course content and scores are never portable notes.
export const allowedStudyKey = key => /^prepvault_(sticky_notes|blank_pages|blank_canvas|highlights)_\d+$/.test(key);
export function exportNotes(storage, userId) {
  const vaultData = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (allowedStudyKey(key)) vaultData[key] = storage.getItem(key);
  }
  return { version: '2.0', user_id: userId, timestamp: new Date().toISOString(), vaultData };
}
export function validateNotes(parsed, userId) {
  if (parsed?.version !== '2.0' || parsed.user_id !== userId || !parsed.vaultData || Array.isArray(parsed.vaultData) || typeof parsed.vaultData !== 'object') throw new Error('Choose a version 2 notes backup for this account.');
  const entries = Object.entries(parsed.vaultData);
  if (entries.length > 2000 || entries.some(([key, value]) => !allowedStudyKey(key) || typeof value !== 'string' || value.length > 2_000_000)) throw new Error('This file contains unsupported records. Nothing was imported.');
  return entries;
}
