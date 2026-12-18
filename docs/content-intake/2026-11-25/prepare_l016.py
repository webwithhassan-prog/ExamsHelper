"""Prepare L016 and record completion of draft intake, not academic approval."""
import json
import sys
from pathlib import Path
P=Path(__file__).resolve().parent
sys.path.insert(0,str(P.parents[2]/'backend'))
from validate_study_pack import validate
def read(n):return json.loads((P/n).read_text(encoding='utf-8'))
def write(n,d):(P/n).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
d=read('L016.submitted.json')
cloning='In this EcoRI sticky-end example, compatible ends on vector and insert can anneal before ligation. Using the same enzyme is one method, not a universal requirement: compatible ends may come from other enzymes, and blunt-end or restriction-independent assembly is possible. Selection for a plasmid does not prove the desired insert, orientation or sequence.'
probe='Probe binding depends on complementarity and assay stringency (including temperature and salt). Mismatched binding can occur; controls and validated thresholds are required. A detected sequence does not by itself prove active disease, and a negative result does not exclude disease in every sampling or timing situation.'
mab='Conventional monoclonal antibodies share a clonal antigen-binding sequence and intended epitope specificity. Cross-reactivity and molecular variants can still occur; monoclonality does not guarantee perfect specificity or identical glycosylation. Hybridomas must be screened and single-cell cloned after selection.'
insulin='Recombinant human insulin supplies a scalable human-sequence product and avoids dependence on animal pancreas extraction. It does not eliminate allergic reactions or manufacturing limits.'
host='Conventional E. coli lacks mammalian glycosylation machinery. Mammalian hosts are often chosen for complex human glycoproteins; yeast glycosylation is not automatically human-like. Bacteria can form disulfide bonds in suitable compartments or engineered processes, so disulfide formation alone is not a categorical bacterial limitation.'
adc='Antibody-drug conjugates combine target binding with a cytotoxic payload. They can also damage healthy tissue and cause serious adverse effects. Humanization can reduce immunogenicity but does not eliminate anti-drug antibodies or allergic reactions.'
intron='E. coli cannot splice typical human introns. An intron-containing insulin construct may yield absent, truncated, altered or nonfunctional product; an abnormally long protein is not inevitable. Use a suitable intron-free coding sequence derived from mature mRNA or synthesized DNA, with compatible expression and processing elements.'
repl={
 'Nearly all modern vaccines, molecular diagnostics, and recombinant biopharmaceuticals rely on five foundational molecular tools':'Common recombinant workflows use the following tools; not every vaccine or diagnostic requires all of them',
 'specific short **palindromic** dsDNA sequences':'specific DNA sequences; many commonly used Type II enzymes recognize short **palindromic** sequences',
 '100% genetically and structurally identical antibodies':'antibodies sharing a clonal binding sequence',
 '100% identical antibodies':'antibodies sharing a clonal binding sequence',
 '100% identical immunoglobulins':'immunoglobulins sharing a clonal binding sequence',
 'eliminating allergic reactions triggered by animal sequence differences and removing slaughterhouse supply limits':'avoiding animal sequence differences and dependence on slaughterhouse supply; allergic reactions remain possible',
 'Exact human sequence eliminates allergic reactions and supply limits of older bovine/porcine pancreatic insulin':'Human sequence and scalable production reduce dependence on animal extraction; allergy remains possible',
 'eliminated allergies/supply limits of animal pancreatic insulin':'reduced dependence on animal insulin; it did not eliminate allergy',
 'avoids animal insulin allergies':'avoids animal sequence differences; allergy remains possible',
 'while sparing healthy tissue':'with possible toxicity to healthy tissue',
 'preventing rapid clearance and hypersensitivity reactions':'reducing, but not eliminating, immune clearance and hypersensitivity risk',
 'prevents the patient\'s immune system from rejecting':'reduces the risk of an immune response against',
 'embryonic human chorionic gonadotropin':'trophoblast-derived human chorionic gonadotropin',
 'with high sensitivity and no cross-reaction with structurally similar LH/FSH':'using validated assay specificity; false results and interference remain possible',
 'binds stably **ONLY** if its exact complementary sequence is present':'binds preferentially to complementary targets under appropriate assay conditions',
 'base-pairs stably ONLY with its exact complementary target sequence':'preferentially hybridizes to complementary target under controlled stringency',
 'Circular DNA with $k$ cuts yields exactly $k$ fragments':'Circular DNA with $k \\ge 1$ complete cuts at distinct sites yields $k$ fragments',
 'unlimited, pure, **exact human amino-acid sequence** therapeutics':'scalable, quality-controlled products; some match human sequences while others are engineered variants',
 '(**HGPRT}':'(**HGPRT}',
}
def edit(x):
 if isinstance(x,str):
  for a,b in repl.items():x=x.replace(a,b)
  return x.replace('$\text{HGPRT}', '$\\text{HGPRT}')
 if isinstance(x,list):return [edit(v) for v in x]
 if isinstance(x,dict):return {k:edit(v) for k,v in x.items()}
 return x
