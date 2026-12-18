"""Original UHS BSN revision and supervised-practice preparation.

These are partial revision packs, not a full nursing textbook, institutional
procedure manual, clinical certification, or authentic past-paper collection.
The UHS source maps placement; supplementary sources support selected concepts.
No source has endorsed or clinically reviewed this app's original examples.
"""
from app.services.curriculum_registry import UHS_URL
from app.seeds.nursing_revision import PACKS as INTRO_PACKS

CHECKED = "2026-11-15"
CDC_PRECAUTIONS = "https://www.cdc.gov/infection-control/hcp/basics/standard-precautions.html"
WHO_MEDICATION = "https://www.who.int/initiatives/medication-without-harm"
WHO_POSTNATAL = "https://www.who.int/publications/i/item/9789240045989"
WHO_IMCI = "https://www.who.int/publications/i/item/9789241516365"
WHO_PALLIATIVE = "https://www.who.int/health-topics/palliative-care"
SUPERVISION = ("Practice on a simulator or approved teaching case with an instructor. "
               "Patient procedures require authorization, local protocols and direct supervision "
               "appropriate to the learner. A written answer or quiz cannot establish clinical competence.")
PACKS = {}
SOURCE_MAP = {}


def L(title, objective, explanation, example, exercise, solution, stem, options, key, rationale):
    """The established ten-field reviewed-content seed format."""
    return (title, objective, explanation, example, exercise, solution, stem, options, key, rationale)


def add(key, lessons, references=(), clinical=False):
    original = INTRO_PACKS.get(key, (UHS_URL, []))[1]
    PACKS[key] = (UHS_URL, [*original, *lessons])
    SOURCE_MAP[key] = {"checked_at": CHECKED, "curriculum_source": UHS_URL,
                       "supplementary_sources": list(references), "coverage": "partial",
                       "assessment": "supervised practical assessment required" if clinical else "revision practice",
                       "outcomes": [lesson[1] for lesson in PACKS[key][1]],
                       "scope": "Original educational examples; source-linked, not authority-endorsed or faculty-certified."}


add("anatomy", [
    L("Tissues, organs and protective membranes", "Relate four tissue classes to organ structure.",
      "Epithelial tissue covers surfaces and lines spaces; connective tissue supports, binds and transports; muscle produces force; nervous tissue receives and transmits signals. Organs combine these tissues. A hollow organ is not simply a bag: its lining, supporting layers, muscle and nerves contribute different functions. A serous membrane has parietal and visceral layers around a potential space; a mucous membrane lines a tract communicating with the exterior. Structure gives clues to function but does not by itself diagnose disease.",
      "A bowel-wall diagram shows an inner epithelium, connective support, smooth muscle and nerve plexuses. Absorption depends on the lining, while propulsion depends on coordinated muscle and neural activity.",
      "Classify blood, the intestinal lining and skeletal muscle by tissue class. Why can injury to one layer affect an entire organ?",
      "Blood is connective tissue; the lining is epithelial; skeletal muscle is muscle tissue. Layers depend on one another for perfusion, protection and coordinated function, so local damage can disrupt organ performance.",
      "Which tissue class includes blood?", ["Epithelial", "Connective", "Muscle", "Nervous"], "B",
      "Blood has cells suspended in an extracellular matrix, plasma, and is classified as connective tissue."),
    L("Tracing circulation and respiratory anatomy", "Trace blood through the heart and distinguish airway from gas-exchange structures.",
      "Systemic veins return blood to the right atrium, then right ventricle and pulmonary arteries. After pulmonary gas exchange, pulmonary veins return blood to the left atrium, left ventricle and aorta. Artery and vein describe direction relative to the heart, not oxygen content. The trachea branches into bronchi and smaller airways; alveoli provide thin surfaces adjacent to capillaries. The diaphragm separates thorax from abdomen and changes thoracic volume during breathing.",
      "A learner labels pulmonary veins 'low oxygen because all veins are low oxygen'. Tracing their origin in the lungs and destination in the left atrium exposes the error.",
      "Trace a red cell from the right ventricle to the aorta, naming chambers and major vessels.",
      "Right ventricle -> pulmonary artery -> pulmonary capillaries -> pulmonary veins -> left atrium -> left ventricle -> aorta. Gas exchange occurs in pulmonary capillaries beside alveoli.",
      "What defines an artery?", ["It always carries oxygen-rich blood", "It always has a valve", "It carries blood away from the heart", "It carries air to alveoli"], "C",
      "Direction defines an artery. Pulmonary arteries illustrate why oxygen content is not the definition.")])

