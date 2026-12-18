"""Build a reproducible review bundle; never import or publish student content."""
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from pypdf import PdfReader
from validate_study_pack import validate

ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'docs/content-intake/2026-11-25'
OUT=SRC/'review-bundle'
def read(p): return json.loads(p.read_text(encoding='utf-8'))
def write(p,obj): p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

def main():
 OUT.mkdir(exist_ok=True)
 m=read(SRC/'manifest.reconciled-draft.json')
 lessons=[read(SRC/'L001.revision2.submitted.json')]+[read(SRC/f'L{i:03}.editorial-draft.json') for i in range(2,17)]
 pages=[p.extract_text() for p in PdfReader(SRC/'official-syllabus.pdf').pages]
 replacements={
  '**70S** in mitochondria/chloroplasts':'**70S** in chloroplasts; mitochondrial ribosome sizes vary (human: **55S**)',
  'mitochondria and chloroplasts** contain bacterial-type **70S** ribosomes':'chloroplasts** contain **70S** ribosomes; mitochondrial ribosomes have bacterial ancestry but variable sedimentation sizes (human: **55S**)',
  '**circular mtDNA** + **70S ribosomes**':'**mtDNA** + **mitochondrial ribosomes (55S in humans)**',
  '**mitochondria aur chloroplasts** ke andar bacterial type ke **70S ribosomes**':'**chloroplasts** mein **70S ribosomes**, jabke mitochondria mein mukhtalif sizes ke ribosomes (insan mein **55S**) ',
  'magar observed RF kabhi **$50\\%$ se upar nahi ja sakti**':'expected RF standard model mein 50% tak hoti hai; finite sample ki observed RF chance se 50% se zyada ho sakti hai',
  '(never emptied)':'(remaining after maximal expiration; not directly measured by simple spirometry)',
  'The Bohr right shift (driven by higher PCO2, lower pH, higher temperature, and 2,3-BPG)':'The combined right shift (Bohr effect from CO2/pH; separate temperature and 2,3-BPG effects)',
 }
 changes=[]
 def fix(x,path):
  if isinstance(x,str):
   old=x
   # Repair accidental JSON escape controls inside LaTeX, not normal indentation.
   x=x.replace('\text{','\\text{').replace('\frac{','\\frac{')
   for a,b in replacements.items():x=x.replace(a,b)
   # Quote flowchart labels so parentheses, plus signs and inner arrows parse as text.
   def diagram(match):
    code=match.group(1)
    if code.lstrip().startswith(('flowchart','graph')):
     code=re.sub(r'\[([^\[\]\n]+)\]',lambda n:'["'+n[1].replace('"','&quot;')+'"]' if not n[1].startswith('"') else n[0],code)
    return '```mermaid\n'+code+'```'
   x=re.sub(r'```mermaid\s*\n(.*?)```',diagram,x,flags=re.S)
   if x!=old:changes.append(path)
   return x
  if isinstance(x,list):return [fix(v,f'{path}/{i}') for i,v in enumerate(x)]
  if isinstance(x,dict):return {k:fix(v,f'{path}/{k}') for k,v in x.items()}
  return x
 lessons=[fix(l,l['lesson_id']) for l in lessons]
 l3=lessons[2]
 l3['exercises'].append({'id':'L003-E006','outcome_ids':['O5'],
  'prompt':'A growing seedling needs energy, new cell membranes, enzymes and inherited instructions. For each need, name an appropriate class of biological molecule and explain its role. Explain why one class cannot replace every other class.',
  'solution_markdown':'Carbohydrates provide respiratory substrates and structural materials such as cellulose. Lipids provide membrane components and energy stores. Proteins include enzymes that catalyze metabolic reactions and structural proteins. Nucleic acids store and express hereditary information. Water provides a medium for reactions and participates in transport and hydrolysis. Their structures and chemical properties suit different functions, so supplying energy alone cannot replace membranes, catalysts or genetic information.',
  'rubric':[{'criterion':'Links carbohydrates, lipids, proteins and nucleic acids to the four stated needs with correct reasoning','marks':4},{'criterion':'Explains functional specialization rather than treating all molecules as interchangeable fuels','marks':2}]})
 # Give the plant-cell identification example no unsupported mitochondrial 70S assumption.
 l4=lessons[3]
 for k in ['notes_markdown','cheat_sheet_markdown','roman_urdu_support_markdown']:
  l4[k]=l4[k].replace('70S (mitochondrial/leucoplast)','70S (plastid)').replace('both 80S (cytoplasmic) and 70S (mitochondrial/leucoplast)','80S cytoplasmic and 70S plastid')
 # Record exact source pages for every mapped outcome from the downloaded original.
 for o in m['outcomes']:
  code=o['official_code'];hits=[i+1 for i,p in enumerate(pages[:8]) if re.search(r'(?<!\d)'+re.escape(code)+r'(?!\d)',p)]
  if len(hits)!=1:raise ValueError(f'Ambiguous official outcome {code}: {hits}')
  o['locator']=f"PDF page {hits[0]} (printed page {hits[0]-2}), Biology outcome {code}"
  o['assessment_ids']=[a['id'] for l in lessons for a in l['mcqs']+l['exercises'] if o['id'] in a['outcome_ids']]
 for l in lessons:
  locs=[o['locator'] for o in m['outcomes'] if o['id'] in l['outcome_ids']]
  for s in l['sources']:
   if s['id']=='S3':s.update(locator='; '.join(locs),checked_on='2026-11-27')
  l['practice_markdown']='\n\n'.join('## '+e['id']+'\n'+e['prompt']+'\n\n### Solution\n'+e['solution_markdown']+'\n\n### Marking\n'+'\n'.join('- '+r['criterion']+' ('+str(r['marks'])+' marks)' for r in e['rubric']) for e in l['exercises'])
  l['quality_checks']['independent_review_completed']=False
  l['publication_status']='review_required'
  write(OUT/(l['lesson_id']+'.json'),l)
 for s in m['sources']:
  if s['id']=='S1':s.update(checked_on='2026-11-27',locator='Page 1: 2025 syllabus applicable to MDCAT-2026; visually verified')
  if s['id']=='S3':s.update(checked_on='2026-11-27',locator='PDF pages 5-8 (printed 3-6): Biology; PDF page 4 (printed 2): exam structure')
 m['unresolved_requirements']=[x for x in m['unresolved_requirements'] if not any(s in x for s in ['Unit 2','Unit 5','difficulty split'])]
 m['mock_blueprint']['remaining_requirements']=[x for x in m['mock_blueprint']['remaining_requirements'] if 'Easy and Moderate' not in x]
 for rule in m['mock_blueprint']['rules']:
  if 'Difficulty mix' in rule['rule']:rule.update(rule='Difficulty: Easy 15%, Moderate 70%, Difficult 15%',source_id='S3')
 m['continuation'].update(next_action='Independent academic/clinical and language review; review bundle supersedes intake drafts',course_finished=False)
 m['coverage_audit']['coverage_basis']='All 69 outcome codes located in official PDF; teaching depth and assessment difficulty need academic review.'
 write(OUT/'manifest.json',m)
 result=validate(m,lessons);assert result['structurally_valid'],result
 write(OUT/'validation.json',result)
 audit=[]
 for o in m['outcomes']:
  questions=[q for l in lessons for q in l['mcqs'] if o['id'] in q['outcome_ids']]
  ex=[e for l in lessons for e in l['exercises'] if o['id'] in e['outcome_ids']]
  audit.append({'outcome_id':o['id'],'description':o['description'],'locator':o['locator'],'mcqs':len(questions),'exercises':len(ex),'difficulty':dict(Counter(q['difficulty'] for q in questions))})
 assert all(o['mcqs'] and o['exercises'] for o in audit)
 write(OUT/'coverage.json',{'mapping_complete':True,'academic_sufficiency_verified':False,'outcomes':audit,'difficulty':dict(Counter(q['difficulty'] for l in lessons for q in l['mcqs']))})
 write(OUT/'bundle.json',{'manifest':m,'lessons':lessons})
 write(OUT/'editorial-changes.json',{'changed_fields':changes,'added_exercise':'L003-E006','independent_review':False,'source_evidence':[{'file':n,'sha256':hashlib.sha256((SRC/n).read_bytes()).hexdigest()} for n in ['official-syllabus.pdf','official-2026-notice.pdf']]})
 print(json.dumps(result))
if __name__=='__main__':main()
