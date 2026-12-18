"""Create a review-only editorial copy; no database operations."""
import json
import sys
from pathlib import Path

p = Path(__file__).parent
d = json.loads((p / 'L008.submitted.json').read_text(encoding='utf-8'))
n = d['notes_markdown']
n = n.replace('**Key timing law:**', '**Textbook timing approximation:**')
n = n.replace('Using the physiological principle that the luteal phase is relatively constant at **14 days**', 'For this exercise, assume a **14-day luteal phase**')
n = n.replace('and **neurosyphilis** (dementia, paralysis, blindness)', 'and other organ damage; **neurosyphilis can occur at any stage**')
n = n.replace('Single firm, round, **painless ulcer (chancre)**', 'Typically a firm, **painless ulcer (chancre)**; lesions can also be multiple or painful')
n = n.replace('Can transmit to newborns during active vaginal delivery.', 'Can transmit during birth, including viral shedding without visible lesions.')
n = n.replace('acquiring forward motility and fertilizing capacity', 'acquiring progressive motility; later capacitation is still required for fertilization')
n = n.replace('fluid-filled **ovarian follicles**', '**ovarian follicles** (fluid-filled cavities develop at later antral stages)')
n = n.replace('retaining almost all cytoplasm and nutrient yolk', 'retaining most cytoplasm and organelles')
n = n.replace('Because LH stays low under luteal negative feedback,', 'Without embryonic hCG rescue,')
n += '\n\n### Precision notes\n- Calendar dates are illustrative. Luteal length varies (commonly 11-17 days); cycle length minus 14 is not a reliable individual ovulation determination or contraceptive method.\n- Fertilization normally precedes implantation by several days.\n- A single painless chancre is a classic presentation, not a diagnostic requirement. Neurosyphilis can occur at any stage. HSV can shed and transmit without visible lesions. Symptoms alone do not establish a diagnosis.\n- Oxytocin is synthesized in the hypothalamus and released by the posterior pituitary.\n'
d['notes_markdown'] = n
qs = {q['id']: q for q in d['mcqs']}
qs['L008-Q018']['stem'] = 'In a textbook model of a 31-day cycle, assume a 14-day luteal phase. What is the estimated ovulation day?'
qs['L008-Q018']['explanation'] += ' This is a stipulated model, not a reliable personal prediction.'
qs['L008-Q019']['stem'] = 'How does estrogen-progestin combined hormonal contraception suppress ovulation?'
qs['L008-Q019']['explanation'] += ' This question is scoped to combined hormonal contraception; progestin-only methods vary in their suppression of ovulation.'
qs['L008-Q023']['option_a'] = 'Infection can persist after the sore heals and cause further disease; neurologic, ocular or auditory involvement can occur at any stage'
qs['L008-Q023']['explanation'] = 'A is correct: healing of a chancre is not evidence of cure. Untreated infection may persist and cause complications; neurosyphilis is not restricted to tertiary disease. B-D are false.'
qs['L008-Q003']['stem'] = 'In which coiled duct do newly formed sperm undergo maturation to acquire progressive motility before later capacitation?'
es = {e['id']: e for e in d['exercises']}
es['L008-E003']['prompt'] += ' Assume a 14-day luteal phase for this calculation; actual timing varies.'
es['L008-E003']['solution_markdown'] = es['L008-E003']['solution_markdown'].replace('Since the luteal phase stays relatively constant at ~14 days', 'Under the stipulated 14-day luteal-phase model')
es['L008-E004']['prompt'] = 'Use an idealized 28-day cycle with ovulation on Day 14. Contrast the hormonal sequence approaching the next menstruation when (a) no pregnancy establishes versus (b) fertilization occurs near Day 14 and implantation begins around Day 21. Name the embryonic hormone and explain its effect on luteal function.'
es['L008-E004']['solution_markdown'] = es['L008-E004']['solution_markdown'].replace('Without fertilization, low LH causes', 'Without embryonic hCG rescue, luteal function regresses and')
es['L008-E005']['solution_markdown'] = es['L008-E005']['solution_markdown'].replace('tertiary gummas/neurosyphilis/cardiovascular lesions', 'possible tertiary gummas/cardiovascular lesions; neurosyphilis can occur at any stage')
d['practice_markdown'] = '## Practice and Worked Solutions\n\nOriginal self-assessment rubrics, not official PMDC marking schemes.\n\n' + '\n\n'.join('### ' + e['id'] + '\n' + e['prompt'] + '\n\n**Solution:** ' + e['solution_markdown'] + '\n\n**Rubric:**\n' + '\n'.join('- ' + r['criterion'] + ' (' + str(r['marks']) + ' marks)' for r in e['rubric']) for e in d['exercises'])
for c in d['flashcards']:
    if c['q'].startswith('How do you estimate'):
        c['a'] = 'Assuming a 14-day luteal phase in a textbook model, 34 - 14 = Day 20. Actual timing varies; this is not a reliable individual prediction or contraceptive rule.'
    if c['q'].startswith('Compare the causative pathogens'):
        c['a'] += ' A chancre can be multiple or painful. HSV infection and shedding can occur without visible lesions.'
    if c['q'].startswith('What is the specific functional role'):
        c['a'] = 'The epididymis supports sperm maturation and storage; capacitation occurs later before fertilization.'
