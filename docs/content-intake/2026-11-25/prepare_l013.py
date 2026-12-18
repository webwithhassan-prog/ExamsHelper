"""Reproduce L013 editorial intake; preserves the submitted source."""
import json
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parents[2] / 'backend'))
from validate_study_pack import validate

def read(name):
    return json.loads((P / name).read_text(encoding='utf-8'))

def write(name, value):
    (P / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

d = read('L013.submitted.json')
replacements = {
    'permanently open': 'supported against collapse',
    'permanently patent': 'patent under normal conditions',
    'respond strongly only when PO2 falls below': 'respond increasingly strongly as PO2 falls, especially below',
    'Elastic recoil of lungs and chest wall': 'Net elastic recoil of the respiratory system',
    'elastic recoil of stretched lung tissue and chest wall': 'net elastic recoil of the respiratory system',
    'It requires zero muscle contraction;': 'It normally requires no active expiratory muscle contraction;',
    'Bohr Right Shift': 'Right shift (CO2/pH: Bohr effect; temperature/BPG: separate effects)',
    'causing malignant metaplasia and uncontrolled tumor growth that obstructs airways and metastasizes early': 'disrupting growth control and potentially producing malignant tumors that can invade and spread; metaplasia itself is not cancer',
    'exact same tar carcinogens': 'many of the same carcinogens',
}

def transform(x):
    if isinstance(x, str):
        for old, new in replacements.items():
            x = x.replace(old, new)
        return x
    if isinstance(x, list):
        return [transform(v) for v in x]
    if isinstance(x, dict):
        return {k: transform(v) for k, v in x.items()}
    return x

d = transform(d)
rv = 'Residual volume is the volume remaining after maximal expiration; 1,200 mL is an illustrative adult value, not a universal constant. It is not permanently isolated air. Surfactant and transpulmonary pressure help stabilize alveoli. Simple spirometry cannot directly measure RV or capacities containing RV (FRC and TLC).'
bohr = 'The Bohr effect is the reduction in hemoglobin oxygen affinity caused by increased CO2 and/or decreased pH. Increased temperature and increased RBC 2,3-BPG also shift the oxygen dissociation curve right, through separate mechanisms. BPG adaptation is not an immediate response to a brief sprint.'
lines = []
for line in d['notes_markdown'].splitlines():
    if 'air permanently trapped' in line:
        line = line.split('= air permanently')[0] + '= volume remaining after maximal expiration. ' + rv
    elif 'of Residual Volume (RV)' in line and 'preventing total' in line:
        line = '- **Correction:** ' + rv
    elif 'The Bohr Effect (Smart' in line:
        line = '3. **Oxygen unloading:** ' + bohr
    elif 'rapidly causing fatal hypoxia' in line:
        line = '**Model edge case:** If TV = VD, the simplified equation predicts VA = 0. This is an idealized calculation, not a clinical prediction of time to injury or death.'
    elif '| **Pharynx (Throat)**' in line:
        line = '| **Pharynx** | Conducting | Nasopharynx, oropharynx, laryngopharynx | Nasopharynx conducts air; oropharynx and laryngopharynx are shared air/food passages |'
    lines.append(line)
d['notes_markdown'] = '\n'.join(lines)
d['notes_markdown'] += '\n\n### Assumptions and interpretation\n- Adult volumes and gas-transport percentages are illustrative and vary with conditions. For effective alveolar ventilation use physiological dead space; anatomical dead space approximates it in a healthy example.\n- Boyle\'s law describes a fixed quantity of gas at constant temperature; breathing is an open system where muscle-driven pressure gradients move air.\n- The Fick-law examples hold diffusion coefficient and pressure gradient constant. A combined area/thickness change is hypothetical and does not determine clinical severity.\n- The CO capacity calculation assumes all remaining available binding sites are oxygen-saturated; it is not a measurement of actual oxygen content.\n- Tobacco carcinogens occur in particulate and gas phases; tar is a mixture, not the sole cancer-causing chemical. Nicotine primarily sustains addiction.\n'
qs = {q['id']: q for q in d['mcqs']}
q = qs['L013-Q009']
q['stem'] = 'Which statement correctly defines residual volume and its measurement?'
q['option_'+q['correct_option'].lower()] = 'Air remaining after maximal expiration; it cannot be measured directly by simple spirometry'
q['explanation'] = rv
q = qs['L013-Q019']
q['stem'] = 'Which statement correctly distinguishes tobacco-smoke carcinogens from its principal addictive constituent?'
q['option_'+q['correct_option'].lower()] = 'Multiple carcinogens in particulate and gas phases contribute to cancer; nicotine is the principal addictive constituent'
q['explanation'] = 'Tobacco smoke is a complex mixture. Carcinogens can damage DNA and disrupt growth control. Tar contains carcinogens but is not the sole source; nicotine principally sustains addiction.'
q = qs['L013-Q013']
q['stem'] = 'During exercise, increased CO2, lower pH and higher temperature affect hemoglobin oxygen affinity. What is their combined effect?'
q['explanation'] += ' Terminology: ' + bohr
q = qs['L013-Q025']
q['stem'] = 'In a hypothetical diffusion model, surface area falls to 60% of normal and membrane thickness doubles. With diffusion coefficient and pressure gradient unchanged, what is the new diffusion rate?'
q['explanation'] += ' This is a proportional diffusion model, not a measure of overall lung function or disease severity.'
e = d['exercises'][3]
e['prompt'] = '(a) Distinguish the Bohr effect from the effects of temperature and RBC 2,3-BPG on oxygen affinity. Explain the benefit of a right shift in active tissues. (b) Distinguish carbaminohemoglobin from carboxyhemoglobin by gas and binding site.'
e['solution_markdown'] = '(a) ' + bohr + ' A right shift promotes oxygen unloading at a given PO2. (b) CO2 binds globin amino groups in carbaminohemoglobin; CO binds heme iron in carboxyhemoglobin, reducing oxygen capacity and impairing unloading from remaining sites.'
e['rubric'][0]['criterion'] = 'Distinguishes CO2/pH Bohr effect from temperature and BPG effects and explains enhanced unloading'
d['flashcards'][7] = {'q': 'How does the Bohr effect differ from other causes of a right shift?', 'a': bohr}
d['flashcards'][-1]['a'] = rv + ' Emphysema can increase RV through loss of recoil and premature airway closure.'
d['cheat_sheet_markdown'] += '\n\n**Volume measurement:** ' + rv + '\n\n**Terminology:** ' + bohr + '\n\n**Smoking:** Carcinogens occur in both particulate and gas phases; nicotine chiefly sustains addiction.\n'
d['roman_urdu_support_markdown'] += '\n\n**Wazahat:** RV maximal saans bahar nikalne ke baad bachne wala volume hai; simple spirometry se seedha measure nahin hota. Bohr effect CO2 aur pH ka asar hai; temperature aur 2,3-BPG alag mechanisms se right shift karte hain. Smoke ke gas aur particulate dono hisson mein carcinogens ho sakte hain.\n'
d['practice_markdown'] = '\n\n'.join('## ' + e['id'] + '\n' + e['prompt'] + '\n\n### Solution\n' + e['solution_markdown'] + '\n\n### Marking\n' + '\n'.join('- ' + r['criterion'] + ' (' + str(r['marks']) + ' marks)' for r in e['rubric']) for e in d['exercises'])
remaining = [
    'Official source verification attempted on 2026-11-26: both web tools failed connection; direct WHO request returned HTTP 403. No new verification dates asserted.',
    'Exact official Unit 13 PDF locator and current curriculum applicability require verification; O54-O56 checked against existing manifest only.',
    'Qualified academic/clinical review remains required, including pneumothorax, chemoreceptor thresholds, tissue PO2, COPD mechanisms, and all answer distractors.',
    'Review remaining condensed tables and Roman Urdu for consistency before publication; corrections do not establish full academic sufficiency.'
]
d['unresolved_items'] += remaining
d['quality_checks']['independent_review_completed'] = False
d['publication_status'] = 'review_required'
checks = [(600*14-150*14,6300),(500+3100+1200,4800),(4800+1200,6000),(500*15,7500),((500-150)*15,5250),((500-150)*12,4200),((250-150)*24,2400),((1000-150)*6,5100),(.6/2,.3),(.5/1.25,.4),(15*1.34,20.1),(15*1.34*.9,18.09)]
assert all(abs(a-b)<1e-9 for a,b in checks)
m = read('manifest.reconciled-draft.json')
for o in m['outcomes']:
    if o['id'] in d['outcome_ids']:
        o['assessment_ids'] = [a['id'] for a in d['mcqs']+d['exercises'] if o['id'] in a['outcome_ids']]
ids = sorted(set(m['continuation']['completed_lesson_ids']) | {'L013'})
m['continuation'].update(completed_lesson_ids=ids, next_lesson_id='L014', course_finished=False)
lessons = [read('L001.revision2.submitted.json')] + [read(f'L{i:03}.editorial-draft.json') for i in range(2,13)] + [d]
covered = set().union(*(set(l['outcome_ids']) for l in lessons))
m['coverage_audit'].update(outcomes_with_teaching_and_assessment=len(covered), missing_outcome_ids=[o['id'] for o in m['outcomes'] if o['id'] not in covered], independently_reviewed=False)
result = validate(m, lessons)
assert result['structurally_valid'], result
write('L013.editorial-draft.json', d)
write('manifest.reconciled-draft.json', m)
write('pack-validation.json', result)
write('L013.intake-review.json', {'status':'editorial_draft_not_published','reviewed_on':'2026-11-26','repairs':['Residual volume definition and spirometry limits','Bohr effect versus temperature/BPG','Carcinogens beyond tar and metaplasia versus malignancy','Quiet expiration and pharynx scope','Model assumptions and synchronized exercises','Assessment reverse mappings'], 'numerical_checks_passed':len(checks),'remaining':remaining,'live_database_changed':False})
print(json.dumps(result, indent=2))
