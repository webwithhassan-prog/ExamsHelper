"""General education and supervised project workbooks; no completion certificates."""
from app.seeds.computing_revision import L, PU, FAST
from app.seeds.language_revision import HEC, CIVICS, WRITING, MANAGEMENT
from app.seeds.nursing_advanced import PACKS as NURSING
from app.seeds.nursing_revision import COMMUNICATION, NURSING_ROLE
from app.services.curriculum_registry import UHS_URL

ARTS = [L('Interpretation, context and evidence','Explain an interpretation using features of a work rather than preference alone.',
 'Humanities study asks how people create and interpret meaning in texts, images, histories and practices. Description states what can be observed; interpretation explains its possible significance. Context can change meaning, but claims about context need evidence. An interpretation should acknowledge plausible alternatives and distinguish the creator’s documented intention from the viewer’s response.',
 'In an original classroom poster, a small figure stands beside a much larger doorway. One interpretation is a contrast between a person and an institution. Support comes from scale and placement; the creator’s intention cannot be asserted without further evidence.',
 'Write one description, one interpretation and one question about context for the poster.',
 'Description: the figure is much smaller than the doorway. Interpretation: the scale may suggest unequal power. Context question: where and for what audience was the poster made? Other interpretations remain possible.',
 'Which is an interpretation rather than direct description?', ['The size contrast may suggest unequal power','The figure is smaller than the doorway','The doorway occupies most of the page','There is one figure'],'An interpretation assigns significance to observed features.')]
NATURAL = [L('Experimental design and uncertainty','Design a fair comparison and distinguish evidence from a conclusion.',
 'A scientific claim should be testable through observation or experiment. Specify an independent variable, a measured dependent variable and relevant controlled conditions. Replication estimates variability; randomization can reduce systematic differences between groups. A result can support a hypothesis without proving it universally. Record the procedure and unsuccessful results so the experiment can be scrutinized.',
 'To compare seed growth under two light conditions, use comparable seeds, soil, water and measurement times. Randomly assign containers where feasible. Measuring only the largest plant in each group would introduce selection bias.',
 'Design a comparison of dissolving time at two temperatures, identifying variables and one limitation.',
 'Vary temperature; measure time for a fixed solute amount to dissolve in a fixed liquid volume with controlled stirring and particle size. Repeat trials. A limitation is that actual temperature may change during the test; measure and report it.',
 'Why repeat measurements?', ['To estimate variability and improve reliability','To guarantee a preferred result','To remove every systematic error automatically','To avoid recording the method'],'Replication reveals scatter but does not by itself correct systematic bias.')]
SOCIAL = [L('Social research, institutions and perspective','Distinguish an individual account from a claim about a population.',
 'Social sciences examine behavior, institutions and relationships using multiple methods. Interviews can explore meaning and experience; surveys can estimate patterns when sampling is appropriate; observation can reveal practices. An account is evidence of that person’s perspective but does not automatically represent everyone. Consider social position, incentives and institutional constraints before attributing an outcome solely to individual choices.',
 'A student misses classes because transport is unreliable. A study that asks only whether the student is motivated misses an institutional and practical constraint. Interviews and transport records could illuminate different parts of the problem.',
 'Propose an interview question and a survey measure about commuting, and explain their different purposes.',
 'Interview: “Describe the last time your commute affected attendance.” Survey measure: number of late arrivals linked to commuting in a defined week. The interview explores experience; a suitable survey sample estimates prevalence.',
 'What does one interview most directly establish?', ['The participant’s reported experience','Every student’s experience','A universal causal law','A national percentage without sampling'],'Broader generalization needs additional design and evidence.')]