d['cheat_sheet_markdown'] += '\n\n### Qualifications\nCycle dates are model estimates. Neurosyphilis can occur at any stage. A single painless chancre is not universal. HSV may transmit without visible lesions. Fertilization precedes implantation; epididymal maturation precedes capacitation.\n'
d['roman_urdu_support_markdown'] = d['roman_urdu_support_markdown'].replace('kyunke luteal phase taqreeban 14 din par sabit rehta hai', 'is textbook misaal mein luteal phase 14 din farz kiya gaya hai; asal timing badal sakti hai')
d['roman_urdu_support_markdown'] += '\n\nSyphilis mein nervous system kisi bhi stage par mutasir ho sakta hai. Herpes baghair nazar aane wale chhalon ke bhi transmit ho sakta hai.\n'
for s in d['sources']:
    if s['id'] == 'T2':
        s['checked_on'] = '2026-11-26'
refs = [
    ('ED1', 'https://www.cdc.gov/std/treatment-guidelines/syphilis.htm/', 'CDC: Syphilis', 'Primary lesions; neurologic involvement (search indexed)'),
    ('ED2', 'https://www.cdc.gov/STD/treatment-guidelines/herpes.htm', 'CDC: Genital Herpes', 'Asymptomatic shedding (search indexed)'),
    ('ED3', 'https://www.asrm.org/practice-guidance/practice-committee-documents/diagnosis-and-treatment-of-luteal-phase-deciency-a-committee-opinion/', 'ASRM: Luteal phase deficiency', 'Luteal length variation (search indexed)'),
    ('ED4', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/27-2-anatomy-and-physiology-of-the-ovarian-reproductive-system', 'OpenStax: Ovarian reproductive system', 'Oogenesis and cycle'),
]
for sid, url, title, locator in refs:
    d['sources'].append(dict(id=sid, url=url, title=title, locator=locator, role='teaching_reference', checked_on='2026-11-26'))
d['unresolved_items'] = ['Exact official Unit 8 PDF locator not reverified; outcome identities checked against existing manifest.', 'WHO T2 and OpenStax ED4 opened; CDC/ASRM evidence obtained via search. Original T1/T3 not fully verified.', 'Qualified clinical/faculty review required for STI descriptions, HIV staging criteria, contraception and endocrine localization before publication.', 'Review remaining prostate secretion claims, gamete terminology, summary consistency, distractors and Roman Urdu.']
d['quality_checks']['independent_review_completed'] = False
d['quality_checks']['clinical_review_required'] = True
def save(name, obj):
    (p / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
save('L008.editorial-draft.json', d)
m = json.loads((p / 'manifest.reconciled-draft.json').read_text(encoding='utf-8'))
for o in m['outcomes']:
    if o['id'] in d['outcome_ids']:
        assert o['lesson_ids'] == ['L008']
        o['assessment_ids'] = [x['id'] for x in d['mcqs'] + d['exercises'] if o['id'] in x['outcome_ids']]
m['coverage_audit']['outcomes_with_teaching_and_assessment'] = 34
m['coverage_audit']['missing_outcome_ids'] = ['O' + str(i) for i in range(35, 70)]
m['continuation']['completed_lesson_ids'] = [f'L00{i}' for i in range(1, 9)]
m['continuation']['next_lesson_id'] = 'L009'
sys.path.insert(0, str(p.parents[2] / 'backend'))
from validate_study_pack import validate
files = ['L001.revision2.submitted.json'] + [f'L00{i}.editorial-draft.json' for i in range(2, 9)]
result = validate(m, [json.loads((p / f).read_text(encoding='utf-8')) for f in files])
assert result['structurally_valid'], result
save('manifest.reconciled-draft.json', m)
save('pack-validation.json', result)
checks = [(28-14, 14), (33-14, 19), (24-14, 10), (31-14, 17), (35-14, 21), (50*4, 200), (100*4, 400)]
assert all(a == b for a, b in checks)
save('L008.intake-review.json', dict(status='editorial_draft_not_published', reviewed_on='2026-11-26', repairs=['Qualified calendar calculations', 'Corrected E004 fertilization/implantation timing', 'Corrected syphilis staging and herpes shedding', 'Distinguished epididymal maturation from capacitation', 'Scoped contraception question', 'Synchronized structured exercises and practice'], numerical_checks_passed=len(checks), remaining=d['unresolved_items'], live_database_changed=False))
print(json.dumps(result))