add("physiology", [
    L("Membrane transport and fluid compartments", "Distinguish diffusion, osmosis and energy-dependent transport.",
      "Diffusion is net movement down a concentration gradient. Osmosis concerns water moving across a selectively permeable membrane in response to differences in effective solute concentration. Active transport uses energy directly or indirectly to move substances against an electrochemical gradient. Intracellular and extracellular fluids differ in composition; a serum concentration describes a sample, not the whole-body quantity of that substance. Tonicity predicts sustained effects on cell volume and is not identical to simply counting every dissolved particle.",
      "In a diagram, a membrane lets water cross but retains a solute on one side. Water movement changes compartment volumes until opposing forces balance; the trapped solute need not cross for water to move.",
      "Why is a sodium-potassium pump different from oxygen diffusion across a membrane?",
      "The pump uses ATP to maintain ion gradients; oxygen can diffuse down its gradient. Both support cell function but their energy requirements and directions differ.",
      "Which process specifically describes water movement across a selectively permeable membrane?", ["Osmosis", "Transcription", "Filtration only", "Protein synthesis"], "A",
      "Osmosis describes water movement associated with effective solute differences; transcription and protein synthesis concern genetic information."),
    L("Perfusion, ventilation and kidney regulation", "Connect cardiac output, gas exchange and renal regulation without equating them.",
      "Cardiac output equals heart rate multiplied by stroke volume. Ventilation moves air; pulmonary diffusion exchanges gases; perfusion delivers blood. An oxygen-saturation reading estimates hemoglobin saturation, not cardiac output or total oxygen delivery. Kidneys filter plasma and selectively reabsorb and secrete substances, contributing to fluid, electrolyte and acid-base regulation. Urine output is useful contextual information but cannot alone identify the cause of kidney dysfunction.",
      "For a fictional physiology calculation, heart rate is 70 beats/min and stroke volume 70 mL/beat. Output is 4900 mL/min, or 4.9 L/min. This calculation illustrates a relationship and is not a clinical target for every person.",
      "Calculate output at 80 beats/min and 60 mL/beat. Explain why normal oxygen saturation does not prove adequate tissue perfusion.",
      "Output is 4800 mL/min = 4.8 L/min. Saturation describes the fraction of hemoglobin carrying oxygen; blood flow and hemoglobin quantity also affect delivery.",
      "Which pair has matching units for cardiac-output calculation?", ["Heart rate + temperature", "Respiratory rate / age", "Oxygen saturation x height", "Beats/min x mL/beat"], "D",
      "Beats cancel, leaving mL/min, a volume-flow rate.")])

add("biochemistry", [
    L("Enzymes and metabolic pathways", "Explain enzyme specificity, activation energy and pathway regulation.",
      "An enzyme accelerates a reaction by lowering its activation-energy barrier; it does not change the reaction's overall equilibrium or supply unlimited energy. Substrate binding depends on molecular structure. Temperature, pH, inhibitors and cofactor availability can alter activity. Metabolic pathways connect reactions so that products become substrates for later steps. Regulation prevents uncontrolled consumption of resources. A measured enzyme level in blood may indicate tissue injury in context, but its name alone does not identify the injured organ or diagnosis.",
      "An imaginary pathway converts A to B to C. If the B-to-C enzyme is inhibited, B may accumulate while C production falls. Increasing A does not necessarily bypass that block.",
      "Explain why an enzyme cannot make a pathway work indefinitely without substrate, and predict the effect of blocking its first step.",
      "Catalysts do not create substrate. Blocking the first step reduces downstream input unless another route supplies intermediates; the exact concentrations depend on other reactions and feedback.",
      "What does an enzyme normally lower?", ["The number of atoms required", "The activation energy", "The conservation of energy", "The need for substrate"], "B",
      "Catalysis lowers the activation barrier while conserving matter and energy."),
    L("Fuel metabolism and acid-base foundations", "Connect carbohydrate, lipid and protein metabolism to energy and buffering.",
      "Cells transfer energy through ATP. Glucose can enter glycolysis; oxygen availability and mitochondrial function influence subsequent energy production. Fatty acids and amino-acid carbon skeletons can enter connected metabolic pathways. Amino-acid metabolism also requires handling nitrogen waste. Buffers resist, but do not prevent, changes in pH. The bicarbonate system interacts with respiratory carbon-dioxide removal and renal acid-base handling. A pH result must be interpreted with accompanying measurements and the patient's condition.",
      "Two samples have the same pH but different carbon dioxide and bicarbonate values. The same final pH can reflect different opposing processes, so pH alone cannot tell the entire acid-base story.",
      "Why is 'normal pH means no acid-base disturbance' an incomplete conclusion?",
      "Compensation or mixed disturbances can produce a pH near the reference range while carbon dioxide or bicarbonate remains abnormal. Clinical interpretation requires the full data and context.",
      "Which statement about a buffer is correct?", ["It makes pH impossible to change", "It destroys all acids", "It resists pH change within a capacity", "It replaces lung and kidney function"], "C",
      "Buffers have finite capacity and operate alongside physiological regulation.")])