PAKISTAN = [L('Pakistan Studies: chronology and historical evidence','Build a timeline while separating events, interpretations and present institutions.',
 'Historical study relates events to their context and evaluates sources. Pakistan became independent in1947. The constitutions of1956,1962 and1973 belong to different periods and institutional arrangements. A current constitutional text includes later amendments; it should not be projected unchanged into earlier history. Primary records provide contemporary evidence, while later scholarship interprets it; neither should be read without considering purpose and context.',
 'A timeline can place independence before the1956 constitution and the1973 constitution after the1962 constitution. It cannot explain causes merely by listing dates. An explanation must connect political developments with evidence from the relevant period.',
 'Order1947,1956,1962 and1973, then state one reason a current constitutional clause cannot automatically describe1956 institutions.',
 'The order is1947→1956→1962→1973. Different constitutions and subsequent amendments changed institutional arrangements; use the text applicable to the historical period being studied.',
 'Which source best supports a claim about wording in a particular historical constitution?', ['The text of that constitution in its applicable edition','An undated image with no origin','A fictional dialogue','A current rule assumed to apply to every period'],'Historical institutional claims require the relevant period’s text and context.'),
L('Pakistan Studies: geography, resources and development','Explain a development issue using multiple causes and relevant evidence.',
 'Geography connects physical environments with settlement, livelihoods and infrastructure. A development indicator needs a clear definition, time period and population. National averages can conceal regional differences. Resource availability alone does not determine outcomes: access, institutions, investment, technology and environmental conditions also matter. Compare places using consistent units and avoid stereotypes about their inhabitants.',
 'Two districts may receive similar annual rainfall but differ in water access because of storage, distribution, groundwater conditions and demand. A yearly total alone does not describe seasonal shortages or household access.',
 'Name three variables needed to compare water access and one limitation of using a national average.',
 'Possible variables are reliable supply days, distance or time to a safe source, and the share of households served. A national average can hide groups with much poorer access.',
 'Why can a national average be insufficient?', ['It may conceal differences between regions and groups','It always has no units','It automatically proves causation','It removes the need for data'],'An aggregate can mask unequal distributions.')]

ISLAMIC = [L('Islamic Studies: belief, practice and ethical reasoning','Distinguish a source text from a translation, explanation or application.',
 'Islamic study includes belief, worship, ethical conduct and engagement with foundational sources. A translation represents meaning in another language; commentary explains and interprets it. Keep the Qur’an, a hadith report, a scholar’s explanation and your own example clearly attributed. When discussing differences of interpretation, identify the position and evidence rather than treating one classroom summary as every Muslim’s view. Use the prescribed course texts for assessed passages.',
 'An answer can state a principle, identify the source passage, explain its meaning in context and then give an original example of honest conduct. The example must not be introduced as if it were itself a verse or hadith.',
 'Create a four-part note for an assigned passage: reference, translation source, explanation and your own application. Explain which parts may be quoted as scripture.',
 'Only the accurately reproduced scriptural text is quoted as scripture. Name the translator for a translation, attribute commentary to its author and label your application as your own example. Verify the exact assigned passage with the teacher.',
 'How should an original classroom example be labeled?', ['As an application written by the learner','As a newly discovered verse','As a hadith without a reference','As a universally binding ruling'],'Clear attribution prevents confusing source text with explanation or illustration.'),
L('Ethical conduct, trust and accountability','Apply honesty and responsibility to an academic example.',
 'Ethical reasoning examines both intention and conduct, including duties toward others. Trust requires accurate reporting and responsible use of resources. In academic work, acknowledging assistance and sources protects others’ rights and allows claims to be checked. A beneficial aim does not justify falsifying evidence. Religious and nonreligious ethics courses may use different source frameworks; use the one prescribed for your enrolled alternative.',
 'A group wants a strong project grade and is tempted to invent observations. The stated aim of helping the group does not make false records honest. Report the actual results and limitations, then explain how the study could be improved.',
 'Describe a responsible response when you discover an incorrect citation in a submitted draft.',
 'Check the source, correct the citation and any unsupported claim, and inform the instructor or relevant reader using the course’s correction process. Do not silently invent another reference.',
 'Which action preserves academic trust?', ['Correcting an unsupported claim transparently','Inventing a source to hide a mistake','Copying a reference without checking it','Changing observations to match expectations'],'Accountability includes acknowledging and correcting errors.')]

