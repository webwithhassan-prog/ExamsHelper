"""Original BSN reasoning practice. Sources support concepts, not exam attribution.

Clinical/professional cases remain review drafts. No official weighting is inferred.
Each choice carries its own explanation; stable rotation avoids an all-A key.
"""
import hashlib
from sqlalchemy import or_
from app.models import Subject, StudyUnit, MCQQuestion

REVISION = 'bsn-reasoning-2026-12-01'
BANK = []
SECTIONS = {
 'anatomy': ('Anatomical position, planes and directional terms', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/1-6-anatomical-terminology', False),
 'physiology': ('Homeostasis and feedback', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/1-5-homeostasis', False),
 'biochemistry': ('Enzymes and metabolic pathways', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/2-5-organic-compounds-essential-to-human-functioning', False),
 'microbiology': ('Interrupting transmission in care', 'https://www.cdc.gov/infection-control/hcp/basics/standard-precautions.html', True),
 'nursing-research': ('Research questions, bias and participant protection', 'https://www.hhs.gov/ohrp/regulations-and-policy/belmont-report/read-the-belmont-report/index.html', False),
 'epidemiology': ('Incidence, prevalence and study design', 'https://www.cdc.gov/field-epi-manual/php/chapters/describing-epi-data.html', False),
 'nutrition': ('Nutrition assessment and person-centered support', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet', False),
 'nursing-fundamentals-1': ('Therapeutic communication and factual documentation', 'https://www.who.int/news-room/fact-sheets/detail/patient-safety', True),
 'health-assessment-1': ('Measurement quality and vital-sign trends', 'https://www.who.int/news-room/fact-sheets/detail/patient-safety', True),
 'pharmacology-1': ('Medicine verification and reconciliation', 'https://www.who.int/initiatives/medication-without-harm', True),
 'nursing-ethics': ('Consent, confidentiality and professional boundaries', 'https://www.icn.ch/resources/publications-and-reports/icn-code-ethics-nurses', True),
 'reasoning-2': ('Evidence workshop: denominators, absolute change and relative change', 'https://openstax.org/books/introductory-statistics-2e/pages/1-3-frequency-frequency-tables-and-levels-of-measurement', False),
}


def q(section, objective, difficulty, stem, *choices):
    """Four authored (option, explanation) pairs, correct first before rotation."""
    number = sum(r['section'] == section for r in BANK) + 1
    ident = f'{section}-{number:02}'
    shift = hashlib.sha256(ident.encode()).digest()[0] % 4
    rotated = choices[shift:] + choices[:shift]
    BANK.append(dict(id=ident, section=section, objective=objective, difficulty=difficulty,
        stem=stem, options=[x[0] for x in rotated], correct_option='ABCD'[(-shift)%4],
        option_explanations=[x[1] for x in rotated]))


q('anatomy','Use patient-relative direction','Easy',
  'A learner faces a person in anatomical position. The person’s right hand is on which side of the learner’s visual field?',
  ('The learner’s left','Right and left belong to the person being described; facing them reverses the viewer’s sides.'),
  ('The learner’s right','This substitutes the observer’s viewpoint for the person’s anatomical side.'),
  ('Always the side nearest the door','Room landmarks do not define anatomical right or left.'),
  ('Neither side until the person lies down','The reference does not depend on lying down.'))
q('anatomy','Distinguish body planes','Medium',
  'An image separates a model into anterior and posterior portions. Which plane is represented?',
  ('Frontal','A frontal or coronal plane separates front from back.'),
  ('Transverse','A transverse plane separates superior from inferior portions.'),
  ('Midsagittal','This separates equal right and left halves.'),
  ('Parasagittal','This is a sagittal cut away from the midline, not a front/back division.'))
q('anatomy','Apply proximal and distal','Easy',
  'Relative to the wrist, how is the elbow described along the upper limb?',
  ('Proximal','The elbow is nearer the limb’s attachment to the trunk.'),
  ('Distal','Distal means farther from the attachment, reversing this relationship.'),
  ('Superficial','This compares depth from the body surface, not location along a limb.'),
  ('Contralateral','That refers to the opposite side of the body.'))
q('anatomy','Separate position from movement','Medium',
  'A person turns their palm downward. Which statement about standard anatomical terminology remains correct?',
  ('Descriptions still refer to the standard anatomical position','Changing a pose does not redefine the anatomical reference system.'),
  ('Anterior and posterior exchange meanings for the whole body','A local movement does not reverse global directional definitions.'),
  ('The person’s right becomes left','Rotation does not change the person’s side identity.'),
  ('Proximal now means closer to the floor','Proximal refers to attachment, not gravity.'))
q('anatomy','Combine directional relations','Hard',
  'Mark X is nearer the midline and nearer the surface than mark Y. Which pair describes X relative to Y?',
  ('Medial and superficial','These independently describe position toward the midline and toward the surface.'),
  ('Lateral and deep','Both relations are reversed.'),
  ('Medial and deep','The midline relation is right, but the depth relation is reversed.'),
  ('Lateral and superficial','The depth relation is right, but the midline relation is reversed.'))

q('physiology','Identify feedback direction','Easy',
  'In a model, a rise in variable X triggers a response that lowers X toward its reference range. What type of feedback is shown?',
  ('Negative feedback','The response opposes the initial deviation.'),
  ('Positive feedback','Positive feedback reinforces the initiating change instead.'),
  ('No feedback because X changed','A changing variable is compatible with active regulation.'),
  ('Irreversible equilibrium','The model describes a regulatory response, not an irreversible equilibrium.'))
q('physiology','Identify loop components','Medium',
  'A teaching device measures temperature, compares it with a target, then activates a fan. Which component performs the comparison?',
  ('Control center','Comparison and response selection belong to the controller.'),
  ('Sensor','The sensor supplies the measurement rather than deciding the response in this model.'),
  ('Effector','The fan carries out the response.'),
  ('Disturbance','A disturbance changes the regulated variable; it does not compare values.'))
q('physiology','Interpret a dynamic range','Medium',
  'A regulated variable fluctuates slightly around its reference value. What is the most defensible conclusion from this alone?',
  ('Small fluctuation can coexist with regulation','Homeostasis is dynamic; a single perfectly constant number is not required.'),
  ('The feedback loop has certainly failed','Variation alone does not establish failure.'),
  ('All sensors have stopped working','No sensor test is provided.'),
  ('The variable must be controlled by positive feedback','The trace alone does not establish that mechanism.'))
q('physiology','Reason about a broken signal','Hard',
  'In a simplified feedback model, the sensor reports the reference value regardless of the actual value. Why might a disturbance go uncorrected?',
  ('The controller receives no accurate deviation signal','A misleading input can prevent the appropriate response even if the effector works.'),
  ('The reference value automatically changes to the actual value','The model gives no such target update.'),
  ('Every effector must also be physically damaged','Sensor failure does not prove effector damage.'),
  ('Negative feedback never uses sensors','A measurement or signal is part of the stated feedback loop.'))
q('physiology','Distinguish amplification from restoration','Medium',
  'In a classroom loop, more X causes a response that produces still more X until an external stopping event. Which description fits?',
  ('Amplifying positive feedback','The response reinforces the initiating change; the stopping event limits it.'),
  ('Restoring negative feedback','The response does not oppose the increase.'),
  ('No causal connection','The question explicitly specifies the causal chain.'),
  ('A stable value guaranteed at every moment','Amplification does not guarantee stability.'))

q('biochemistry','Distinguish catalyst and reactant','Easy',
  'In a simplified enzyme reaction, which statement explains why a small enzyme amount can support repeated reaction cycles?',
  ('The catalyst is regenerated after each successful cycle','Catalysis does not consume one enzyme molecule for every product molecule.'),
  ('The enzyme becomes the product permanently','That would consume it rather than enable repeated catalysis.'),
  ('The enzyme supplies all reactant atoms','The substrates supply the product’s atoms in this model.'),
  ('Each cycle eliminates the need for substrate','Catalysis still requires reactants.'))
q('biochemistry','Interpret saturation cautiously','Medium',
  'With fixed enzyme amount and controlled conditions, increasing substrate eventually produces little further increase in initial rate. What best explains a simple saturation curve?',
  ('Available catalytic capacity is approached','At high substrate, enzyme availability limits the rate in the model.'),
  ('No enzyme molecules are present','The rising earlier rates contradict this explanation.'),
  ('All substrate molecules have become enzymes','Substrate does not convert into catalyst as a consequence of saturation.'),
  ('The graph proves temperature is irrelevant','Temperature was controlled, not shown to have no effect.'))
q('biochemistry','Separate sequence and shape','Medium',
  'A teaching experiment changes protein folding without breaking peptide bonds. Which feature may change while the amino-acid sequence remains intact?',
  ('Three-dimensional conformation','Folding can change without changing residue order.'),
  ('The order of amino acids must reverse','No sequence-reversal process is described.'),
  ('Every peptide bond must disappear','That contradicts the stated condition.'),
  ('The molecule must become a carbohydrate','A folding change does not change the polymer’s chemical class.'))
q('biochemistry','Use controlled comparisons','Hard',
  'Two enzyme-rate samples differ in both pH and temperature. A rate difference is observed. What can be attributed to pH alone?',
  ('No isolated pH effect can be established from this comparison','Both factors changed, so the comparison confounds their contributions.'),
  ('The entire difference necessarily','Temperature is an alternative contributor.'),
  ('Exactly half the difference','There is no basis for splitting effects equally.'),
  ('A permanent sequence mutation','Activity measurements do not establish a change in sequence.'))
q('biochemistry','Trace pathway consequences','Medium',
  'In the simplified pathway A → B → C, only conversion of B to C is blocked, and A continues to supply B. What immediate pattern is expected before other regulation intervenes?',
  ('B tends to accumulate and C production falls','Input into B continues while its specified output is blocked.'),
  ('B vanishes because A still forms it','Continued formation does not explain disappearance.'),
  ('C production must increase','Its only stated production step is blocked.'),
  ('A becomes C without a reaction','No bypass is specified.'))

q('microbiology','Apply standard precautions','Easy',
  'In a supervised teaching case, no infectious diagnosis is recorded. Which principle still applies?',
  ('Use standard precautions according to the care-related exposure risk','Absence of a recorded diagnosis does not remove routine infection-prevention duties.'),
  ('Wait for laboratory confirmation before any precautions','This misses risks before confirmation.'),
  ('Use identical PPE for every task regardless of exposure','Risk assessment guides task-appropriate protection.'),
  ('Treat an empty diagnosis field as proof of no organisms','Missing documentation is not microbiological evidence.'))
q('microbiology','Distinguish glove use and hand hygiene','Medium',
  'A learner says gloves completely replace hand hygiene. Which correction best addresses the misconception?',
  ('Glove use does not remove indicated hand-hygiene steps','Gloves and hand hygiene serve complementary roles under the protocol.'),
  ('Gloves sterilize the wearer’s hands','Wearing gloves does not sterilize skin.'),
  ('Hand hygiene is needed only when a tear is visible','Visible damage is not the only relevant risk.'),
  ('The same gloves should be kept for every person','That can transfer contamination between encounters.'))
q('microbiology','Recognize indirect transmission','Medium',
  'In a simulation, contaminated shared equipment is moved between care spaces without appropriate cleaning. Which link is most directly illustrated?',
  ('An environmental object can convey contamination','The shared item can connect otherwise separate encounters.'),
  ('Genetic inheritance between patients','The scenario concerns transfer via equipment, not inherited traits.'),
  ('A guaranteed airborne route','No airborne mechanism is described.'),
  ('Proof that every exposed person becomes infected','Exposure does not establish an infection outcome in every person.'))
q('microbiology','Identify an exposure-based PPE decision','Medium',
  'Which information is most useful before choosing PPE for a simulated task?',
  ('The anticipated exposure and task-specific precautions','Protection should correspond to likely contact, splash or other relevant exposure.'),
  ('Only the learner’s favorite glove color','Color preference does not characterize exposure.'),
  ('Only the time of day','Time alone does not define the task risk.'),
  ('Whether the documentation form has enough blank lines','Form layout does not determine protective equipment.'))
q('microbiology','Evaluate process evidence','Hard',
  'A teaching audit finds equipment-cleaning documentation completed in every observed encounter. Which conclusion is justified?',
  ('Documentation completion was high in the observed sample','The measured process is documented completion in those encounters.'),
  ('Every item was proven sterile','A completed form is not a sterility test.'),
  ('No future infection can occur','The audit does not predict all future outcomes.'),
  ('All transmission routes have been eliminated','Only one documented process was observed.'))

q('nursing-research','Distinguish assignment and sampling','Medium',
  'A fictional classroom trial randomly assigns volunteers to two study methods. What does random assignment directly address?',
  ('Allocation to comparison groups','It addresses how enrolled participants enter groups, not who volunteers.'),
  ('Making volunteers a random population sample','Recruitment and group assignment are separate steps.'),
  ('Guaranteeing no participant drops out','Random assignment does not prevent attrition.'),
  ('Guaranteeing the treatment works','An allocation method does not determine the result.'))
q('nursing-research','Recognize selection bias','Medium',
  'A satisfaction survey is answered only by people who chose to return an optional form. What limitation deserves attention?',
  ('Responders may differ from nonresponders','Self-selection can distort the group represented by the answers.'),
  ('The mean must equal zero','No arithmetic result follows from voluntary response alone.'),
  ('Every response is necessarily dishonest','Selection bias does not imply dishonesty.'),
  ('A large response count removes all bias','More observations can still come from a systematically selected group.'))
q('nursing-research','Separate consent from a signature','Easy',
  'Which statement best describes informed consent in an educational discussion of research ethics?',
  ('A signature alone does not establish understanding and voluntary agreement','Understanding and voluntariness need more than evidence of a signature.'),
  ('Only a written mark matters','A signature is part of documentation, not the entire consent process.'),
  ('Consent considerations become irrelevant after recruitment','Participation still requires attention to the applicable consent framework.'),
  ('Signing requires every participant to receive the experimental intervention','Consent does not determine assignment to the intervention rather than a comparison group.'))
q('nursing-research','Interpret association','Hard',
  'Learners who use a revision app score higher in an observational study. Which statement is most defensible?',
  ('Use and scores are associated; motivation could confound the relationship','Self-selected users may differ before using the app.'),
  ('The app is proven to cause all score gains','An observational association alone does not isolate causality.'),
  ('The app can have no effect','Failure to prove causation is not proof of no effect.'),
  ('Random allocation must have occurred','The study is described as observational.'))
q('nursing-research','Identify a measurable question','Easy',
  'Which fictional education question most clearly specifies a comparison and an outcome?',
  ('Does spaced practice versus one-session practice change a predefined quiz score after two weeks?','The methods, outcome and assessment time are stated.'),
  ('Is education good?','The population, comparison and outcome are undefined.'),
  ('Which method feels modern forever?','The outcome and time frame are not operationally defined.'),
  ('Can all learners become perfect?','Perfection is undefined and no usable comparison is specified.'))

q('epidemiology','Calculate a defined cumulative incidence','Medium',
  'In an invented closed cohort, 12 new cases occur among 240 initially disease-free people over one year, with complete follow-up. What is the one-year incidence proportion?',
  ('5%','12/240=0.05. The stated denominator consists of people initially at risk.'),
  ('20%','This does not follow from dividing 12 by 240.'),
  ('12%','The case count is not already a percentage.'),
  ('240%','The population size is not the event fraction.'))
q('epidemiology','Calculate point prevalence','Medium',
  'At a specified survey date, 18 of 300 people have the defined condition. What is its point prevalence in this sample?',
  ('6%','18/300=0.06 at the stated point in time.'),
  ('18%','Eighteen is the count, not the percentage of 300.'),
  ('16.7%','This approximates an unrelated inverse calculation, not cases divided by population.'),
  ('6 cases per person-year','No person-time follow-up is supplied.'))
q('epidemiology','Distinguish prevalence from incidence','Hard',
  'If new-case occurrence stays similar but people live longer with a chronic condition, what may happen to prevalence, other things equal?',
  ('It may rise because cases remain in the population longer','Duration affects how many existing cases are present.'),
  ('It must fall to zero','Longer duration does not eliminate existing cases.'),
  ('It must equal the annual number of new cases','Prevalence and new-case counts are different measures.'),
  ('It becomes a measurement of randomization','Duration and prevalence do not describe allocation.'))
q('epidemiology','Interpret person-time rates','Medium',
  'A fictional cohort records 9 new events during 450 person-years of observation. What rate is reported per 100 person-years?',
  ('2 events per 100 person-years','9/450 × 100 = 2; retain the person-time unit.'),
  ('9% prevalence','Neither a cross-sectional population nor prevalence is supplied.'),
  ('50 events per 100 person-years','This reverses the relevant ratio.'),
  ('450 events per year for every individual','Person-time is aggregate observation, not an individual event count.'))
q('epidemiology','Compare groups with denominators','Medium',
  'In a classroom dataset, group A has 10 events among 50 people and group B has 12 among 120, with comparable definitions and follow-up. Which group has the higher event proportion?',
  ('A: 20% versus B: 10%','Dividing each count by its own denominator reverses the impression from raw counts.'),
  ('B because 12 exceeds 10','Counts alone ignore different group sizes.'),
  ('They are equal because both counts have two digits','Digit length has no epidemiological meaning.'),
  ('Neither can ever be compared using proportions','The stated comparable definitions permit this descriptive calculation.'))

q('nutrition','Read serving information','Easy',
  'A fictional food label lists 6 g protein per serving. A portion contains two servings. How much protein does that portion contain?',
  ('12 g','Multiply the per-serving amount by the number of servings.'),
  ('3 g','Dividing by two uses the wrong direction of conversion.'),
  ('6 g','This counts only one serving.'),
  ('8 g','Adding the serving count to grams mixes unlike quantities.'))
q('nutrition','Distinguish pattern from one food','Medium',
  'Why does one food’s vitamin content alone not establish that an entire diet is balanced?',
  ('Overall intake involves multiple nutrients, amounts and food choices','One favorable measurement cannot characterize the whole dietary pattern.'),
  ('Foods can contain only one nutrient','Foods can supply multiple constituents.'),
  ('Vitamins alone determine all energy needs','Energy and nutrient needs involve more than vitamins.'),
  ('Food quantities never affect intake','Amounts directly affect total intake.'))
q('nutrition','Compare equal quantities','Medium',
  'Two fictional labels list sodium per serving, but serving sizes differ. What should be standardized for a fair concentration comparison?',
  ('Compare sodium per the same food mass','A common denominator separates composition from serving-size choice.'),
  ('Compare only the larger printed number','The portions may differ substantially.'),
  ('Ignore the serving-size information','That discards the denominator needed for interpretation.'),
  ('Assume every serving weighs 100 g','The question explicitly says serving sizes differ.'))
q('nutrition','Recognize limited dietary evidence','Medium',
  'A one-day fictional food diary shows low intake of one food group. What is a cautious interpretation?',
  ('It describes that day and may not represent usual intake','Day-to-day variation limits inference about the longer-term pattern.'),
  ('It proves a specific deficiency disease','A diary alone is not a disease diagnosis.'),
  ('It proves the person never eats that group','A single day cannot establish never.'),
  ('It proves all reported intake is invalid','Limited representativeness is not the same as complete invalidity.'))
q('nutrition','Calculate a standardized label value','Hard',
  'A fictional 40 g serving contains 120 mg sodium. What is the equivalent sodium amount per 100 g of the same food?',
  ('300 mg','120/40 × 100 = 300 mg; this is label arithmetic, not a dietary prescription.'),
  ('48 mg','120 × 0.4 scales downward instead of from 40 g to 100 g.'),
  ('120 mg','The mass basis changed, so retaining the same amount is incorrect.'),
  ('300 g','The numeric scaling is right but the unit is wrong by a factor of 1000.'))

q('nursing-fundamentals-1','Use an open invitation','Easy',
  'In a supervised communication simulation, which opening most directly invites the person’s own concern?',
  ('What would you most like us to understand about your concern?','It invites the person’s perspective without supplying an answer.'),
  ('You are not worried, are you?','This leads toward a preferred response.'),
  ('Everyone has the same concern','This assumes sameness before listening.'),
  ('There is no need to discuss concerns','This closes communication.'))
q('nursing-fundamentals-1','Separate fact and judgment','Medium',
  'Which note best preserves the facts of a simulation where a person said, “I want more information,” at 09:00?',
  ('09:00: person stated, “I want more information.”','This attributes the words and time without adding an interpretation.'),
  ('Person is deliberately obstructive','That is an unsupported judgment.'),
  ('All questions were answered satisfactorily','The scenario does not establish this outcome.'),
  ('Person refused every possible treatment','A request for information is not a blanket refusal.'))
q('nursing-fundamentals-1','Check understanding','Medium',
  'After explaining a fictional appointment plan, which response gives the best evidence of the learner’s understanding?',
  ('They explain the plan in their own words accurately','This reveals their interpretation of the instructions.'),
  ('They nod once','A nod alone does not show what was understood.'),
  ('The educator finishes speaking','Completion by the speaker is not comprehension by the listener.'),
  ('The leaflet is long','Length does not demonstrate understanding.'))
q('nursing-fundamentals-1','Acknowledge uncertainty','Medium',
  'A student is asked a question beyond their knowledge in a simulation. Which response is most appropriate?',
  ('State the uncertainty and seek the appropriate supervisor’s guidance','This preserves accuracy and the student’s role limits.'),
  ('Invent a confident answer','Confidence does not make unsupported information accurate.'),
  ('Promise an outcome controlled by another team','The student cannot guarantee that outcome.'),
  ('Record that the question was never asked','This would misrepresent the interaction.'))
q('nursing-fundamentals-1','Close the communication loop','Hard',
  'A message requesting supervisor review is sent, but no response is received. Which interpretation is best supported?',
  ('Receipt and the agreed next action remain unconfirmed','Sending alone does not demonstrate that the concern reached someone responsible.'),
  ('No review request was sent','The scenario explicitly says that a request was sent.'),
  ('The requested review has certainly happened','Completion cannot be inferred without a response or other evidence.'),
  ('Further escalation is unnecessary','No acknowledgment does not establish resolution.'))

q('health-assessment-1','Recognize units','Easy',
  'A simulation record contains “temperature 37” without a unit. What is the documentation problem?',
  ('The measurement scale is unspecified','A number needs the appropriate unit and context to be interpreted.'),
  ('The number must be incorrect','Missing units do not prove the numeric reading is wrong.'),
  ('It establishes a diagnosis by itself','The incomplete entry cannot do that.'),
  ('It means exactly 37 Fahrenheit by default','The scale cannot safely be invented.'))
q('health-assessment-1','Distinguish precision and accuracy','Medium',
  'A classroom scale repeatedly reads 2 kg above a certified test mass. How is this pattern described?',
  ('Consistent readings with systematic bias','Repeatability can coexist with a constant measurement error.'),
  ('Proof of perfect accuracy','The known discrepancy contradicts that claim.'),
  ('Completely random error only','The repeated same-direction offset suggests a systematic component.'),
  ('Proof the test mass changed each time','No change in the standard is described.'))
q('health-assessment-1','Interpret a trend with context','Medium',
  'Two simulated measurements differ, but different devices and methods were used. What should be considered before treating the difference as a physiological trend?',
  ('Method and device comparability','Measurement differences can contribute to the observed change.'),
  ('Only the larger number matters','Discarding context does not establish a valid trend.'),
  ('A difference proves deterioration','The scenario provides neither sufficient clinical context nor comparable measurement.'),
  ('Both values should be averaged automatically','Averaging does not resolve systematic incompatibility.'))
q('health-assessment-1','Separate reported and observed information','Easy',
  'Which entry is explicitly a person-reported symptom rather than an instrument reading?',
  ('Person states they feel nauseated','The source is the person’s account.'),
  ('Scale display reads 60 kg','This is an instrument reading.'),
  ('Thermometer display reads 36.8°C','This is a measured value with a unit.'),
  ('Clock shows 10:15','This is an observed clock reading.'))
q('health-assessment-1','Avoid invented baseline information','Hard',
  'A case describes a new measurement but gives no previous value. Which comparison can legitimately be made?',
  ('No personal baseline change can be calculated from the supplied facts','A within-person change requires the earlier comparable value.'),
  ('Assume the earlier value was the textbook average','A population reference is not the person’s measured baseline.'),
  ('State the value doubled','No earlier value supports that ratio.'),
  ('Record zero as the prior measurement','Missing data are not zero.'))

q('pharmacology-1','Clarify an ambiguous order','Medium',
  'In a supervised medication simulation, the written dose unit is unclear. What is the appropriate learning response?',
  ('Seek clarification through the approved supervisory process before proceeding','An unclear unit must be resolved; the exercise does not authorize guessing a dose.'),
  ('Choose the most familiar unit','Familiarity is not evidence of the intended order.'),
  ('Copy another person’s order','An unrelated order cannot resolve this one.'),
  ('Omit the unit in the documentation too','Propagating ambiguity does not correct it.'))
q('pharmacology-1','Reconcile conflicting medicine lists','Hard',
  'Two fictional medicine lists disagree after a transfer. What should reconciliation aim to produce?',
  ('A clarified, accurate current list with discrepancies resolved appropriately','Reconciliation investigates differences rather than silently choosing one list.'),
  ('A list containing every item from both without checking','Combining blindly can retain unintended duplicates or discontinued entries.'),
  ('A list based only on handwriting neatness','Presentation does not establish accuracy.'),
  ('Deletion of all historical information','Relevant history may be needed to resolve discrepancies.'))
q('pharmacology-1','Distinguish mass units','Easy',
  'For unit-conversion practice only, how many milligrams equal 0.25 g?',
  ('250 mg','1 g=1000 mg, so 0.25×1000=250; this does not establish an appropriate medicine dose.'),
  ('0.00025 mg','That divides when converting to a smaller unit.'),
  ('25 mg','This is too small by a factor of ten.'),
  ('250 g','The requested unit is milligrams, not grams.'))
q('pharmacology-1','Distinguish missing allergy information','Medium',
  'A fictional chart has an empty allergy field. What does that field establish by itself?',
  ('Allergy status is not documented there','A blank entry is missing information, not a verified negative history.'),
  ('The person has no allergies','Absence of documentation does not prove absence.'),
  ('The person is allergic to every medicine','Missing information does not establish universal allergy.'),
  ('No verification is needed','The missing field does not remove the need for the approved verification process.'))
q('pharmacology-1','Interpret a near miss','Medium',
  'An incorrect item is identified before administration in a supervised case. What is the useful safety-learning response?',
  ('Follow the reporting process and examine how the error arose','A prevented error can reveal system weaknesses even without resulting harm.'),
  ('Hide it because no dose was given','Concealment loses a learning opportunity.'),
  ('Conclude the system can never fail','One successful interception does not prove universal protection.'),
  ('Assume the next identical event will also be caught','That is an unsupported prediction.'))

q('nursing-ethics','Recognize confidentiality boundaries','Medium',
  'A student wants to discuss a real case in an informal public chat. Which principle is most relevant?',
  ('Use approved educational channels and appropriately protected information','Educational interest does not remove confidentiality obligations.'),
  ('Removing the name always guarantees anonymity','Other details can identify someone.'),
  ('Any interesting case may be shared publicly','Interest does not authorize disclosure.'),
  ('A private intention makes every platform appropriate','Intention does not establish the platform’s approval or privacy.'))
q('nursing-ethics','Distinguish choice from coercion','Medium',
  'In an ethics exercise, a person is told they must agree or the student will become angry. What concern does this raise?',
  ('Pressure undermining voluntary choice','Threatening a personal reaction is not a neutral consent discussion.'),
  ('Evidence of fully voluntary consent','The described pressure argues against that conclusion.'),
  ('Proof the person understood every consequence','A threat reveals nothing about understanding.'),
  ('A substitute for explaining the proposal','Pressure cannot replace information.'))
q('nursing-ethics','Respect professional limits','Easy',
  'A student is asked to perform a task outside their authorized training in a classroom scenario. Which response best respects professional boundaries?',
  ('Explain the limit and obtain appropriate supervision or referral','Recognizing limits supports accountable practice.'),
  ('Proceed secretly to gain confidence','Secrecy does not provide competence or authorization.'),
  ('Claim qualifications they do not hold','Misrepresenting qualifications defeats accountability.'),
  ('Ask another untrained student to do it instead','Transferring the task does not resolve the training gap.'))
q('nursing-ethics','Handle a documentation correction','Medium',
  'A learner notices an incorrect statement in a simulation record. What should the correction preserve?',
  ('An accurate record and the approved correction trail','Corrections should be accountable rather than conceal the original error.'),
  ('The appearance that no error ever occurred','Concealment conflicts with transparent correction.'),
  ('An invented explanation of events','A correction must not introduce unsupported facts.'),
  ('A second person’s signature without permission','Attribution cannot be fabricated.'))
q('nursing-ethics','Distinguish fairness from identical treatment','Hard',
  'An educational consent explanation is adapted into a language the listener understands. Why can this support fairness rather than violate it?',
  ('Equitable access can require different communication support','Identical wording is not equal understanding when language needs differ.'),
  ('Fairness requires everyone to receive an incomprehensible script','Uniformity does not ensure meaningful access.'),
  ('Translation removes the need to check understanding','Understanding still needs attention.'),
  ('Language preference proves incapacity','A communication need is not by itself proof of incapacity.'))

q('reasoning-2','Compare percentage points and percent change','Medium',
  'In invented class data, non-submission falls from 25% to 15%. What is the relative decrease from the initial rate?',
  ('40%','The 10-percentage-point fall divided by the 25% baseline gives 0.40.'),
  ('10%','Ten is the percentage-point decrease, not the relative decrease.'),
  ('60%','This is the final rate as a fraction of the initial rate, not the decrease.'),
  ('150%','The comparison does not yield this value.'))
q('reasoning-2','Use eligible denominators','Medium',
  'Of 80 eligible fictional records, 60 are complete, 10 incomplete and 10 unavailable. What is completeness among all eligible records?',
  ('75%','60/80=75%; unavailable records remain in the stated all-eligible denominator.'),
  ('85.7%','60/70 uses available records only, answering a different question.'),
  ('60%','The count is not already a percentage of 80.'),
  ('100%','Not every eligible record is complete.'))
q('reasoning-2','Interpret the median','Easy',
  'For the five values 2, 3, 4, 5 and 100, what is the median?',
  ('4','The middle value in the ordered list is 4.'),
  ('22.8','That is the arithmetic mean, strongly affected by 100.'),
  ('100','The maximum is not the median.'),
  ('2','The minimum is not the median.'))
q('reasoning-2','Distinguish counts from rates','Hard',
  'Class A doubles from 20 to 40 learners while missed submissions rise from 2 to 3. What happens to the missed-submission proportion?',
  ('It falls from 10% to 7.5%','The denominator grew faster than the numerator.'),
  ('It rises because 3 exceeds 2','That compares counts rather than proportions.'),
  ('It stays at 10%','Three of forty is not one tenth.'),
  ('It becomes 50%','Neither period has half its learners missing submissions.'))
q('reasoning-2','Recognize undefined relative change','Medium',
  'A fictional event count rises from zero to four. What is the usual percentage increase relative to the zero baseline?',
  ('Undefined using the usual formula','The formula divides by the baseline, which is zero; report the absolute change instead.'),
  ('4%','Four is the absolute count increase, not a percentage of zero.'),
  ('100%','Doubling a nonzero baseline differs from starting at zero.'),
  ('0%','The count did change; zero is not the resulting percentage.'))


def source_for(row):
    if row['section'] == 'nursing-research' and row['id'] != 'nursing-research-03':
        return 'https://openstax.org/books/introductory-statistics-2e/pages/1-4-experimental-design-and-ethics'
    return SECTIONS[row['section']][1]


def explanation(row):
    return ('Learning target: '+row['objective']+'\n\n' + '\n\n'.join(
        f'{letter} — {"Correct" if letter == row["correct_option"] else "Not correct"}: {reason}'
        for letter,reason in zip('ABCD',row['option_explanations'])) +
        '\n\nStudy step: explain the rule without looking, then change one detail and predict whether the answer changes.')


def seed_bsn_reasoning_bank(db):
    result = {'published_added':0, 'drafts_added':0, 'skipped_missing_lesson':[]}
    for row in BANK:
        title,source,clinical = SECTIONS[row['section']]
        s = db.query(Subject).filter_by(curriculum_id='UHS_BSN_COMPASS_2025',track_id=6,
            canonical_key=row['section'],publication_status='published').first()
        unit = db.query(StudyUnit).filter_by(subject_id=s.id,title=title,publication_status='published').first() if s else None
        if not unit:
            result['skipped_missing_lesson'].append(row['id'])
            continue
        if db.query(MCQQuestion).filter(MCQQuestion.subject_id==s.id, MCQQuestion.unit_id==unit.id,
            or_(MCQQuestion.stem==row['stem'], MCQQuestion.quality_note.startswith(f'{REVISION}:{row["id"]};'))).first():
            continue
        status = 'review_required' if clinical else 'published'
        db.add(MCQQuestion(subject_id=s.id, unit_id=unit.id, stem=row['stem'],
            option_a=row['options'][0],option_b=row['options'][1],option_c=row['options'][2],option_d=row['options'][3],
            correct_option=row['correct_option'],explanation=explanation(row), difficulty=row['difficulty'],
            source_url=source_for(row), publication_status=status, is_high_yield=False,
            past_paper_ref='Original BSN reasoning practice — not a past paper',
            quality_note=f'{REVISION}:{row["id"]}; independent academic review pending; difficulty is author-assigned.'))
        result['drafts_added' if clinical else 'published_added'] += 1
    db.flush()
    return result
