"""Original introductory revision; clinical competencies require supervised assessment."""
from app.services.curriculum_registry import UHS_URL

NURSING_ROLE = (
    "Professional nursing roles and accountability", "Distinguish care, communication, education and advocacy roles.",
    "Professional nursing combines knowledge, practical competence, ethical conduct and accountability. A nurse assesses needs, contributes to care planning, implements authorized care, evaluates responses and communicates changes to the team. The educator role helps patients understand and participate in care; the advocate role supports informed choices and makes unmet needs visible. Working within competence includes asking for supervision and escalating concerns. A title or completed online quiz does not establish clinical competence.",
    "A patient cannot explain the discharge instructions. Rather than recording 'education completed' after handing over a leaflet, the nurse invites the patient to explain the plan in their own words, identifies misunderstandings, adapts the explanation and informs the responsible team when the plan remains unclear.",
    "Identify two nursing roles in that example and explain how their success could be evaluated.",
    "Educator: assess whether the patient can explain the plan. Advocate/communicator: report unresolved needs to the team and confirm follow-up. Evaluation considers understanding, not merely whether a leaflet was delivered.",
    "Which observation best demonstrates that patient education has been understood?",
    ["A leaflet was printed", "The patient can explain the agreed plan in their own words", "The nurse spoke quickly", "The education box was ticked"], "B",
    "An explanation in the patient's own words provides evidence of understanding; delivering or documenting information alone does not.")

COMMUNICATION = (
    "Therapeutic communication and factual documentation", "Distinguish observations from interpretations in a patient interaction.",
    "Communication includes spoken language, listening, nonverbal cues and written records. Open questions invite the patient's perspective; clarification checks meaning. Use language the patient understands and an appropriate interpreter when needed. Avoid dismissive reassurance, judgmental labels and promises outside your control. Documentation should be timely, factual and attributable. Separate what a patient says from what you observe and from your interpretation. Follow the institution's approved correction and confidentiality procedures.",
    "'Patient is difficult' is a judgment. 'Patient stated, I am worried about the procedure, and asked to speak with the clinician; responsible clinician informed at 10:15' records the expressed concern and action without inventing a diagnosis.",
    "Rewrite 'patient is uncooperative' as a factual observation without inventing missing details.",
    "Document the specific observed action or exact reported concern, its time and the response. If those facts are unknown, seek clarification rather than adding imagined behavior.",
    "Which response best invites a patient's concerns?", ["There is nothing to worry about", "You must stop asking questions", "Tell me what worries you most", "Everyone feels exactly the same"], "C",
    "An open invitation supports exploration. The other responses dismiss concerns or make unsupported generalizations.")

NURSING_PROCESS = (
    "Assessment, planning and evaluation", "Explain the stages of the nursing process using a non-procedural case.",
    "The nursing process connects assessment, nursing diagnosis, planning, implementation and evaluation. Assessment gathers subjective reports and objective observations. A nursing diagnosis describes a nursing-relevant response or need and should not be confused with independently establishing a medical diagnosis. Planning identifies measurable outcomes and appropriate interventions. Evaluation compares the result with the planned outcome and may lead to reassessment. The process is iterative, not a form completed once and forgotten.",
    "For a patient reporting difficulty understanding discharge information, assess language preference and current understanding. Plan an explanation in accessible language and a teach-back check. Implement the education with appropriate support. Evaluate what the patient can explain and revise the approach if the objective is unmet.",
    "Why is 'education provided' an activity statement rather than a measurable patient outcome?",
    "It records what staff did, not what the patient learned. An outcome might state that the patient explains the agreed follow-up arrangements accurately after education.",
    "Which stage compares the observed result with the planned outcome?", ["Evaluation", "Registration", "Prescription", "Billing"], "A",
    "Evaluation checks whether the goal was achieved and informs the next cycle of assessment and planning.")

ANATOMY = (
    "Anatomical position, planes and directional terms", "Describe relative locations using standard anatomical terminology.",
    "Anatomical descriptions use a standard reference position: standing upright, facing forward, arms at the sides and palms forward. Medial means nearer the midline and lateral means farther from it. Proximal and distal describe positions nearer to or farther from a limb's attachment. Superficial and deep describe relative depth. A sagittal plane divides left and right portions, a frontal plane divides anterior and posterior portions, and a transverse plane divides superior and inferior portions. Directional terms describe relationships, not isolated properties.",
    "The elbow is proximal to the wrist but distal to the shoulder. The sternum is anterior to the heart. In anatomical position the thumb is lateral to the little finger. Reversing the hand's current pose does not redefine the standard reference position.",
    "Describe the relationship of the knee to the ankle, and identify the plane producing superior and inferior sections.",
    "The knee is proximal to the ankle. A transverse plane produces superior and inferior portions.",
    "Which term describes a structure closer to the body's midline?", ["Distal", "Superficial", "Posterior", "Medial"], "D",
    "Medial refers to the midline. Distal concerns attachment distance; superficial concerns depth; posterior means toward the back.")

PHYSIOLOGY = (
    "Homeostasis and feedback", "Identify the components of a negative-feedback system.",
    "Homeostasis maintains regulated variables within functional ranges despite changing conditions. A receptor detects a change, a control system integrates information, and an effector produces a response. Negative feedback opposes the initiating deviation; it does not mean the response is harmful or that the variable becomes zero. Positive feedback amplifies a change and requires a stopping mechanism. A regulated range varies with context; a single measurement should be interpreted with the clinical situation and approved reference standards.",
    "When body temperature rises, thermoregulatory responses can increase heat loss. The response opposes the rise rather than increasing it further. A thermostat is a simplified analogy: the measured variable, comparison and response can be identified separately.",
    "In a room-temperature thermostat example, identify the measured variable and explain why turning heating off above the set point is negative feedback.",
    "The variable is room temperature. Turning heating off reduces further heat input and opposes the deviation above the desired temperature.",
    "What distinguishes negative feedback?", ["It always damages tissue", "Its response opposes the initial deviation", "It eliminates all variation", "It requires conscious control"], "B",
    "Negative feedback counteracts a deviation. It is often automatic and maintains a range rather than a perfectly constant value.")

PACKS = {
    "nursing-fundamentals-1": (UHS_URL + "#page=72", [NURSING_ROLE, COMMUNICATION]),
    "nursing-fundamentals-2": (UHS_URL + "#page=76", [NURSING_PROCESS]),
    "anatomy": (UHS_URL, [ANATOMY]),
    "physiology": (UHS_URL, [PHYSIOLOGY]),
}