QURAN = [L('Qur’an study: vocabulary and translation boundaries','Use a cited example to distinguish Arabic text from a translation and commentary.',
 'Study an assigned passage by recording its surah and verse reference, reading accurately, identifying key vocabulary and consulting the prescribed translation and commentary. Word-by-word glosses help vocabulary but do not always capture sentence meaning or context. This introductory example does not identify the full passages assigned in your semester; those must come from the college or board outline.',
 'As a short introductory example, Qur’an1:2 includes الحمد, commonly glossed as praise, and رب, commonly rendered Lord. Compare the complete verse in an approved translation rather than constructing a final interpretation by joining isolated dictionary words. Reference text: https://quran.com/1',
 'For a teacher-assigned verse, prepare a table containing reference, two vocabulary items, the named translation and one question for clarification.',
 'The table should preserve the exact reference, distinguish Arabic from translation, name the translator and identify uncertainty rather than guessing. A qualified teacher should check recitation and the prescribed meaning.',
 'What is a limitation of a word-by-word gloss?', ['It may not capture the sentence’s complete meaning and context','It replaces every need for context','It proves all translations are identical','It automatically certifies recitation'],'Vocabulary support is different from complete translation and interpretation.'),
L('Qur’an study: text, theme and application','Connect a thematic observation to a specific passage without inventing a quotation.',
 'A thematic note should identify its textual basis, explain the connection and separate interpretation from a personal application. As an introductory reading, Surah103 links faith and conduct with mutual encouragement toward truth and patience. Read the full passage and prescribed commentary before making broader claims. A classroom reflection is not a legal ruling or a substitute for the exact syllabus passages.',
 'A learner might apply the theme of truthfulness by reporting actual project observations and correcting an error. That is an original application; it must not be written as a quotation from the surah. Reference text: https://quran.com/103',
 'Write a theme-reference-application note using an assigned passage, and label the application clearly.',
 'Give the surah and verse range, state a supported theme in your own words, identify the translation/commentary used and add a clearly labeled personal example. Ask the teacher to review any uncertain interpretation.',
 'Which practice avoids false attribution?', ['Label a personal application separately from the source text','Put every personal example in quotation marks as scripture','Omit the reference entirely','Claim all possible interpretations are identical'],'Attribution keeps text, explanation and application distinct.')]

PROJECT = [L('Project proposal: problem, scope and acceptance','Define a bounded project with measurable deliverables.',
 'A project proposal identifies the problem, intended users or beneficiaries, existing evidence, feasible scope and evaluation method. Acceptance criteria specify observable outcomes. Record assumptions, dependencies, resources, ethical requirements and major risks. A proposal is an agreement to investigate or build, not proof that the result already works. Obtain the institution’s actual rubric and supervision arrangements.',
 'A course-search project might require filtering by curriculum version and semester, preserving source links and rejecting unknown versions. “Make education better” is too broad to test, whereas a specified search task and a test dataset provide observable criteria.',
 'Write a one-page proposal with three acceptance criteria, one excluded feature and one major risk.',
 'Each criterion should name a condition and expected result. Explain the excluded feature to bound work and state how the risk will be monitored. Include evidence of supervisor review and revise the plan when assumptions change.',
 'Which is a testable acceptance criterion?', ['Selecting semester2 returns only courses in that version and semester','The project is amazing','Everyone will like it','It will solve every education problem'],'A condition and expected observable result permit verification.'),
L('Project evaluation, reproducibility and handover','Present evidence of results and limits, not just a demonstration.',
 'A final project needs a reproducible method, actual results, comparison with criteria and an honest discussion of limitations. Keep data permissions and participant protections visible. A demonstration of one successful case does not replace testing failures and boundary conditions. Handover includes setup instructions, dependencies, ownership and known unresolved issues. Report negative findings rather than changing the question after seeing results.',
 'A catalog prototype works for one version but mixes courses when two versions are loaded. The report should include that failed case and its fix or limitation. A screenshot of the successful first case alone would conceal the defect.',
 'Prepare an evidence table linking each acceptance criterion to a test, result and artifact.',
 'Use one row per criterion with reproducible inputs and expected/actual outcomes. Include failed or untested criteria explicitly, then provide a runnable or inspectable deliverable and the institution’s required report.',
 'What belongs in the final limitations section?', ['Known failure cases and untested assumptions','Only praise for the project','Invented perfect results','A claim that a demo proves every case'],'Limits define what the evidence can and cannot support.')]
