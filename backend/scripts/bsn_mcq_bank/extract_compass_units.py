"""Extract BSN course unit outlines from the UHS COMPASS 2025 curriculum PDF.

Usage (run isolated; the PDF is downloaded, untrusted data):
    python -I scripts/bsn_mcq_bank/extract_compass_units.py COMPASS.pdf OUT.json

Source: https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf
Output records course headings, unit headings (first printed line only), PDF
page locators and, where the printed outline has them, the per-unit MCQ/SEQ
paper-allocation numbers. Parsed numbers are heuristics from the text layer:
`allocation_parse` says whether they were read from the unit block, and every
value must be checked against the PDF page before it is quoted to students.
No database is opened.
"""
import json
import re
import sys
from pathlib import Path

ROMAN = {'i': 1, 'ii': 2, 'iii': 3, 'iv': 4, 'v': 5, 'vi': 6, 'vii': 7, 'viii': 8, 'ix': 9,
         'x': 10, 'xi': 11, 'xii': 12, 'xiii': 13, 'xiv': 14, 'xv': 15, 'xvi': 16}
UNIT = re.compile(r'^\s*unit[\s\-]*([ivx]+|\d+)\b[\s:.\-]*(.*)$', re.I)
CREDIT = re.compile(r'credit\s*hours?\s*:', re.I)
PAIR = re.compile(r'(?:^|\s)(\d{1,2}(?:\.\d)?)\s+(\d{1,2}(?:\.\d)?)\s*$')
TOTAL = re.compile(r'^\s*total(?:\s+marks)?\s+(\d{1,3})\s+(\d{1,2}(?:\.\d)?)\s*$', re.I)
LAST_COURSE_PAGE = 160  # internship/practical annexes follow; Arabic outline is not MCQ-unit based


def pages_from_pdf(pdf_path):
    from pypdf import PdfReader
    return [(i, p.extract_text() or '') for i, p in enumerate(PdfReader(pdf_path).pages, 1)]


def parse(pages):
    courses, course, unit = [], None, None
    for page, text in pages:
        if page > LAST_COURSE_PAGE:
            break
        lines = text.split('\n')
        for idx, raw in enumerate(lines):
            line = raw.strip()
            if CREDIT.search(line):
                prev = [x.strip() for x in lines[max(0, idx - 4):idx]
                        if x.strip() and not re.fullmatch(r'\d+', x.strip())]
                if page < 23 or not prev:
                    continue
                course = dict(heading=prev[-1], page=page, credit_line=line, units=[],
                              printed_total_mcq=None, printed_total_seq=None)
                courses.append(course)
                unit = None
                continue
            if course is None:
                continue
            total = TOTAL.match(line)
            if total:
                course['printed_total_mcq'] = float(total.group(1))
                course['printed_total_seq'] = float(total.group(2))
                unit = None
                continue
            m = UNIT.match(line)
            if m:
                token = m.group(1).lower()
                number = int(token) if token.isdigit() else ROMAN.get(token)
                title = m.group(2).strip()
                pair = PAIR.search(title)
                unit = dict(printed_label=f"Unit {m.group(1).upper()}", sequence=len(course['units']) + 1,
                            printed_number=number, title=PAIR.sub('', title).strip(' :') if pair else title.strip(' :'),
                            page=page, printed_mcq=None, printed_seq=None, allocation_parse='not_found')
                if pair:
                    unit.update(printed_mcq=float(pair.group(1)), printed_seq=float(pair.group(2)),
                                allocation_parse='unit_heading_line')
                course['units'].append(unit)
                continue
            if unit is not None and re.match(r'^\d+\.', line):
                unit['_topics_started'] = True
            if unit is not None and unit['printed_mcq'] is None:
                pair = re.fullmatch(r'(\d{1,2}(?:\.\d)?)\s+(\d{1,2}(?:\.\d)?)', line)
                if pair:
                    unit.update(printed_mcq=float(pair.group(1)), printed_seq=float(pair.group(2)),
                                allocation_parse='unit_block_line')
                elif not unit.get('_topics_started') and PAIR.search(line) and not re.match(r'^\d', line):
                    # wrapped heading such as "Unit IX: Oxygenation ... Cardiovascular / System 5 1"
                    pair = PAIR.search(line)
                    unit.update(printed_mcq=float(pair.group(1)), printed_seq=float(pair.group(2)),
                                allocation_parse='unit_title_continuation')
    for c in courses:
        for u in c['units']:
            u.pop('_topics_started', None)
        c['units_with_allocation'] = sum(u['printed_mcq'] is not None for u in c['units'])
        c['sum_of_unit_mcq'] = sum(u['printed_mcq'] or 0 for u in c['units'])
    return courses


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    courses = parse(pages_from_pdf(sys.argv[1]))
    out = dict(source_url='https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf',
               source_title='UHS Nursing Curriculum 2025 (COMPASS), v1.1, 13 June 2025',
               extracted_on='2026-12-18', extractor='pypdf text layer + heuristics',
               caution='Headings are first printed lines only; allocations are parsed heuristically. '
                       'Verify against the PDF page before quoting. Not a verified exam blueprint for any batch.',
               courses=courses)
    Path(sys.argv[2]).write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding='utf-8')
    print(f"{len(courses)} courses, {sum(len(c['units']) for c in courses)} units")