add("microbiology", [
    L("Microbes, colonization and infection", "Distinguish organism type, colonization, infection and specimen contamination.",
      "Bacteria are cells; viruses require host-cell machinery to reproduce; fungi and parasites have different structures and life cycles. Colonization means organisms are present without the tissue invasion or injury expected in infection. Contamination can occur during collection or processing. A positive culture therefore needs interpretation alongside the specimen site, collection quality and clinical picture. Antibacterial drugs do not treat every viral illness. Appropriate specimens and communication support the team's antimicrobial decisions.",
      "A sample collected in an unlabelled container cannot safely be linked to a patient. Even a technically excellent laboratory result from that sample cannot resolve the identity failure.",
      "List three questions needed before treating a positive culture as evidence of infection.",
      "Was it the correct patient and specimen site? Was collection/transport appropriate? Do symptoms and other findings support infection rather than colonization or contamination? Prescribing decisions require the responsible clinician.",
      "What does a positive culture establish by itself?", ["An organism grew in the tested sample", "Every patient needs antibiotics", "The organism caused all symptoms", "The collection was uncontaminated"], "A",
      "Growth is a laboratory finding. Causation and treatment require additional evidence."),
    L("Interrupting transmission in care", "Choose infection-prevention measures from exposure risk.",
      "Transmission can involve a source, exit route, susceptible person and entry route. Standard precautions apply during all patient care; additional precautions depend on suspected or confirmed transmission risks and local policy. Hand hygiene, risk-appropriate protective equipment, safe sharps handling and equipment reprocessing address different opportunities for spread. Gloves can become contaminated and do not replace hand hygiene. Cleaning removes material; disinfection and sterilization have different intended levels of microbial control.",
      "A shared blood-pressure cuff moves between beds without approved cleaning. Changing gloves alone does not address the contaminated equipment pathway.",
      "Identify two separate breaks in transmission for that example, and explain why a negative infection history does not remove standard precautions.",
      "Reprocess the cuff according to approved instructions and perform hand hygiene at required moments. Infection may be unrecognized, so standard precautions apply regardless of known status.",
      "When are standard precautions used?", ["Only after a positive culture", "Only in an isolation room", "Only during surgery", "For all patient care"], "D",
      "CDC standard precautions apply to all care, with protective measures chosen for the exposure risk.")], [CDC_PRECAUTIONS])

add("nursing-fundamentals-1", [
    L("Human needs and prioritizing safety", "Prioritize an immediate safety concern while preserving dignity.",
      "Fundamental care considers physical comfort, nutrition, elimination, rest, safety, relationships and independence. Needs interact: pain may impair sleep and movement, while fear may prevent a person asking for help. A useful priority asks what harm could occur soon, what the patient values and what the learner is authorized to do. An urgent change needs timely escalation rather than completion of a routine checklist first. Explain care, obtain appropriate consent and adapt privacy to the person's preferences.",
      "During a routine bed-space check, a patient reports new difficulty breathing. The student immediately alerts the supervising nurse and follows the emergency escalation process; tidying the bedside can wait.",
      "Explain why a fixed order of routine tasks is inadequate when patient condition changes.",
      "A task list does not account for changing risk. Reassessment can make an urgent physiological concern the priority while communication and dignity remain necessary.",
      "Which change requires reprioritization of a routine task list?", ["A preferred blanket color", "New difficulty breathing", "A request for a newspaper later", "An empty visitor chair"], "B",
      "A new breathing problem may indicate immediate harm and requires prompt assessment by the responsible team.")])

add("nursing-fundamentals-2", [
    L("Mobility, skin integrity and individualized care", "Connect immobility risks to an individualized nursing plan.",
      "Immobility can affect skin, circulation, muscle strength, elimination and confidence. Pressure injury involves pressure and often shear; moisture, poor nutrition and reduced sensation may add risk. Assessment should include skin condition, ability to reposition, pain, devices and patient preferences. Prevention needs an individualized plan, appropriate equipment and reassessment rather than a universal schedule copied into every chart. Manual handling must follow training and local equipment guidance.",
      "A patient cannot comfortably turn because of pain and has a device pressing against the skin. Recording 'turn regularly' misses the pain barrier and device-related pressure. A supervised plan addresses both and documents the response.",
      "Write a measurable outcome and two assessment points for this case without prescribing an unsupported repositioning frequency.",
      "Outcome: skin at the identified site remains intact during the assessed period and the patient participates in the agreed repositioning plan. Reassess skin/device contact and pain or movement tolerance with the supervising nurse.",
      "Which plan is most individualized?", ["Copy yesterday's schedule for everyone", "Ignore device contact", "Assess skin, mobility and barriers then agree and reassess a plan", "Record prevention complete without examination"], "C",
      "Risk, tolerance and equipment differ; assessment and reassessment connect the plan to this patient.")])