INTERNSHIP = [L('Internship learning agreement and evidence log','Document supervised learning without exposing confidential information.',
 'Agree duties, supervision, expected learning and evidence with the institution and placement provider. Keep a dated log of activities, your role, feedback and resulting changes. Distinguish observing, assisting and independently performing an authorized task. Protect employer and patient information; an academic portfolio does not automatically authorize publication. The placement supervisor and institution determine completion.',
 'A learner observes a code review or a clinical handover. The log records the learning objective and anonymized feedback, identifies observation as the role and avoids copying confidential source code or patient records into a public report.',
 'Draft a log entry with date, objective, activity, role, feedback, next action and supervisor confirmation field.',
 'Record only work actually undertaken. Use approved anonymized evidence, make the supervision level explicit and leave confirmation for the authorized supervisor. Do not self-sign institutional competencies.',
 'Which distinction should an internship log preserve?', ['Observed versus performed work and supervision level','Only the building’s colour','Assumed hours rather than actual attendance','Private identifiers copied for decoration'],'The evidence must show what the learner actually did and under what supervision.')]
CERTIFICATION = [L('Certification preparation and independent verification','Match preparation to the current certifier’s objectives.',
 'Professional certifications have their own issuing bodies, objective versions, eligibility, exam rules and renewal requirements. A university credit slot does not imply that an app can award the external credential. Verify the current provider page, map preparation to its objectives and practice using authorized material. Avoid leaked questions or claims of guaranteed passes. Record practical evidence as well as practice scores.',
 'A learner chooses a cloud credential only after checking that the college accepts it, then records the exam version and objective list. If the provider retires that exam, an old practice bank is not automatically applicable to the replacement.',
 'Prepare a comparison sheet for two institution-approved options using only provider information.',
 'Include issuing body, current objective version, prerequisites, fees from the provider, assessment format, renewal rules and college acceptance. Leave unverified items marked unresolved rather than inventing values.',
 'Who awards an external professional certification?', ['The authorized certification body after its requirements are met','Any revision app automatically','A student who checks a box','A textbook publisher merely by being cited'],'Preparation and credential issuance are different activities.')]

ARABIC = [L('Arabic introductions and simple questions','Use a short introduction and distinguish who, where and what questions.',
 'Arabic reading proceeds from right to left. In a simple introduction, أنا طالب means “I am a male student” and أنا طالبة means “I am a female student.” من asks who, أين asks where and ما can ask what. Pronunciation and grammatical agreement need oral practice with a teacher. A memorized phrase is not sufficient for interpreting clinical consent or safety-critical communication.',
 'أين المكتبة؟ asks where the library is. من المدرس؟ asks who the teacher is. Choose the question word for the information needed rather than substituting them interchangeably.',
 'Write a brief student introduction and a question asking where the hospital is.',
 'Use أنا طالب or أنا طالبة as appropriate, and أين المستشفى؟ for “Where is the hospital?” Have the instructor check pronunciation and writing.',
 'Which word asks where?', ['أين','من','أنا','نحن'],'أين is the location question word; من asks who.'),
L('Arabic healthcare vocabulary and communication limits','Recognize basic nouns while knowing when an interpreter is required.',
 'Basic vocabulary includes مستشفى (hospital), طبيب (male doctor), طبيبة (female doctor), ممرض (male nurse) and ممرضة (female nurse). Vocabulary practice supports learning but cannot establish clinical fluency. Use authorized professional language support when understanding affects care, consent or safety; do not pretend that a few phrases replace interpretation. Local workplace communication policies apply.',
 'A learner can identify a hospital sign but cannot reliably understand a detailed explanation. They state their language limit and request approved language support rather than guessing the patient’s meaning.',
 'Match the five nouns to meanings, then write a sentence explaining the boundary between vocabulary practice and clinical interpretation.',
 'Match each noun as listed. Boundary: recognizing terms is a learning step, while clinical interpretation requires sufficient competence and the institution’s authorized process.',
 'What should a learner do when language limits affect understanding of care?', ['Request authorized language support','Guess from a few familiar nouns','Pretend full fluency','Avoid documenting the communication need'],'Clear communication and appropriate interpretation are essential when meaning affects care.')]

