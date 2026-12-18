import itertools
import sqlite3
import unittest
from contextlib import closing
from types import SimpleNamespace
from app.seeds.curriculum_gap_lessons import MATCH_CODE, BFS_CODE, LOAN_SCHEMA, ADDITIONS
from app.seeds.reviewed_content import PACKS
from app.services.source_outcomes import SAMPLES
from app.services.curriculum_registry import CURRICULA
from app.services.health_outcome_samples import NURSING, MDCAT, sample_definition


class CurriculumGapTests(unittest.TestCase):
    def test_followup_questions_map_to_real_lessons_with_distinct_options(self):
        from app.seeds.followup_questions import QUESTIONS
        titles = {lesson[0] for _, lessons in PACKS.values() for lesson in lessons}
        stems = set()
        for title, stem, options, key, difficulty, explanation, source in QUESTIONS:
            self.assertIn(title, titles)
            self.assertEqual(len(set(options)), 4)
            self.assertIn(key, 'ABCD')
            self.assertIn(difficulty, ('Easy', 'Medium', 'Hard'))
            self.assertTrue(source.startswith('https://'))
            self.assertNotIn(stem, stems)
            self.assertGreater(len(explanation), 100)
            stems.add(stem)

    def test_string_matching_matches_reference_on_boundary_and_overlap_cases(self):
        scope = {}
        exec(MATCH_CODE, scope)
        strings = [''.join(chars) for size in range(5) for chars in itertools.product('ab', repeat=size)]
        for text in strings:
            for pattern in strings:
                expected = [i for i in range(len(text)+1) if text.startswith(pattern, i)]
                self.assertEqual(scope['matches'](text, pattern), expected, (text, pattern))

    def test_bfs_cycles_unreachable_and_shortest_route(self):
        scope = {}
        exec(BFS_CODE, scope)
        graph = {'S':['A','B'], 'A':['S','G'], 'B':['C'], 'C':['G']}
        self.assertEqual(scope['shortest_path'](graph, 'S', 'G'), ['S','A','G'])
        self.assertEqual(scope['shortest_path'](graph, 'S', 'S'), ['S'])
        self.assertIsNone(scope['shortest_path'](graph, 'S', 'missing'))

    def test_library_integrity_and_reborrowing(self):
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript(LOAN_SCHEMA)
            with self.assertRaises(sqlite3.IntegrityError):
                db.execute("INSERT INTO Loan VALUES (101,1,10,'2026-11-15',NULL)")
            with self.assertRaises(sqlite3.IntegrityError):
                db.execute("INSERT INTO Loan VALUES (102,99,10,'2026-11-15','2026-11-16')")
            db.execute("UPDATE Loan SET returned_on='2026-11-16' WHERE loan_id=100")
            db.execute("INSERT INTO Loan VALUES (103,1,10,'2026-11-17',NULL)")
            self.assertEqual(db.execute('SELECT COUNT(*) FROM Loan').fetchone()[0], 2)

    def test_invariant_example_including_zero(self):
        for n in range(100):
            total = 0
            for i in range(n):
                self.assertEqual(total, i*i)
                total += 2*i+1
            self.assertEqual(total, n*n)

    def test_outcome_mappings_use_real_courses_and_existing_lesson_titles(self):
        courses = {c['code']: c for c in CURRICULA['PU_BSCS_SNAPSHOT_2026_11']['courses']}
        for code, (url, outcomes) in SAMPLES.items():
            self.assertIn(code, courses)
            titles = {row[0] for row in PACKS[courses[code]['key']][1]}
            for _, _, mapped in outcomes:
                self.assertTrue(set(mapped) <= titles, (code, mapped))
        for registry in (NURSING, MDCAT):
            for key, outcomes in registry.items():
                titles = {row[0] for row in PACKS[key][1]}
                for _, _, mapped, _ in outcomes:
                    self.assertTrue(set(mapped) <= titles, (key, mapped))
        self.assertIsNone(sample_definition(SimpleNamespace(curriculum_id='FBISE_HSSC_MEDICAL_2024', canonical_key='mdcat-biology')))

    def test_new_lessons_have_complete_tasks_and_valid_answer_keys(self):
        for lessons in ADDITIONS.values():
            for lesson in lessons:
                self.assertEqual(len(lesson), 10)
                self.assertTrue(all(lesson[i] for i in range(7)))
                self.assertEqual(len(set(lesson[7])), 4)
                self.assertIn(lesson[8], 'ABCD')
                self.assertTrue(lesson[9])


if __name__ == '__main__':
    unittest.main()