d=edit(d)
lines=[]
for line in d['notes_markdown'].splitlines():
 if '| **Viral-Vector Vaccine**' in line:
  line='| **Viral-vector vaccine** | Engineered vector delivers an antigen gene; replication properties depend on design | Some COVID-19 adenovirus vectors are replication-deficient; ERVEBO is a replication-competent recombinant VSV vaccine | Immunity and safety must be described for the specific platform (ED1) |'
 elif '| **Recombinant Toxoid / Conjugate Vaccines**' in line:
  line='| **Conjugate vaccines** | Bacterial capsular polysaccharide chemically linked to a carrier protein; this is distinct from genetic detoxification of a toxin | Hib, pneumococcal and meningococcal conjugates | Supports T-dependent responses and memory to polysaccharide antigens |'
 elif 'Biotechnological vaccines** bypass whole pathogens' in line:
  line='Vaccines include live, inactivated, subunit, conjugate, nucleic-acid and viral-vector platforms. Recombinant methods can support several of these; biotechnology does not imply every vaccine contains only a surface antigen or a nonreplicating vector.'
 elif 'By contrast, **monoclonal antibodies' in line:
  line='Polyclonal antibodies come from multiple responding clones. '+mab
 elif 'bacterial ribosomes translate the unspliced introns' in line:line='1. **Genomic DNA versus intron-free expression:** '+intron
 elif '| **Therapeutic Monoclonal Antibodies & ADCs**' in line:
  line='| **Therapeutic monoclonal antibodies and ADCs** | Recombinant antibody engineering | Selected cancers and inflammatory diseases, depending on product | '+adc+' |'
 elif 'complex human **glycoproteins**' in line and 'Why it is wrong' in line:line='   - **Why it is wrong:** '+host
 elif '**Gene therapy** treats the root genetic cause' in line:
  line='**Gene therapy** can add, regulate or edit genetic information to treat disease; applications extend beyond correcting monogenic disorders. Somatic approaches target non-reproductive cells and are not intended to create inherited changes.'
 lines.append(line)