PACKS={'arts':(HEC,ARTS),'natural-science':(HEC,NATURAL),'social-science':(HEC,SOCIAL),
       'pakistan':('https://na.gov.pk/en/downloads.php',PAKISTAN),'islamic':(HEC,ISLAMIC),
       'seerah':(FAST,[ISLAMIC[0]]),'internship':(PU,INTERNSHIP),'capstone':(PU,PROJECT),
       'capstone-1':(FAST,PROJECT[:1]),'capstone-2':(FAST,PROJECT[1:]),'certification':(FAST,CERTIFICATION),
       'arabic':(UHS_URL,ARABIC)}
for n in range(1,7): PACKS[f'quran-{n}']=(PU,QURAN)
for stage in ('ssc','hssc'):
    for part in (1,2): PACKS[f'{stage}-{part}-quran']=('https://mail.fbise.edu.pk/curriculum_model_paper.php',QURAN)
    PACKS[f'{stage}-1-islamic']=('https://mail.fbise.edu.pk/curriculum_model_paper.php',ISLAMIC)
    PACKS[f'{stage}-2-pakistan']=('https://mail.fbise.edu.pk/curriculum_model_paper.php',PAKISTAN)

# PERLS is longitudinal in the official portfolio. Repeated competencies remain
# longitudinal; these examples do not invent semester-specific official outcomes.
for n in range(1,9):
    selected = [COMMUNICATION,NURSING_ROLE] if n<=2 else (
        NURSING['nursing-ethics'][1] + NURSING['nursing-leadership'][1] if n<=5 else
        NURSING['nursing-research'][1] + NURSING['nursing-leadership'][1])
    PACKS[f'perls-{n}']=(UHS_URL+'#page=150',selected)
    clinical_key = ['nursing-fundamentals-1-lab','nursing-fundamentals-2-clinical','adult-health-1-clinical',
                    'adult-health-2-clinical','reproductive-health-clinical','mental-health-clinical',
                    'critical-care-clinical','oncology-palliative-clinical'][n-1]
    PACKS[f'compass-{n}']=(UHS_URL+'#page=161',NURSING[clinical_key][1])

EPC_CASES=[
 ('Clinical English: introductions and clarification','Introduce your student role and check what the speaker means.','A person uses a phrase you do not understand.','State your role, ask a neutral clarification and repeat back the understood meaning without adding a diagnosis.'),
 ('Clinical English: factual observation notes','Separate reported symptoms from observed findings.','A colleague writes “the patient is difficult” without describing the encounter.','Replace the label with actual observed behavior and attributed patient words; do not invent missing facts.'),
 ('Clinical English: teach-back','Check a learner’s understanding using an open prompt.','A person nods after receiving appointment instructions.','Ask them to explain the date, place and contact route in their own words; correct and recheck any misunderstanding.'),
 ('Clinical English: structured handover','Give a concise handover with a clear request.','A teaching case contains a new symptom, its onset and measured observations.','State the current concern, relevant background, actual findings and requested assessment; confirm the recipient understands.'),
 ('Clinical English: research summary','Summarize evidence without strengthening its conclusion.','A small observational study reports an association.','State the population, method and finding, then note that association alone does not establish causation or generalizability.'),
 ('Clinical English: case presentation and reflection','Present an anonymized case with limits and a learning action.','A supervised case discussion requires a short oral presentation.','Use only approved anonymized information, separate fact from interpretation, state supervision and identify one specific improvement for the next encounter.'),
]
for n,(title,objective,case,answer) in enumerate(EPC_CASES,1):
    PACKS[f'epc-{n}']=(UHS_URL,[L(title,objective,
      'Clear professional English identifies who did or said what, when it occurred and what response is needed. Use concise sentences, accurate terms and explicit uncertainty. Communication is assessed through meaning and response, not accent alone. Practice with a partner, ask for feedback and revise ambiguous wording. Clinical information must remain within approved educational and care channels.',
      case,'Write and role-play a four-sentence response to the case; have a partner explain what they understood.',answer,
      f'What is the best check of success in {title.lower()}?',
      ['The listener can accurately explain the intended meaning','The speaker uses the longest possible words','The speaker avoids all questions','The listener nods without clarification'],
      'Meaning must be understood accurately; appearance or length of speech alone does not demonstrate communication.')])

NURSING_ONLY_PACKS={'capstone':(UHS_URL,PROJECT+NURSING['nursing-research'][1]),
                    'internship':(UHS_URL,INTERNSHIP+NURSING['nursing-leadership'][1])}
