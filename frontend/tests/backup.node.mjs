import test from 'node:test';
import assert from 'node:assert/strict';
import { exportNotes, validateNotes } from '../src/utils/studyBackup.js';
test('backup excludes tokens, device identity, scores and offline course cache', () => {
  const data = { prepvault_token: 'SECRET', prepvault_device_fp: 'device', prepvault_offline_units_v2_1: 'paid', prepvault_sticky_notes_12: '[]' };
  const store = { length: 4, key: i => Object.keys(data)[i], getItem: key => data[key] };
  assert.deepEqual(exportNotes(store, 1).vaultData, { prepvault_sticky_notes_12: '[]' });
});
test('import validates account and rejects every unsupported key before writing', () => {
  const valid = { version: '2.0', user_id: 1, vaultData: { prepvault_sticky_notes_12: '[]' } };
  assert.equal(validateNotes(valid, 1).length, 1);
  assert.throws(() => validateNotes(valid, 2));
  assert.throws(() => validateNotes({ ...valid, vaultData: { ...valid.vaultData, prepvault_token: 'injected' } }, 1));
  assert.throws(() => validateNotes({ ...valid, version: '1.0' }, 1));
});