add("pathophysiology-1", [
    L("Cell injury, inflammation and repair", "Explain reversible injury, cell death and inflammatory responses.",
      "Cells need energy, oxygen, nutrients and controlled internal conditions. Stress can trigger adaptation; sufficiently severe or prolonged injury may become irreversible. Inflammation recruits vascular and cellular responses to injury, including noninfectious injury. Redness, warmth, swelling and pain may reflect inflammatory mechanisms but do not identify a pathogen by themselves. Repair may restore tissue or replace it with scar, depending on the tissue and damage. Excessive or poorly regulated responses can also harm the host.",
      "A sterile surgical incision can be inflamed during healing. Calling every red incision an infection confuses a host response with one possible cause; worsening or concerning findings still require clinical assessment.",
      "Explain why inflammation and infection are related but not interchangeable.",
      "Infection involves microorganisms causing harm; inflammation is a response to injury and may result from infection, trauma, ischemia or other causes. Distinguishing causes needs assessment.",
      "Which can produce inflammation without infection?", ["Sterile tissue injury", "Only bacterial invasion", "Only a positive culture", "Only antibiotic exposure"], "A",
      "Inflammatory pathways can respond to tissue injury even when no infectious organism is involved."),
    L("Edema and disrupted fluid movement", "Explain major mechanisms that can produce edema.",
      "Fluid movement between circulation and tissues depends on hydrostatic and oncotic forces, barrier permeability and lymphatic return. Increased venous pressure, reduced plasma oncotic pressure, inflammatory permeability or impaired lymph drainage can all contribute to edema. Visible swelling does not necessarily mean effective circulating volume is adequate. Mechanisms can coexist, and examination or a single laboratory result may not establish the cause. Nursing observations describe location, symmetry, onset, associated symptoms and changes over time.",
      "Two teaching cases both have swollen ankles. One has prolonged dependent positioning; another has systemic illness and low circulating protein. The appearance alone does not justify assigning the same mechanism or intervention.",
      "List four mechanisms of edema and two useful observations to report.",
      "Mechanisms: higher hydrostatic pressure, lower plasma oncotic pressure, higher permeability and lymphatic obstruction. Useful observations include onset, distribution, symmetry, pain, skin change and associated breathing symptoms.",
      "Which conclusion is justified by swelling alone?", ["The cause must be heart failure", "All patients need identical fluids", "An antibiotic is always required", "More assessment is needed to identify the mechanism"], "D",
      "Edema is a sign shared by different mechanisms, so it cannot determine treatment by itself.")])

add("pathophysiology-2", [
    L("Obstruction, restriction and impaired gas exchange", "Differentiate airflow limitation from reduced lung expansion and diffusion impairment.",
      "Airflow depends on pressure gradients and airway resistance. Narrowed airways can increase resistance, while restriction limits expansion and lung volumes. Gas exchange also depends on alveolar-capillary diffusion and matching ventilation with perfusion. These mechanisms can coexist. A person may expend more effort to breathe without moving enough air; appearance and respiratory measurements must be interpreted together. Sudden or worsening respiratory difficulty requires immediate escalation under the local care pathway.",
      "A fictional comparison contrasts narrowed bronchi with stiff lungs. Both may cause breathlessness, but one primarily obstructs airflow while the other limits expansion; the symptom alone does not establish the mechanism.",
      "Why can a patient be breathless even if an airway is open?",
      "Expansion, diffusion, perfusion, oxygen-carrying capacity and other factors can be impaired despite an open large airway. Assessment must consider the whole respiratory and circulatory system.",
      "Which mechanism most directly increases resistance to airflow?", ["A larger unobstructed airway", "Narrowing of an airway", "Improved diaphragm movement", "Unchanged airway diameter"], "B",
      "Narrowing raises resistance; limited expansion is a different, though sometimes concurrent, mechanism."),
    L("Diabetes, vascular injury and chronic kidney disease", "Connect chronic metabolic and vascular changes to multisystem assessment.",
      "Diabetes involves impaired insulin secretion, action or both, producing abnormal glucose regulation. Long-term metabolic and vascular changes can affect kidneys, eyes, nerves and the cardiovascular system. Kidney disease may alter fluid, electrolyte, acid-base and medicine handling. Symptoms can be subtle, so follow-up and laboratory trends matter. Neuropathy can reduce protective sensation; absence of pain does not guarantee absence of injury. Disease labels do not replace individualized assessment or licensed prescribing.",
      "A patient with reduced foot sensation reports no pain despite visible skin damage. The student recognizes that pain is an unreliable screening signal in this context and reports the observed injury for assessment.",
      "Explain the link between reduced sensation and unnoticed injury, and identify two other systems relevant to ongoing assessment.",
      "Loss of protective sensation can prevent detection of pressure or trauma. Kidney and eye health, cardiovascular risk and circulation are other relevant areas; assessment follows the clinical plan.",
      "Why is 'no foot pain' insufficient reassurance in neuropathy?", ["All neuropathy causes constant pain", "It proves circulation is normal", "Protective sensation may be reduced", "It rules out skin injury"], "C",
      "A sensory deficit can hide injury; direct assessment and appropriate escalation remain necessary.")],
    ["https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/foot-problems"])

