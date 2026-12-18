"""Paraphrased PU outcome samples checked 2026-11-15; never applied to FAST.

These high-level CLO samples do not enumerate every topic in the course description.
Lesson links indicate introductory relevance, not complete mastery of a CLO.
"""
SAMPLES = {
 'CC-112': ('https://pu.edu.pk/document/merit/exam/1738648017BS%20Computer%20Science%20CC-112.pdf', [
    ('CLO1', 'Explain a problem-solving process and its logic.', ['Problem solving, algorithms and C programs', 'Selection, loops and invariants']),
    ('CLO2', 'Use foundational programming ideas in implementations.', ['Types, expressions and formatted input/output', 'Functions, scope and recursion']),
    ('CLO3', 'Develop executable algorithms for practical tasks.', ['Arrays, searching and sorting', 'Pointers and dynamic memory']),
 ]),
 'CC-215': ('https://pu.edu.pk/document/merit/exam/1751541151CC-215.pdf', [
    ('CLO1', 'Explain database foundations and the surrounding system environment.', ['Database architecture and data independence']),
    ('CLO2', 'Apply an understanding of models used to represent data.', ['Entity relationships and relational mapping']),
    ('CLO3', 'Explain design stages and approaches to improving database performance.', ['Functional dependencies and normalization', 'Procedural SQL, indexes and distributed design']),
    ('CLO4', 'Explain transactions, concurrent operations, recovery and distributed storage.', ['Transactions, isolation and recovery', 'Procedural SQL, indexes and distributed design']),
    ('CLO5', 'Construct SQL statements to retrieve and manipulate data.', ['SQL queries, grouping and subqueries', 'Relational algebra and joins']),
    ('CLO6', 'Develop foundational procedural SQL, trigger and stored-routine skills.', ['Procedural SQL, indexes and distributed design']),
    ('CLO7', 'Design a working database for a small organization.', ['A small library database: requirements to acceptance tests']),
 ]),
 'GE-167': ('https://pu.edu.pk/document/merit/exam/1728544664GE-167.pdf', [
    ('CLO1', 'Explain core discrete objects, including sets, arrangements, relations and networks.', ['Sets, relations and proof techniques', 'Counting, graphs and recurrence models']),
    ('CLO2', 'Use proofs and careful reasoning to solve problems and analyze programs.', ['Propositions, implications and quantified statements', 'Sets, relations and proof techniques']),
    ('CLO3', 'Use discrete mathematics in areas such as verification, databases, AI and cryptography.', ['Loop invariants as a bridge from proof to program']),
    ('CLO4', 'Compare discrete representations and their usefulness for algorithms and data structures.', ['Counting, graphs and recurrence models']),
 ]),
}

from app.services.pu_outcomes_extended import SAMPLES as EXTENDED_SAMPLES
SAMPLES.update(EXTENDED_SAMPLES)


def source_sample(db, subject):
    from app.services.health_outcome_samples import sample_definition
    health = sample_definition(subject)
    pu = subject.curriculum_id == 'PU_BSCS_SNAPSHOT_2026_11' and subject.code in SAMPLES
    if not pu and not health:
        return {'scope': 'not_transcribed', 'outcomes': []}
    from app.models import StudyUnit, MCQQuestion
    if pu:
        source, sample_rows = SAMPLES[subject.code]
        rows = [(code, description, titles, f'PDF page 1, {code}') for code, description, titles in sample_rows]
    else:
        source, rows = health
    units = {u.title: u.id for u in db.query(StudyUnit).filter_by(subject_id=subject.id, publication_status='published').all()}
    questions = db.query(MCQQuestion).filter_by(subject_id=subject.id, publication_status='published').all()
    outcomes = []
    for code, description, titles, locator in rows:
        ids = [units[t] for t in titles if t in units]
        outcomes.append(dict(code=code, description=description, source_url=source,
            source_locator=f'{locator}; paraphrased introductory mapping, checked 2026-11-15',
            unit_ids=ids, question_ids=[q.id for q in questions if q.unit_id in ids]))
    return {'scope': 'sample', 'outcomes': outcomes}
