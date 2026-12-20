"""Insert an exchange pack into an empty, exact-version subject as drafts only.

Caller owns transaction/commit and must authenticate an administrator. Existing
content is never updated, deleted or published. Repeated imports are rejected.
"""
import json
from validate_study_pack import validate
from app.models import Subject, StudyUnit, MCQQuestion, OutcomeManifest, User

# Optional BSN MCQ-bank metadata preserved in the draft row's quality_note.
BANK_FIELDS = ('cognitive_level', 'option_explanations', 'objective', 'official_unit_sequence', 'review_flags')

def import_draft_pack(db, subject_id, administrator_id, bundle):
    m, lessons = bundle['manifest'], bundle['lessons']
    report = validate(m, lessons)
    if not report['structurally_valid'] or report['lessons_missing']:
        raise ValueError('Complete valid pack required: ' + '; '.join(report['errors']))
    admin = db.get(User, administrator_id)
    if not admin or admin.role != 'admin' or not admin.is_active:
        raise ValueError('Active administrator required')
    subject = db.get(Subject, subject_id)
    if not subject or (subject.curriculum_id, subject.code) != (m['curriculum_id'], m['course_code']):
        raise ValueError('Exact subject curriculum_id and course code required')
    if subject.publication_status == 'published':
        raise ValueError('Cannot import into a published subject')
    if db.query(StudyUnit).filter_by(subject_id=subject_id).first() or db.query(MCQQuestion).filter_by(subject_id=subject_id).first() or db.get(OutcomeManifest, subject_id):
        raise ValueError('Target must be empty; existing content is never overwritten')
    units, questions = {}, {}
    with db.begin_nested():
        for l in lessons:
            sources = {s['id']:s for s in m['sources'] + l['sources']}
            source_text = '\n\n## Sources\n' + '\n'.join(f"- [{s['title']}]({s['url']}) — {s.get('locator', '')}" for s in sources.values())
            unit = StudyUnit(subject_id=subject_id, unit_number=l['unit_number'], title=l['title'],
                notes_markdown=l['notes_markdown']+'\n\n'+l.get('roman_urdu_support_markdown','')+source_text,
                past_papers_markdown='# Original practice — not past-paper questions\n\n'+l['practice_markdown'],
                cheat_sheet_markdown=l['cheat_sheet_markdown'], viva_flashcards_json=json.dumps(l['flashcards'],ensure_ascii=False),
                publication_status='review_required', exam_frequency_tag='Original study material — review pending',
                is_high_yield=False,is_free_preview=False,source_url=sources['S3']['url'],
                quality_note=json.dumps({'exchange_lesson_id':l['lesson_id'],'exercises':l['exercises'],'sources':l['sources'],'unresolved_items':l['unresolved_items'],
                    **{k:l[k] for k in ('official_unit','live_unit_id','live_unit_fit') if k in l}},ensure_ascii=False))
            db.add(unit);db.flush();units[l['lesson_id']]=unit.id
            for q in l['mcqs']:
                row=MCQQuestion(subject_id=subject_id,unit_id=unit.id,
                    **{k:q[k] for k in ('stem','option_a','option_b','option_c','option_d','correct_option','explanation')},
                    difficulty={'Moderate':'Medium','Difficult':'Hard'}.get(q['difficulty'],q['difficulty']),
                    publication_status='review_required',is_high_yield=False,past_paper_ref='Original practice — not a past paper',
                    source_url=sources[q['source_ids'][0]]['url'],
                    quality_note=json.dumps({'exchange_id':q['id'],'outcome_ids':q['outcome_ids'],'source_ids':q['source_ids'],
                        **{k:q[k] for k in BANK_FIELDS if k in q}},ensure_ascii=False))
                db.add(row);db.flush();questions[q['id']]=row.id
        payload={'scope':'complete','sources':m['sources'],'exchange_manifest':m,'outcomes':[
            {**o,'unit_ids':[units[lid] for lid in o['lesson_ids']],
             'question_ids':[questions[aid] for aid in o['assessment_ids'] if aid in questions]}
            for o in m['outcomes']]}
        db.add(OutcomeManifest(subject_id=subject_id,payload_json=json.dumps(payload,ensure_ascii=False),updated_by=administrator_id))
        subject.total_units=len(lessons)
        subject.publication_status='review_required'
    return {**report,'subject_id':subject_id,'unit_ids':units,'question_ids':questions}