add("adult-health-1", [
    L("Perioperative continuity and recovery assessment", "Identify nursing information needed before and after a procedure.",
      "Perioperative care connects preparation, handover, recovery and follow-up. Identity, procedure, consent status, allergies, baseline observations and prescribed preparation must be verified through the institution's process. Recovery assessment considers airway, breathing, circulation, consciousness, pain, nausea, wound and drainage findings. A signed form does not resolve an unanswered consent question. Compare observations with baseline and report changes; a student should not independently clear a patient for surgery or discharge.",
      "A patient states that the planned side of surgery differs from the consent document. The student pauses preparation and informs the supervisor so the discrepancy can be resolved through the surgical safety process before proceeding.",
      "Name four facts that should travel in a recovery handover and explain why baseline information matters.",
      "Include procedure, allergies, relevant baseline status, current observations, prescribed care and unresolved concerns. Baseline information helps distinguish a new change from a pre-existing finding.",
      "What is the appropriate response to a procedure-site discrepancy?", ["Ignore the patient's account", "Correct it from memory", "Pause and escalate for verification", "Wait until the procedure ends"], "C",
      "A mismatch requires resolution by the responsible team before proceeding; memory and assumptions are unsafe."),
    L("Gastrointestinal losses and intake-output reasoning", "Interpret a fluid-balance record as one part of assessment.",
      "Vomiting, diarrhea, reduced intake and drains can affect fluid and electrolyte balance. An intake-output chart is only as reliable as its collection: specify times, units, sources and unmeasured losses. A calculated positive balance does not prove hydration is adequate because insensible losses, third spacing and recording errors may matter. Assess trends with weight, observations, perfusion and the patient's condition. Fluid replacement, restrictions and electrolyte correction require an authorized individualized plan.",
      "A fictional day records 1500 mL intake and 1100 mL measured output. Recorded balance is +400 mL; an unmeasured episode of vomiting means the chart cannot describe all losses.",
      "Calculate recorded balance for 1800 mL intake and 2100 mL output. State one limitation.",
      "1800 - 2100 = -300 mL recorded balance. Unmeasured losses or chart omissions can change the interpretation; the value does not independently prescribe a fluid volume.",
      "What does a recorded +400 mL balance establish?", ["Measured intake exceeded measured output by 400 mL", "The patient cannot be dehydrated", "No assessment is needed", "The kidneys are normal"], "A",
      "It is an arithmetic summary of recorded quantities, not a complete assessment of volume status.")])

add("adult-health-2", [
    L("Neurological change and time-sensitive reporting", "Recognize a new neurological change and communicate its timing.",
      "Neurological assessment considers consciousness, orientation, speech, movement, sensation and pupils within the learner's training. Compare with baseline and record when a person was last known at their usual state, not merely when staff discovered a change. Sudden weakness, speech change or altered consciousness needs urgent escalation. Possible causes include vascular, metabolic, infectious and medicine-related problems; the learner reports findings without prematurely fixing on a diagnosis.",
      "A patient spoke normally at 09:00; at 09:20 staff notice new slurred speech. The handover distinguishes last known usual state at 09:00 from discovery at 09:20 and activates the local urgent assessment pathway.",
      "Write a factual one-sentence report using those times and one action.",
      "'Speech was usual at 09:00; new slurring observed at 09:20; urgent assessment requested from the responsible team.' Include other observed findings only if actually assessed.",
      "Which timing detail is particularly useful in a sudden neurological change?", ["Time the ward opened", "Last known usual neurological state", "Date of the last staff meeting", "Only the time documentation was signed"], "B",
      "The last known usual state helps the urgent team reconstruct onset and choose its evaluation pathway."),
    L("Endocrine and musculoskeletal self-management support", "Adapt chronic-care education to sensation, mobility and daily circumstances.",
      "Chronic illness education links an agreed plan to daily tasks: medicine use, monitoring, activity, nutrition, skin observation and follow-up. Physical limitations, vision, literacy, finances and support influence what is feasible. A cast or mobility aid may create new skin or circulation concerns; new pain, numbness, color change or swelling needs prompt assessment according to the care plan. Teaching should be specific to the person's authorized treatment and checked through explanation or supervised demonstration.",
      "A person with poor vision cannot read a monitoring log. Repeating the same leaflet does not solve the access problem. The team explores an accessible format and the person's preferred support while preserving independence.",
      "Propose one measurable education outcome and one barrier assessment for this patient.",
      "Outcome: using the agreed accessible format, the patient explains when and how to record the prescribed observations. Assess vision, ability to use the device, support preferences and affordability before choosing the method.",
      "Which action best checks whether an education plan is usable?", ["Count the leaflet pages", "Assume agreement means understanding", "Use the same method for every patient", "Ask the patient to explain or demonstrate the agreed task"], "D",
      "Demonstration or teach-back reveals practical barriers and understanding.")])

