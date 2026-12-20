"""December 2026 official-source refresh: evidence integrity and additive-only registry rules."""
import hashlib
import json
import unittest
from pathlib import Path
from app.services.curriculum_registry import CURRICULA, DEFAULTS, presets
from app.services.official_updates import UPDATES, STATUSES, EVIDENCE, updates_for

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'docs/sources/2026-12'


class OfficialSourceTests(unittest.TestCase):
    def test_every_listed_curriculum_has_refresh_findings(self):
        for version, curriculum in CURRICULA.items():
            self.assertTrue(updates_for(version), version)
            self.assertEqual(curriculum['source_updates'], updates_for(version))
        self.assertEqual(set(UPDATES) - set(CURRICULA), set())

    def test_findings_are_official_and_well_formed(self):
        official = ('pmdc.pk', 'uhs.edu.pk', 'fbise.edu.pk', 'uet.edu.pk', 'nust.edu.pk',
                    'pu.edu.pk', 'nu.edu.pk', 'pnmc.gov.pk')
        for version, rows in UPDATES.items():
            self.assertEqual(len({r['id'] for r in rows}), len(rows), version)
            for row in rows:
                self.assertIn(row['status'], STATUSES)
                self.assertTrue(row['source_url'].startswith('https://'))
                host = row['source_url'].split('/')[2]
                self.assertTrue(any(host == d or host.endswith('.' + d) for d in official), row['source_url'])
                self.assertTrue(row['source_locator'])
                self.assertEqual(row['evidence'], EVIDENCE)

    def test_unconfirmed_values_stay_unknown_not_zero(self):
        for rows in UPDATES.values():
            for row in rows:
                if row['status'] == 'unconfirmed':
                    for key, value in row['values'].items():
                        self.assertIsNone(value, f"{row['id']}.{key}")

    def test_evidence_hashes_match_committed_files(self):
        data = json.loads((SOURCES / 'evidence-2026-12.json').read_text(encoding='utf-8'))
        self.assertTrue(data['files'])
        for entry in data['files']:
            self.assertTrue(entry['url'].startswith('https://'))
            self.assertTrue(entry['locator'] and 'confirms' in entry and 'does_not_confirm' in entry)
            if entry['file']:
                digest = hashlib.sha256((SOURCES / entry['file']).read_bytes()).hexdigest()
                self.assertEqual(digest, entry['sha256'], entry['file'])
            else:
                self.assertTrue(entry.get('not_committed_reason') or entry['sha256'] is None)

    def test_registry_changes_are_additive(self):
        # No speculative 2027 versions; existing ids and defaults kept.
        self.assertFalse(any('2027' in key for key in CURRICULA))
        self.assertEqual(DEFAULTS[4], 'PMDC_MDCAT_2026')
        self.assertIn('PMDC_MDCAT_2025', CURRICULA)
        names = [c['name'] for c in CURRICULA['FBISE_HSSC_CS_2024']['courses']]
        self.assertTrue(any('Computer Science & Entrepreneurship' in n for n in names),
                        'rename awaits owner decision; existing names must not change silently')
        self.assertEqual(len(CURRICULA['UHS_BSN_COMPASS_2025']['courses']), 86)

    def test_key_confirmed_and_open_findings(self):
        mdcat = {r['id']: r for r in updates_for('PMDC_MDCAT_2026')}
        self.assertEqual(mdcat['mdcat-2026-held-20-sep']['values']['test_date'], '2026-09-20')
        self.assertEqual(mdcat['mdcat-2027']['status'], 'unconfirmed')
        self.assertIsNone(mdcat['mdcat-pass-percentage-2026-27']['values']['pass_percent_mbbs'])
        uhs = {r['id']: r for r in updates_for('UHS_BSN_COMPASS_2025')}
        self.assertEqual(uhs['uhs-bsn-mcq-blueprint']['status'], 'unconfirmed')
        fbise = {r['id']: r for r in updates_for('FBISE_SSC_SCIENCE_2024')}
        self.assertEqual(fbise['fbise-50pc-mcq-pattern']['values']['mcq_share_percent'], 50)
        self.assertIn('fbise-ssc-bilingual-papers', fbise)
        self.assertNotIn('fbise-ssc-bilingual-papers', {r['id'] for r in updates_for('FBISE_HSSC_MEDICAL_2024')})
        ecat = {r['id']: r for r in updates_for('UET_ECAT_COMPUTING_2026')}
        self.assertFalse(ecat['ecat-pattern']['values']['negative_marking'])

    def test_semester_three_datesheet_matches_compass_rows(self):
        sem3 = {c['key'] for c in CURRICULA['UHS_BSN_COMPASS_2025']['courses'] if c['semester'] == 3}
        datesheet = {'pathophysiology-1', 'ict', 'health-assessment-1', 'entrepreneurship', 'adult-health-1',
                     'civics', 'microbiology', 'pharmacology-1', 'epc-1'}
        self.assertLessEqual(datesheet, sem3)

    def test_presets_expose_update_summary(self):
        for rows in presets().values():
            for row in rows:
                self.assertEqual(set(row['source_update_summary']), set(STATUSES))


if __name__ == '__main__':
    unittest.main()