d['notes_markdown']='\n'.join(lines)
d['notes_markdown']+='\n\n### Precision notes for study and assessment\n- '+cloning+'\n- '+probe+'\n- '+mab+'\n- '+host+'\n- HAT selection is not antigen-specific. HGPRT supports purine salvage and thymidine kinase supports thymidine salvage; surviving hybridomas still need screening and cloning.\n- FISH can examine interphase nuclei as well as metaphase chromosomes. ELISA formats differ: antigen capture and detection of patient antibodies are not the same assay design.\n- PCR doubling is idealized; actual efficiency varies and plateau timing is assay-dependent. RT-PCR means reverse-transcription PCR; qPCR means real-time quantitative PCR, and RT-qPCR combines them.\n- Fragment count is not always gel-band count: equal-size fragments can co-migrate. Circular cut-count rules require at least one complete cut at a distinct site; uncut DNA remains one molecule.\n- EPO deficiency contributes to CKD anemia but is not its only cause. Therapeutic eligibility, including EPO and thrombolysis, requires clinical assessment; tPA can cause major bleeding.\n'
qs={q['id']:q for q in d['mcqs']}
q=qs['L016-Q002'];q['stem']='In a conventional EcoRI sticky-end cloning example, why cut both the insert and vector with EcoRI?';q['explanation']='D is correct. '+cloning
q=qs['L016-Q006'];q['stem']='In a replication-deficient adenovirus vaccine design, what is the purpose of deleting essential replication genes?';q['option_a']='To allow antigen-gene delivery while preventing productive vector replication in ordinary recipient cells';q['explanation']='A is correct for this platform. Viral vectors are not all replication-deficient, and inability to replicate does not imply absence of adverse effects.'
q=qs['L016-Q009'];q['explanation']='A is correct: a labeled nucleic-acid probe detects complementary target by hybridization. '+probe
q=qs['L016-Q013'];q['option_a']='Conventional monoclonal antibodies derive from a single clone with a shared intended binding specificity, whereas polyclonal antibodies come from multiple clones';q['explanation']='A is correct. '+mab
q=qs['L016-Q016'];q['stem']='Which principle underlies a typical urine hCG lateral-flow pregnancy test?';q['option_d']='Capture and labeled detection antibodies recognize hCG epitopes and generate a visible test signal';q['explanation']='D is correct: validated antibodies detect hCG, with designs that minimize related-hormone interference. Assay timing, detection limits and interference can still cause false results; this is not an infallible confirmation of pregnancy.'
q=qs['L016-Q018'];q['option_b']='It provides scalable human-sequence insulin without depending on extraction from animal pancreases';q['explanation']='B is correct. '+insulin;q['source_ids'].append('ED2')
q=qs['L016-Q019'];q['option_a']='E. coli cannot splice typical human introns, so the construct may fail to produce correctly processed functional insulin';q['explanation']='A is correct. '+intron
q=qs['L016-Q021'];q['option_c']='Mammalian cells provide glycosylation and processing machinery needed for many complex human glycoproteins that conventional E. coli lacks';q['explanation']='C is correct. '+host
q=qs['L016-Q022'];q['stem']='Reduced kidney production of which hormone contributes to CKD anemia, and can be addressed with a recombinant form in selected patients?';q['explanation']='B is correct: EPO stimulates erythropoiesis. CKD anemia can also involve iron deficiency, inflammation and other causes; treatment is individualized.'
q=qs['L016-Q025'];q['explanation']='B describes the rationale: murine sequences can provoke anti-drug immunity. '+adc
q=qs['L016-Q007'];q['explanation']+=' Antibiotic selection alone does not establish that a colony contains the intended insert.'
d['exercises'][0]['prompt']=d['exercises'][0]['prompt'].replace('why both donor DNA and plasmid vector are cut with the same restriction endonuclease','how compatible sticky ends work in a conventional EcoRI example')
d['exercises'][0]['solution_markdown']+=' '+cloning
d['exercises'][0]['rubric'][1]['criterion']='Explains why these vaccine platforms cannot produce the target replicating virus and why vaccine mRNA does not integrate; does not imply absence of adverse effects'
d['exercises'][2]['solution_markdown']+=' '+probe+' '+mab
d['exercises'][3]['solution_markdown']='(i) '+insulin+' (ii) Recombinant factors reduce reliance on pooled donor plasma and its historical pathogen exposure. (iii) Recombinant hGH avoids the cadaver-pituitary source of historical CJD transmission. These advantages do not mean every recombinant preparation has zero risk. '+host
d['exercises'][4]['solution_markdown']+=' '+adc
d['flashcards'][0]={'q':'Why use compatible ends in conventional restriction-ligation cloning?','a':cloning}
d['flashcards'][1]['a']=intron
d['flashcards'][2]['a']='For complete cuts at distinct sites: circular DNA with k >= 1 cuts gives k fragments; linear DNA with k internal cuts gives k+1. Uncut circular DNA remains one molecule. Equal-size fragments may share a gel band.'
d['flashcards'][5]['a']=probe
d['flashcards'][7]['a']=mab
d['flashcards'][10]['a']=insulin+' Recombinant hGH and clotting factors avoid reliance on historical cadaver-pituitary and pooled-plasma sources; manufacturing and clinical risks still require control.'
d['flashcards'][11]['a']=host
d['flashcards'][13]['a']=adc
d['cheat_sheet_markdown']+='\n\n**Qualifications:** '+cloning+' '+mab+' '+insulin+' '+adc+'\n'
d['roman_urdu_support_markdown']=d['roman_urdu_support_markdown'].replace('100% aik jaisi antibodies','aik clone se aane wali antibodies').replace('khatrat ko khatam kar diya hai','source-related khatrat ko kam kiya hai; allergy aur doosre adverse effects phir bhi mumkin hain')
d['roman_urdu_support_markdown']+='\n\n**Wazahat:** HAT mein bachne ke baad hybridomas ko screen aur single-cell clone karna hota hai. Monoclonal antibody cross-react bhi kar sakti hai. Same restriction enzyme istemal karna aik tareeqa hai, har cloning method ki lazmi shart nahin.\n'
refs=[('ED1','https://www.cdc.gov/ebola/hcp/vaccines/index.html','CDC Ebola Vaccine Product Information','Indexed description: ERVEBO replication-competent recombinant VSV'),('ED2','https://www.accessdata.fda.gov/drugsatfda_docs/label/2022/018780s180lbl.pdf','FDA Humulin R U-500 label (2022)','Indexed hypersensitivity warning; historical label, not current prescribing verification'),('ED3','https://openstax.org/books/biology-2e/pages/17-1-biotechnology','OpenStax Biology 2e 17.1','Directly read molecular cloning, vector selection and expression sections'),('ED4','https://medlineplus.gov/genetics/understanding/therapy/genetherapy/','MedlinePlus What is gene therapy?','Directly read gene addition and editing mechanisms'),('ED5','https://www.cancer.gov/about-cancer/treatment/types/immunotherapy/monoclonal-antibodies','NCI Monoclonal Antibodies','Indexed adverse-effect and allergy information')]
for id,url,title,locator in refs:d['sources'].append(dict(id=id,url=url,title=title,locator=locator,role='teaching_reference',checked_on='2026-11-27'))
remaining=['Official PMDC PDF retrieval timed out; O67-O69 checked against existing manifest, exact Unit 16 page and 2026 applicability not reverified.','ED3/ED4 sections directly read; ED1/ED2/ED5 indexed excerpts checked. Broad submitted T1-T3 source claims not fully verified.','Qualified academic/clinical review still required for vaccine formulations, HAT pathway details, therapeutic indications and product-specific safety; general platform descriptions are not prescribing guidance.','Review remaining diagrams, condensed tables, distractors and Roman Urdu for consistency. Complete mapped coverage is not evidence of adequate teaching depth or publication readiness.']
d['unresolved_items']+=remaining;d['quality_checks']['independent_review_completed']=False;d['publication_status']='review_required'
d['practice_markdown']='\n\n'.join('## '+e['id']+'\n'+e['prompt']+'\n\n### Solution\n'+e['solution_markdown']+'\n\n### Marking\n'+'\n'.join('- '+r['criterion']+' ('+str(r['marks'])+' marks)' for r in e['rubric']) for e in d['exercises'])
checks=[(5*2**10,5120),(5*2**20,5242880),(4*2**10,4096),(10*2**12,40960),(2.2+3.8,6),(4-1.5,2.5),(6-4,2),(1.5+2.5+2,6),(8-2.5-3.7,1.8),(3+1,4)]
assert all(abs(a-b)<1e-9 for a,b in checks)
m=read('manifest.reconciled-draft.json')
for o in m['outcomes']:
 if o['id'] in d['outcome_ids']:o['assessment_ids']=[a['id'] for a in d['mcqs']+d['exercises'] if o['id'] in a['outcome_ids']]