add("health-assessment-1", [
    L("A structured history with patient priorities", "Separate subjective history, observed findings and interpretation.",
      "Begin with the person's concern and preferred communication method. Explore onset, location, character, associated symptoms, aggravating or relieving factors, impact and prior episodes as relevant. Ask about medicines, allergies, health history and social context without making assumptions. Subjective data are reported experiences; objective data are observations or measurements. Both matter. A structured history supports, rather than replaces, listening, privacy and urgent escalation when a serious concern emerges.",
      "'I have felt dizzy since breakfast' is a patient report. 'Patient held the bedrail while standing' is an observation. 'This is caused by dehydration' is an interpretation needing evidence.",
      "Classify those three statements and write an open follow-up question.",
      "Subjective report, objective observation and causal interpretation respectively. Ask, 'Can you describe what you mean by dizzy and when it happens?' Do not insert a diagnosis into the question.",
      "Which is subjective information?", ["A documented thermometer reading", "A counted respiratory rate", "The patient's description of nausea", "An observed skin lesion"], "C",
      "Nausea is an experienced symptom reported by the patient; measurements and directly observed findings are objective data."),
    L("Measurement quality and vital-sign trends", "Identify sources of measurement error before interpreting a trend.",
      "Reliable measurement requires appropriate equipment, technique, position, timing and units. Cuff size, movement, recent activity and device issues can affect readings. Record context and compare values over time, but do not delay urgent help while repeatedly checking an obviously unwell person. A reference interval is contextual and may vary by age or setting. Unexpected values deserve both patient assessment and equipment/technique review, not automatic deletion as an error.",
      "Two blood-pressure readings differ after a cuff change. The learner documents the equipment and circumstances, informs the supervisor and repeats assessment as directed rather than averaging away a potentially important change.",
      "Name three checks for an unexpected reading and explain why looking at the patient remains essential.",
      "Check patient identity/context, device suitability and measurement technique/units. The patient's symptoms and overall state determine urgency; a plausible device error does not prove the patient is well.",
      "Which response is safest when an unexpected reading accompanies obvious deterioration?", ["Escalate promptly while checking assessment quality", "Delete the reading", "Wait for a scheduled review", "Trust only the old baseline"], "A",
      "Urgent clinical response and measurement verification can proceed together; repeated measurements must not delay help.")])

add("health-assessment-2", [
    L("Focused cardiovascular and respiratory assessment", "Organize a focused assessment around symptoms, signs and change from baseline.",
      "A focused assessment responds to a specific concern while keeping the whole person in view. For breathlessness, consider reported onset, triggers and associated symptoms alongside respiratory effort, speech, observations and circulation. Inspection, palpation, percussion and auscultation are different techniques whose selection and interpretation need training. A single sound or monitor reading is not a complete diagnosis. Report findings accurately and identify what remains unassessed.",
      "A report says 'lungs fine' based only on oxygen saturation. A better report describes the saturation value and conditions, breathing effort, symptoms and which examination elements were or were not performed.",
      "Explain why an oxygen-saturation value cannot replace a respiratory examination.",
      "It measures one aspect of oxygenation and may be affected by measurement conditions. It does not directly describe ventilation, work of breathing, airway sounds or the underlying cause.",
      "Which documentation is most defensible?", ["All systems normal without assessment", "Measured findings plus technique and limitations", "A diagnosis guessed from one sound", "A copied examination from yesterday"], "B",
      "Specific findings and limitations allow the next clinician to judge the evidence."),
    L("Neurological and musculoskeletal function in context", "Assess functional change without substituting age-based assumptions.",
      "Functional assessment asks what a person can do, what has changed and what support is needed. Movement, strength, sensation, balance, pain and cognition can interact. Compare sides when appropriate and baseline when known. Distinguish difficulty caused by pain, weakness, understanding or an inaccessible environment. Protect privacy and use approved mobility assistance. New neurological deficits or sudden loss of function require timely clinical review rather than being attributed automatically to age.",
      "An older adult who usually walks independently now cannot stand safely. The change is documented and escalated, even though reduced mobility is common in some older populations.",
      "Write two questions that establish baseline function and one observation that should be recorded without interpretation.",
      "Ask how the person usually transfers and when the change began. Record a specific observed action, such as needing assistance to rise, rather than 'frail because old'.",
      "Which comparison is most useful for a new functional concern?", ["With a stereotype of the age group", "With the fastest walker on the ward", "With the patient's known baseline", "With an unrelated student's performance"], "C",
      "A person's own baseline helps identify meaningful change and avoids stereotyping.")])

add("pharmacology-1", [
    L("Pharmacokinetics and pharmacodynamics", "Distinguish medicine movement through the body from its effects.",
      "Pharmacokinetics describes absorption, distribution, metabolism and elimination. Pharmacodynamics describes drug effects and interactions with biological targets. Route and formulation can change absorption; organ function and interactions can change exposure. Half-life describes the time for a concentration to halve under the applicable kinetic model, not a guaranteed duration of benefit. A desired effect and an adverse effect can occur together. Use current approved medicine information and the prescribed plan; these concepts do not authorize dose changes.",
      "In a simplified first-order model with no further input, a concentration falls from 80 to 40 units after one half-life and to 20 after two. This is a teaching model, not a dosing schedule for a patient.",
      "What fraction remains after three half-lives in that model, and why can the model be insufficient for actual prescribing?",
      "One eighth, or 12.5%, remains. Real dosing depends on repeated input, drug characteristics, formulation, organ function, interactions and clinical response.",
      "Which process belongs to pharmacokinetics?", ["A patient's consent preference", "Receptor activation alone", "A ward staffing ratio", "Renal elimination of a medicine"], "D",
      "Elimination is part of the body's handling of a drug; receptor-mediated effects are pharmacodynamics."),
    L("Medicine verification and reconciliation", "Identify discrepancies that need resolution before medicine administration.",
      "Safe medicine use links a valid order, verified patient identity, allergy information, correct product and formulation, administration records and monitoring. Reconciliation compares what the person actually takes with the current plan, including nonprescription and traditional products. Transitions of care create opportunities for omissions, duplications and misunderstood changes. An unclear order, mismatch or new concern must be clarified with authorized staff. A remembered brand name or package color is not adequate verification.",
      "A discharge list contains a new name while the patient still has an old pack that may contain the same active ingredient. The learner flags possible duplication for the pharmacist or prescriber and asks the patient to bring the actual packs/list for review.",
      "List four details needed for reconciliation and explain why 'takes a white tablet' is insufficient.",
      "Record the product/active ingredient, strength and formulation, actual schedule, purpose if known, last use and allergies or problems. Color cannot reliably identify a medicine or distinguish formulations.",
      "What is the appropriate response to an unclear medicine order?", ["Guess from the previous patient", "Clarify through the authorized team before proceeding", "Choose the most familiar product", "Let package color decide"], "B",
      "Resolving ambiguity prevents an avoidable error; familiarity is not verification.")], [WHO_MEDICATION])

