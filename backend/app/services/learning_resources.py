"""Reading routes distinguish official requirements from supporting textbooks.

Links point to publishers, universities or public-health authorities. No linked
textbook is represented as a university endorsement or a complete local syllabus.
"""
from app.services.board_sources import FRAMEWORKS
from app.services.curriculum_registry import CURRICULA

OPENSTAX = 'https://openstax.org/details/books/'
NURSING_LIBRARY = 'https://www2.openstax.org/nursing-2026'
NBF = 'https://www.nbf.org.pk/chapters-of-text-books'

def resource(title, url, kind, note):
    return dict(title=title, url=url, kind=kind, note=note)

def course_resources(subject):
    key = subject.canonical_key or ''
    scheme = CURRICULA.get(subject.curriculum_id, {})
    if subject.curriculum_id == 'LOCAL_PNC_FOUNDATIONS_2026':
        from app.seeds.depth_expansion import depth_for_subject
        return [resource('PNMC nursing pathway and curriculum index', scheme['source_url'],
            'reference', scheme['batch_note'])] + [resource('Supplementary lesson reading', e['source'],
                'reading', 'Supports an original lesson; not a verified PNMC examination blueprint.')
                for e in depth_for_subject(subject)]
    result = [resource('Official curriculum and batch requirements', scheme.get('source_url') or subject.source_url,
                       'curriculum', scheme.get('batch_note', 'Confirm applicability with your institution.'))]
    if subject.curriculum_id == 'PU_BSCS_SNAPSHOT_2026_11':
        from app.services.source_outcomes import SAMPLES
        if subject.code in SAMPLES:
            result.append(resource('Official PU course outcomes and detailed outline', SAMPLES[subject.code][0],
                'course_outline', 'Read both the course outcomes and the detailed topic list. App mappings are introductory and still need academic review.'))
    if subject.curriculum_id in ('PMDC_MDCAT_2025', 'PMDC_MDCAT_2026'):
        from app.services.health_outcome_samples import PMDC
        result.append(resource('Official MDCAT 2025 topic and outcome syllabus', PMDC,
            'course_outline', 'The full published 2025 syllabus includes all five test subjects. Confirm the applicable version for your exam year; lesson availability is separate from syllabus requirements.'))
    if key.startswith(('ssc-', 'hssc-')):
        result.append(resource('FBISE assessment framework and model-paper index',
            FRAMEWORKS.get(key, 'https://mail.fbise.edu.pk/curriculum_model_paper.php'), 'assessment',
            'Select your class and scheme. Model papers illustrate assessment; they are not previous exam papers. If a matching framework is not listed, ask FBISE or your college rather than using an older scheme.'))
        result.append(resource('National Book Foundation textbook chapters', NBF, 'reading',
            'Publisher-provided chapters; check the book, edition and class against your college list. This site may provide selected chapters rather than every complete textbook.'))
    books = []
    if 'physics' in key or key == 'natural-science': books += [('Physics', 'physics')]
    if 'chemistry' in key and 'bio' not in key: books += [('Chemistry 2e', 'chemistry-2e')]
    if 'biology' in key or key in ('microbiology', 'biochemistry'): books += [('Biology 2e', 'biology-2e')]
    if key in ('anatomy', 'physiology'): books += [('Anatomy and Physiology 2e', 'anatomy-and-physiology-2e')]
    if 'math' in key or key in ('reasoning-1',): books += [('Algebra and Trigonometry 2e', 'algebra-and-trigonometry-2e')]
    if key == 'calculus' or key.endswith('-2-math'): books += [('Calculus Volume 1', 'calculus-volume-1')]
    if 'statistics' in key or key in ('reasoning-2','epidemiology','nursing-research'): books += [('Introductory Statistics 2e', 'introductory-statistics-2e')]
    if 'economics' in key: books += [('Principles of Economics 3e', 'principles-economics-3e')]
    for title,slug in books:
        result.append(resource(title, OPENSTAX+slug, 'textbook',
            'Supplementary textbook. Use the official framework to select required chapters; examples and terminology may differ from your local examination.'))
    if subject.track_id == 6 and not key.startswith(('english','writing','quran')):
        result.append(resource('OpenStax nursing textbook library', NURSING_LIBRARY, 'textbook',
            'Full-text options include fundamentals, clinical skills, medical-surgical, maternal-newborn, mental-health, population-health, nutrition and pharmacology. Choose the book matching this course; local clinical protocols and instructor assessment govern practice.'))
    if subject.track_id == 7:
        from app.seeds.computing_revision import REFERENCES
        ref = {'discrete':'discrete','algorithms':'algorithms','data-structures':'algorithms',
               'digital-logic':'hardware','assembly':'hardware','architecture':'hardware',
               'operating-systems':'systems','databases':'sql','advanced-databases':'sql',
               'web':'http','hci':'accessibility','cloud':'cloud','ai':'ai'}
        base = key.removesuffix('-lab')
        if base in ref:
            result.append(resource('Primary technical reading', REFERENCES[ref[base]], 'reading',
                'Read the sections matching the lesson objectives. Technical documentation supplements, rather than defines, the university syllabus.'))
        if base.startswith('programming') or base == 'oop':
            result.append(resource('University programming course materials',
                'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
                'reading', 'Python is used in this supplementary course. Use the language required by your own course for assessed submissions.'))
    if key in ('pakistan','constitution') or key.endswith('-pakistan'):
        result.append(resource('National Assembly: constitutional texts', 'https://na.gov.pk/en/downloads.php', 'primary_source',
            'Use the applicable official edition and amendments. Historical explanation and present legal text have different roles.'))
    # Stable de-duplication preserves the official source as the first resource.
    return list({r['url']: r for r in result if r['url']}.values())

def course_requirements(subject):
    key = subject.canonical_key or ''
    if subject.curriculum_id == 'LOCAL_PNC_FOUNDATIONS_2026':
        return ['Confirm your nursing qualification and examination pathway with PNMC or your institution.',
                'Obtain the applicable official examination notice before planning exam-specific coverage.',
                'Use these lessons for foundation practice; request qualified review of clinical scenarios.']
    if key == 'elective':
        return ['Confirm the actual elective title and code with the college.',
                'Obtain its approved outline, prerequisites and assessment rubric before choosing lessons.']
    items = ['Compare each official outcome with the listed revision objectives.',
             'Read the corresponding textbook section and solve its exercises.',
             'Attempt the published model assessment, if available, under its stated conditions.']
    if subject.track_id == 6 and ('clinical' in key or 'lab' in key or key.startswith('compass')):
        items += ['Complete the institution’s supervised skills log and obtain instructor feedback; an app quiz cannot sign off clinical competence.']
    elif 'lab' in key:
        items += ['Submit runnable work, boundary/failure tests and the required lab record.']
    elif 'capstone' in key or key == 'internship':
        items += ['Agree deliverables, supervision, evidence and the marking rubric with the institution.']
    return items