lessons=[read('L001.revision2.submitted.json')]+[read(f'L{i:03}.editorial-draft.json') for i in range(2,16)]+[d]
covered=set().union(*(set(l['outcome_ids']) for l in lessons))
m['coverage_audit'].update(outcomes_with_teaching_and_assessment=len(covered),missing_outcome_ids=[o['id'] for o in m['outcomes'] if o['id'] not in covered],independently_reviewed=False)
m['continuation'].update(completed_lesson_ids=[l['lesson_id'] for l in lessons],next_lesson_id=None,course_finished=False,draft_intake_complete=True,next_action='Cross-lesson academic review, source reconciliation and publication-readiness checks')
result=validate(m,lessons);assert result['structurally_valid'],result
write('L016.editorial-draft.json',d);write('manifest.reconciled-draft.json',m);write('pack-validation.json',result)
write('L016.intake-review.json',dict(status='editorial_draft_not_published',reviewed_on='2026-11-27',repairs=['Vaccine platform scope','Antibody specificity and diagnostic limitations','Insulin allergy and therapeutic risk claims','Compatible cloning ends and intron expression outcomes','HAT screening, host processing and digest-model boundaries','Synchronized assessments and outcome mappings'],numerical_checks_passed=len(checks),remaining=remaining,live_database_changed=False))
audit=[]
for o in m['outcomes']:
 lid=o['lesson_ids'][0];lesson=next(l for l in lessons if l['lesson_id']==lid)
 audit.append({'outcome_id':o['id'],'lesson_id':lid,'mcqs':sum(o['id'] in q['outcome_ids'] for q in lesson['mcqs']),'exercises':sum(o['id'] in q['outcome_ids'] for q in lesson['exercises'])})
assert all(o['mcqs'] or o['exercises'] for o in audit)
write('full-pack-outcome-audit.json',{'reviewed_on':'2026-11-27','mapping_only':True,'academic_sufficiency_verified':False,'outcomes_missing_mcqs':[o['outcome_id'] for o in audit if not o['mcqs']],'outcomes_missing_exercises':[o['outcome_id'] for o in audit if not o['exercises']],'outcomes':audit})
print(json.dumps(result,indent=2))