add("pharmacology-2", [
    L("Medicine classes and monitoring hypotheses", "Link a drug's mechanism to expected effects and monitoring needs.",
      "A medicine class describes shared actions, but individual agents differ. Diuretics alter renal salt and water handling; anticoagulants affect clot formation; bronchodilators act on airway narrowing. A monitoring plan looks for benefit and relevant harm, considering the specific product and patient. Do not infer that all drugs within a class have identical interactions, dose intervals or routes. Symptoms after administration may be adverse effects, progression of illness or another cause and require assessment.",
      "A patient taking an anticoagulant reports new bleeding. The observation is promptly escalated and documented with relevant timing and medicine information; the student does not independently invent a dose adjustment.",
      "Why should monitoring include both the intended outcome and possible adverse effects?",
      "Benefit does not exclude harm. A plan must assess whether the clinical aim is met while detecting problems that could require authorized review or a change in treatment.",
      "Which statement is correct about medicines in the same class?", ["They always have identical doses", "They never interact", "They share features but require product-specific verification", "They need no monitoring"], "C",
      "Class knowledge guides reasoning, while product and patient details determine safe application."),
    L("Polypharmacy, interactions and adverse-event reporting", "Recognize a medication-review trigger and communicate useful evidence.",
      "Polypharmacy can be appropriate but increases the complexity of checking duplication, interactions, adherence and monitoring. Include over-the-counter, herbal and traditional products in review. An adverse event occurring after a medicine does not automatically prove causation, but a suspected reaction should be reported through the local clinical and pharmacovigilance process. Record product, timing, observed response, other medicines and actions taken without concealing uncertainty. Decisions to stop or change therapy require the responsible clinical team.",
      "After a new medicine is added, a patient becomes unusually drowsy. The student reports the change, timing and full medication list for assessment, rather than labelling the patient unmotivated or assuming one drug is definitely responsible.",
      "Write three facts and one uncertainty that belong in this report.",
      "Facts: observed alertness change, timing relative to administration and recorded medicine list. Uncertainty: whether the medicine, an interaction or the illness caused the change. Include escalation and response.",
      "Which is a sound pharmacovigilance statement?", ["Report a suspected reaction with evidence and uncertainty", "Report only if causation is already proven", "Exclude nonprescription products", "Hide reactions that resolve"], "A",
      "Useful reports capture suspected harm and relevant facts; proof of causation is not required before clinical reporting.")], [WHO_MEDICATION])

add("developmental-psychology", [
    L("Developmental domains and individual variation", "Distinguish physical, cognitive, language and social-emotional development.",
      "Development occurs across interacting domains. Chronological age provides context but does not fully predict language, reasoning, independence or emotional regulation. Milestones guide observation rather than functioning as a diagnosis from one checklist item. Consider opportunities, culture, disability, health and the pattern over time. Developmental theories offer frameworks, not fixed judgments about every person. Concerns or loss of previously acquired skills need appropriate professional assessment.",
      "A child understands a familiar routine but cannot explain it in the clinic's language. Assuming poor cognition from this alone ignores language exposure and the unfamiliar setting.",
      "Identify two alternative explanations for limited spoken responses and one next assessment step.",
      "Language mismatch and anxiety are possibilities; hearing or communication differences may also matter. Ask caregivers about communication in familiar settings and arrange appropriate assessment or language support.",
      "What is the best use of developmental milestones?", ["To diagnose from one isolated observation", "To guide contextual observation and referral", "To rank a child's worth", "To replace history"], "B",
      "Milestones support surveillance; interpretation depends on patterns, context and qualified assessment."),
    L("Coping, attachment and lifespan communication", "Adapt communication to development and coping without stereotyping.",
      "Illness can disrupt routines, autonomy and relationships at any age. Young children may rely on familiar caregivers and concrete explanations; adolescents may value privacy and involvement; adults differ in responsibilities and support. Attachment and coping frameworks help generate questions about support and stress, but they do not determine an individual's behavior. Explain what will happen honestly, check understanding and offer developmentally appropriate choices within the care plan.",
      "A preschool child fears an unfamiliar examination. The student uses simple concrete language, a demonstration on a toy and caregiver support approved by the team, avoiding a promise that nothing can ever hurt.",
      "How could the approach differ for an adolescent who asks to speak privately?",
      "Offer age-appropriate private discussion according to safeguarding and confidentiality rules, explain the limits of privacy and involve the adolescent in decisions rather than speaking only to caregivers.",
      "Which statement supports coping?", ["Everyone your age reacts the same", "Nothing will ever be uncomfortable", "Tell me what concerns you and what usually helps", "You are too young to be involved"], "C",
      "An open, individualized question identifies concerns and existing coping resources.")])

