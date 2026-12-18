"""Paraphrased outcome samples; these are neither full outlines nor clinical approval."""
UHS = 'https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf'
PMDC = 'https://www.pmdc.pk/Documents/Syllabus/Uniform%20Curriculum%20MDCAT-2025%20%20Final%20%2826-05-2025%29.pdf'

# key -> source, [(code, paraphrase, exact lesson titles, source section)]
NURSING = {
'anatomy': [
 ('LO1','Explain the body’s structural organization.',['Anatomical position, planes and directional terms'],'Basic Anatomy, outcome 1'),
 ('LO2','Describe organ and system anatomy.',['Tracing circulation and respiratory anatomy'],'Basic Anatomy, outcome 2'),
 ('LO3','Recognize major tissue features and blood composition.',['Tissues, organs and protective membranes'],'Basic Anatomy, outcome 3'),
],
'biochemistry': [
 ('LO1','Relate chemical principles to biological processes.',['Enzymes and metabolic pathways'],'Basic Biochemistry, outcome 1'),
 ('LO2','Connect biomolecular structure, function and energy use.',['Fuel metabolism and acid-base foundations'],'Basic Biochemistry, outcome 2'),
],
'nursing-fundamentals-1': [
 ('LO1','Explain how nursing and healthcare developed.',[],'Fundamental of Nursing-I, outcome 1'),
 ('LO5','Explain a professional nurse’s responsibilities.',['Professional nursing roles and accountability'],'Fundamental of Nursing-I, outcome 5'),
 ('LO7','Explain professional ethics and practice standards.',['Professional nursing roles and accountability'],'Fundamental of Nursing-I, outcome 7'),
],
'nursing-fundamentals-2': [
 ('LO2','Explain evaluation’s role in nursing practice.',['Assessment, planning and evaluation'],'Fundamental of Nursing-II, outcome 2'),
 ('LO4','Begin applying the nursing process safely.',['Assessment, planning and evaluation'],'Fundamental of Nursing-II, outcome 4'),
],
'mental-health': [
 ('LO2','Apply nursing-process concepts to mental healthcare.',['Therapeutic communication and structured observation'],'Mental Health Nursing, outcome 2'),
 ('LO4','Investigate cultural influences on mental health.',[],'Mental Health Nursing, outcome 4'),
],
'reproductive-health': [
 ('LO1','Explain nursing and team roles in reproductive care.',['Respectful reproductive care and continuity'],'Reproductive Health, outcome 1'),
 ('LO3','Connect reproductive outcomes with poverty and care access.',['Respectful reproductive care and continuity'],'Reproductive Health, outcome 3'),
],
}
MDCAT = {
'mdcat-physics': [
 ('1.1','Add vectors through perpendicular components.',['Vector components, dot products and perpendicular results'],'Physics, Vectors and Equilibrium, outcome 1.1'),
 ('1.2','Relate the dot product to angle.',['Vector components, dot products and perpendicular results'],'Physics, Vectors and Equilibrium, outcome 1.2'),
 ('2.1','Explain change in position.',['Motion graphs and constant acceleration'],'Physics, Force and Motion, outcome 2.1'),
 ('2.2','Calculate mean velocity.',['Motion graphs and constant acceleration'],'Physics, Force and Motion, outcome 2.2'),
 ('2.3','Interpret straight-line position-time plots.',['Motion graphs and constant acceleration'],'Physics, Force and Motion, outcome 2.3'),
],
'mdcat-biology': [
 ('6.1','Explain enzymes’ distinctive properties.',['Enzymes and biological molecules'],'Biology, Enzymes, outcome 6.1'),
 ('6.2','Explain how enzyme catalysis operates.',['Enzymes and biological molecules'],'Biology, Enzymes, outcome 6.2'),
 ('6.3','Predict how conditions alter enzyme activity.',['Enzymes and biological molecules'],'Biology, Enzymes, outcome 6.3'),
 ('6.4','Describe inhibition of enzyme activity.',['Enzyme inhibition and interpreting activity curves'],'Biology, Enzymes, outcome 6.4'),
],
}


def sample_definition(subject):
    if subject.curriculum_id == 'UHS_BSN_COMPASS_2025' and subject.canonical_key in NURSING:
        return UHS, NURSING[subject.canonical_key]
    if subject.curriculum_id in ('PMDC_MDCAT_2025', 'PMDC_MDCAT_2026') and subject.canonical_key in MDCAT:
        return PMDC, MDCAT[subject.canonical_key]
    return None
