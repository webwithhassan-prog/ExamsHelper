"""Write a review queue from the academic export; never infer complete coverage."""
import json
from collections import Counter
from pathlib import Path


def main():
    root = Path(__file__).resolve().parent.parent
    courses = json.loads((root / 'docs/academic-review-pack.json').read_text(encoding='utf-8'))['courses']
    counts = Counter(c['coverage']['scope'] for c in courses)
    lines = ['# Academic review queue', '',
             'Generated from academic-review-pack.json. Sample mappings do not establish full syllabus coverage.', '',
             f"Course placements: {len(courses)}. Outcome samples: {counts['sample']}. Not transcribed: {counts['not_transcribed']}.", '',
             'Unmapped counts below apply only to listed outcomes. Zero does not mean the full course is covered.', '',
             '| Curriculum | Code | Course | Lessons | Questions | Outcome scope | Unmapped listed outcomes | Review |',
             '| --- | --- | --- | ---: | ---: | --- | ---: | --- |']
    def cell(value):
        return str(value).replace('|', '\\|').replace('\n', ' ')
    for course in courses:
        coverage = course['coverage']
        scope = 'selection required' if course['selection_required'] else coverage['scope']
        row = [course['curriculum'], course['code'], course['name'], len(course['units']),
               len(course['questions']), scope, coverage['listed_outcomes'] - coverage['mapped_outcomes'],
               coverage['review_status']]
        lines.append('| ' + ' | '.join(map(cell, row)) + ' |')
    from app.services.official_updates import UPDATES, CHECKED
    lines += ['', f'## Official-source flags (refresh checked {CHECKED})', '',
              'Unconfirmed items stay unknown until an official document is found. '
              'Owner decisions are changes not applied automatically. Details: docs/official-sources/REFRESH_2026-12.md.', '',
              '| Curriculum | Finding | Status | Owner decision |', '| --- | --- | --- | --- |']
    for version, rows in UPDATES.items():
        for row in rows:
            if row['status'] == 'unconfirmed' or row['owner_decision']:
                lines.append('| ' + ' | '.join(map(cell, [version, row['summary'], row['status'],
                                                          row['owner_decision'] or '-'])) + ' |')
    target = root / 'docs/ACADEMIC_REVIEW_QUEUE.md'
    target.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'Wrote {len(courses)} courses: {target}')


if __name__ == '__main__':
    main()