add("pediatric-1", [
    L("Growth charts and child-centered assessment", "Interpret repeated growth measurements as a pattern rather than a diagnosis.",
      "Children require age-appropriate assessment, communication and reference standards. Weight, length or height and other measurements must be accurate and plotted on the appropriate chart. A centile describes position within a reference distribution; it is not a grade of health. Repeated measurements and trajectory provide more information than one point. Feeding, illness, development and family circumstances help interpretation. An unexpected change needs verification and professional assessment.",
      "Two recorded weights suggest a sudden fall, but one was entered in pounds and the other in kilograms. Checking units prevents a false conclusion while the child's actual condition is still assessed.",
      "Name three checks before interpreting a growth-chart change.",
      "Verify identity/date and age, measurement technique and units, and chart choice/previous measurements. Assess feeding and health context rather than treating a single centile as a diagnosis.",
      "What does a growth centile describe?", ["A position in a reference distribution", "A guaranteed future height", "A diagnosis of malnutrition", "A school-performance score"], "A",
      "Centiles compare a measurement with a reference population and require clinical context."),
    L("Young-infant observation and family teaching", "Recognize when a young infant needs urgent clinical assessment.",
      "Young infants can become unwell with signs that differ from those of older children. Poor feeding, reduced activity, breathing difficulty or temperature concerns should be taken seriously and assessed through the age-specific local pathway. WHO young-infant materials are intended for trained health workers and do not replace clinical judgment. Family education should describe observable changes, where to seek help and how to access that service. Avoid reassuring a caregiver solely because the infant cannot verbalize pain.",
      "A caregiver reports an infant feeds much less and is unusually difficult to wake. The learner alerts the responsible clinical team promptly and communicates the infant's age, onset and observed state.",
      "Draft two teach-back prompts to check an agreed safety-net plan.",
      "'What changes would make you seek help straight away?' and 'Where would you go, and how would you get there?' Use the clinician's age-specific instructions and address transport barriers.",
      "Which report needs prompt assessment in a young infant?", ["A preferred blanket color", "A family's choice of a nickname", "An unchanged routine", "Markedly reduced feeding with unusual reduced responsiveness"], "D",
      "Reduced feeding with abnormal responsiveness can indicate serious illness and warrants urgent professional assessment.")], [WHO_IMCI])

add("pediatric-2", [
    L("Childhood chronic illness and shared routines", "Plan age-appropriate support across home, school and clinic.",
      "A child with chronic illness needs continuity across settings, developmentally appropriate participation and caregiver support. Plans should specify authorized care, monitoring, warning signs, communication contacts and accommodations. Children gradually gain skills, but responsibility must match ability and agreed supervision. Illness can affect schooling, play, growth and family workload. Do not equate missed appointments with indifference before asking about cost, travel, language and access.",
      "A school-age child understands a monitoring task but cannot reliably perform it without help. The team assigns an agreed adult support role and reviews progress rather than transferring full responsibility after one explanation.",
      "Identify three stakeholders and one measurable learning outcome for continuity planning.",
      "Child, caregiver and appropriate school/clinical personnel, with consent and privacy safeguards. Outcome: child and caregiver explain their respective roles and the agreed route for help.",
      "When should a child take more responsibility for care?", ["At the same birthday for every child", "When ability, readiness and agreed supervision support it", "Immediately after one quiz", "Whenever adults are busy"], "B",
      "Responsibility develops through assessed skills and supported participation, not age alone."),
    L("Pediatric respiratory and hydration concerns", "Describe observations that support urgent pediatric assessment.",
      "Assess children using age-appropriate observations and equipment. Respiratory effort, activity, feeding, intake, urine pattern and caregiver reports may reveal change. Fluid losses can affect children rapidly; a single sign does not quantify dehydration accurately in every child. Report the full pattern and use the approved pediatric pathway. Adult thresholds and drug/fluid doses cannot simply be copied to children. Treatment calculations and administration require prescribed plans and independent checks according to policy.",
      "A child with repeated loose stools has reduced drinking and fewer wet nappies. The learner reports duration, intake, output and activity changes for assessment rather than selecting a fluid volume from an adult chart.",
      "Why are caregiver observations valuable, and what should be documented about them?",
      "Caregivers often know the child's usual behavior and output. Record the report as reported information, its timing and any directly observed findings; distinguish estimates from measured quantities.",
      "Which approach is appropriate for a pediatric fluid concern?", ["Apply every adult threshold unchanged", "Use one sign to assign an exact deficit", "Use age-specific assessment and the authorized pediatric plan", "Ignore caregiver observations"], "C",
      "Children require age-appropriate assessment; complete findings and authorized plans guide management.")], [WHO_IMCI])
