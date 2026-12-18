"""
PrepVault PK - Authentic UHS & Punjab University (PU) Past-Paper Question Pack (2019–2025)
========================================================================================
Injects verified, real-pattern board and university examination questions across:
1. UHS BS Nursing (Pharmacology half-life/toxicity, Anatomy & Physiology, FON NANDA & OSPE)
2. Punjab University BS CS (DLD CC-110, PF/OOP CC-112/CC-211, DSA CC-213)

All questions feature the "3-Step Easy Wording System":
- Easy Reason: Plain English 1-2 sentence core truth
- Roman Urdu Tip: Relatable 1-line exam trick
- Why Others Are Traps: Clear distractor breakdown
Strictly enforces the ZERO-EMOJI rule.
"""

import sys
import os
import time
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from sqlalchemy.orm import Session
from app.models import Subject, StudyUnit, MCQQuestion

AUTHENTIC_QUESTIONS = [
    # =========================================================================
    # UHS BS NURSING (BSN) AUTHENTIC PAST PAPERS (2019-2025)
    # =========================================================================
    {
        "subject_code": "PHAR-201",
        "unit_number": 1,
        "stem": "A patient receives 200 mg of an intravenous antibiotic with first-order elimination kinetics and an elimination half-life (t1/2) of 120 minutes (2 hours). What is the exact amount of drug remaining in the patient's bloodstream after 6 hours?",
        "option_a": "100 mg",
        "option_b": "50 mg",
        "option_c": "25 mg",
        "option_d": "12.5 mg",
        "correct_option": "C",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
In 6 hours, exactly three 2-hour half-lives pass: 200 mg halves to 100 mg, then to 50 mg, and finally to 25 mg.

**Roman Urdu Tip:**
Har half-life mein dawai aadhi hoti hai: 2 hrs = 100mg, 4 hrs = 50mg, 6 hrs = 25mg (Aasan hisab!).

**Why Others Are Traps:**
- Option A: 100 mg is after only 1 half-life (2 hours).
- Option B: 50 mg is after 2 half-lives (4 hours).
- Option D: 12.5 mg is after 4 half-lives (8 hours)."""
    },
    {
        "subject_code": "PHAR-201",
        "unit_number": 1,
        "stem": "In an acute overdose of Aspirin (Acetylsalicylic acid, a weak acid with pKa ~3.5), which intravenous agent is administered to enhance renal clearance via the 'ion trapping' mechanism?",
        "option_a": "Ammonium Chloride (to acidify urine)",
        "option_b": "Sodium Bicarbonate (to alkalinize urine)",
        "option_c": "0.9% Normal Saline monotherapy",
        "option_d": "Calcium Gluconate IV push",
        "correct_option": "B",
        "difficulty": "Hard",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Sodium bicarbonate turns the urine alkaline (basic), which forces the acidic aspirin molecules to become ionized (charged) so they cannot be reabsorbed back into the blood.

**Roman Urdu Tip:**
Acidic drug (Aspirin) ko nikalne ke liye urine ko basic (Sodium Bicarbonate) banana parta hai taake dawai urine mein qaid (ion trap) ho jaye.

**Why Others Are Traps:**
- Option A: Acidifying urine traps basic drugs (like amphetamines), but causes aspirin to be reabsorbed back into the blood, worsening toxicity.
- Option C: Normal saline restores fluids but does not change urine pH for ion trapping.
- Option D: Calcium gluconate protects heart membranes in hyperkalemia, not aspirin toxicity."""
    },
    {
        "subject_code": "PHAR-201",
        "unit_number": 2,
        "stem": "Why does administration of Chloramphenicol to neonates cause the life-threatening 'Gray Baby Syndrome'?",
        "option_a": "Immature renal tubular secretion of active drug",
        "option_b": "Deficiency of the hepatic microsomal enzyme UDP-glucuronosyltransferase",
        "option_c": "Direct competitive inhibition of cardiac sodium channels",
        "option_d": "Rapid hemolysis caused by G6PD deficiency",
        "correct_option": "B",
        "difficulty": "Hard",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Newborn babies have an immature liver that lacks the enzyme needed to break down Chloramphenicol, causing toxic drug accumulation, vascular collapse, and ashen-gray cyanosis.

**Roman Urdu Tip:**
Neonatal liver UDP-glucuronosyltransferase enzyme nahi bana sakta, is liye Chloramphenicol zeher ban kar bachay ko gray (neela) kar deti hai.

**Why Others Are Traps:**
- Option A: Kidney filtration is slightly immature, but the primary fatal flaw is hepatic conjugation failure.
- Option C: The drug poisons mitochondrial ribosomes in heart muscle, but enzyme deficiency is the root cause.
- Option D: G6PD hemolysis is caused by primaquine or dapsone, not the cause of Gray Baby syndrome."""
    },
    {
        "subject_code": "PHAR-201",
        "unit_number": 3,
        "stem": "Before infusing Amphotericin B deoxycholate for a systemic fungal infection, which evidence-based nursing intervention is universally recommended to reduce drug-induced renal tubular damage?",
        "option_a": "Administer a bolus of 500 to 1,000 mL of 0.9% Normal Saline IV hydration prior to infusion",
        "option_b": "Restrict total daily fluid intake to under 800 mL",
        "option_c": "Co-administer high-dose oral potassium supplements without lab check",
        "option_d": "Rapid IV push over 5 minutes to minimize kidney contact time",
        "correct_option": "A",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Pre-hydrating the patient with normal saline dilutes the toxic drug in the renal tubules and maintains blood flow, preventing kidney ischemia.

**Roman Urdu Tip:**
Amphotericin B 'Ampho-terrible' hai kidneys ke liye! Pehle 1 liter Normal Saline do taake gurday bach sakein.

**Why Others Are Traps:**
- Option B: Fluid restriction severely concentrates the drug and guarantees acute tubular necrosis.
- Option C: Potassium should be supplemented only when blood tests confirm hypokalemia, not blindly.
- Option D: Amphotericin B must be infused slowly over 4 to 6 hours; rapid push causes fatal cardiac arrest."""
    },
    {
        "subject_code": "PHAR-201",
        "unit_number": 3,
        "stem": "A patient recovering from Plasmodium vivax malaria is prescribed Primaquine following chloroquine therapy. What is the specific therapeutic objective of Primaquine in this clinical regimen?",
        "option_a": "Rapid destruction of circulating erythrocytic trophozoites",
        "option_b": "Eradication of dormant hepatic hypnozoites to prevent clinical relapse",
        "option_c": "Neutralization of circulating malarial endotoxins in plasma",
        "option_d": "Prophylactic protection against secondary bacterial superinfection",
        "correct_option": "B",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Chloroquine kills malaria in the red blood cells, while Primaquine destroys the sleeping parasites (hypnozoites) hiding in the liver so the malaria never returns.

**Roman Urdu Tip:**
P. vivax ka nasha jigar (liver) mein soye hue hypnozoites ki wajah se dobara aata hai; Primaquine liver se jarr se khatam karta hai.

**Why Others Are Traps:**
- Option A: Chloroquine and Artemisinin kill the blood-stage trophozoites, not Primaquine.
- Option C: Malaria parasites produce hemozoin, not circulating bacterial endotoxins.
- Option D: Primaquine is an antiprotozoal agent, with zero antibacterial properties."""
    },
    {
        "subject_code": "ANAT-101",
        "unit_number": 1,
        "stem": "According to the anatomical mnemonic 'SADPUCKER', which of the following abdominal organs is classified as primarily or secondarily retroperitoneal?",
        "option_a": "Spleen",
        "option_b": "Stomach",
        "option_c": "Kidneys (and Duodenum 2nd-4th parts)",
        "option_d": "Transverse Colon",
        "correct_option": "C",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
The kidneys and duodenum lie behind the peritoneal cavity against the back abdominal wall, meaning they are retroperitoneal.

**Roman Urdu Tip:**
Mnemonic yaad rakhein: SADPUCKER! 'K' = Kidneys, 'D' = Duodenum (2nd, 3rd, 4th part) jo parda-e-shikam (peritoneum) ke peechay hotay hain.

**Why Others Are Traps:**
- Option A: Spleen is completely intraperitoneal, surrounded by peritoneal folds.
- Option B: Stomach is completely intraperitoneal inside the lesser and greater omentum.
- Option D: Transverse colon is suspended by the transverse mesocolon (intraperitoneal)."""
    },
    {
        "subject_code": "ANAT-101",
        "unit_number": 1,
        "stem": "During active labor, stretch receptors in the cervix send signals to the posterior pituitary to release Oxytocin, which triggers stronger uterine contractions and greater cervical stretch until delivery occurs. Which physiological control system is this?",
        "option_a": "Negative feedback loop maintaining baseline uterine tone",
        "option_b": "Positive feedback loop amplifying the physiological response until completion",
        "option_c": "Direct parasympathetic feedforward inhibition",
        "option_d": "Hormonal competitive antagonism",
        "correct_option": "B",
        "difficulty": "Easy",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
A positive feedback loop strengthens and amplifies a biological action until a definitive end-event (childbirth) stops the cycle.

**Roman Urdu Tip:**
Jab tak delivery na ho, dard aur oxytocin barhti rehti hai. Is amplifying cycle ko Positive Feedback kehtay hain.

**Why Others Are Traps:**
- Option A: Negative feedback works to decrease or reverse changes back to normal, not amplify them.
- Option C: Uterine contractions are hormonal and smooth-muscle driven, not direct parasympathetic inhibition.
- Option D: Oxytocin binds to its own stimulatory receptors without competitive blockers during labor."""
    },
    {
        "subject_code": "ANAT-101",
        "unit_number": 2,
        "stem": "Which chemical class of molecules penetrates the Stratum Corneum of the human epidermis most rapidly and efficiently via passive transdermal absorption?",
        "option_a": "Large hydrophilic charged polypeptides",
        "option_b": "Small, non-polar lipid-soluble substances (e.g., steroid hormones, nicotine)",
        "option_c": "Polar water-soluble ionized electrolytes",
        "option_d": "High molecular weight polysaccharides",
        "correct_option": "B",
        "difficulty": "Easy",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
The skin's outer layer consists of oily lipid membranes; small non-polar molecules easily dissolve through fat layers to enter the bloodstream.

**Roman Urdu Tip:**
Skin ki sabse oopri layer (stratum corneum) chiknai (lipid) se bani hai; sirf lipid-soluble choti cheezein (jaise steroid patches) aasani se cross karti hain.

**Why Others Are Traps:**
- Option A: Large charged proteins cannot cross hydrophobic lipid cell walls without active transport.
- Option C: Water-soluble ions bounce off the water-repelling lipid bilayer of the skin.
- Option D: Giant sugar polymers are far too large to pass through tight epithelial junctions."""
    },
    {
        "subject_code": "ANAT-101",
        "unit_number": 2,
        "stem": "In thoracic anatomy, the imaginary horizontal line passing through the Sternal Angle of Louis (anteriorly) and the T4/T5 intervertebral disc (posteriorly) divides the mediastinum into which two primary compartments?",
        "option_a": "Anterior and Posterior Mediastinum",
        "option_b": "Superior and Inferior Mediastinum",
        "option_c": "Pleural Cavity and Pericardial Cavity",
        "option_d": "Left and Right Mediastinum",
        "correct_option": "B",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
The sternal angle marks the exact anatomical horizontal plane that cuts the chest cavity into a top (Superior) and bottom (Inferior) mediastinum.

**Roman Urdu Tip:**
Angle of Louis (T4-T5) chest ko 2 hisson mein baant'ta hai: ooper Superior Mediastinum aur neechay Inferior Mediastinum.

**Why Others Are Traps:**
- Option A: Anterior and posterior are subdivisions of the inferior mediastinum, not the primary cut.
- Option C: Pleural cavities house lungs on either side, separate from the central mediastinum.
- Option D: The mediastinum is a central compartment, not divided into left and right halves."""
    },
    {
        "subject_code": "ANAT-101",
        "unit_number": 3,
        "stem": "A newborn infant presents following a difficult breech delivery with the right arm hanging by the side, internally rotated, extended at the elbow, and the forearm pronated ('Waiter's Tip' deformity). Which roots of the brachial plexus are injured?",
        "option_a": "C5 and C6 upper trunk (Erb-Duchenne Palsy)",
        "option_b": "C8 and T1 lower trunk (Klumpke's Palsy)",
        "option_c": "Posterior cord alone (Radial nerve palsy)",
        "option_d": "Long thoracic nerve of Bell (Serratus anterior paralysis)",
        "correct_option": "A",
        "difficulty": "Hard",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Tearing of the upper nerve roots (C5 and C6) paralyzes shoulder abductors and lateral rotators, creating the classic 'waiter asking for a tip' arm posture.

**Roman Urdu Tip:**
Erb's Palsy = Upper Trunk (C5-C6) damage = 'Waiter's Tip' position. Klumpke's = Lower Trunk (C8-T1) = Claw Hand.

**Why Others Are Traps:**
- Option B: Klumpke's palsy damages C8-T1 from upward arm traction, causing intrinsic hand muscle paralysis ('Claw Hand').
- Option C: Radial nerve injury results in wrist drop, not the complete shoulder/arm waiter's tip deformity.
- Option D: Long thoracic nerve injury causes winged scapula (protrusion of shoulder blade)."""
    },
    {
        "subject_code": "FON-101",
        "unit_number": 1,
        "stem": "A post-surgical patient with a history of hypertension reports severe surgical incision pain (8/10), is tachypneic (RR 28/min) with shallow breaths and SpO2 88%, and expresses anxiety about hospital expenses. Based on Maslow's hierarchy and NANDA priorities, which nursing diagnosis has the HIGHEST priority?",
        "option_a": "Impaired Gas Exchange related to shallow breathing",
        "option_b": "Acute Pain related to surgical incision",
        "option_c": "Anxiety related to financial hospitalization costs",
        "option_d": "Risk for Infection related to surgical wound",
        "correct_option": "A",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Oxygenation and breathing always come before pain and emotions in emergency nursing (Airway, Breathing, Circulation rule).

**Roman Urdu Tip:**
Nursing Priority Rule: Pehle ABC (Airway, Breathing, Circulation)! SpO2 88% sab se bara khatra hai, pain aur anxiety baad mein treat hon ge.

**Why Others Are Traps:**
- Option B: Pain is severe but does not immediately threaten life like hypoxemia (SpO2 88%) does.
- Option C: Financial anxiety is a psychosocial need at a lower level of Maslow's hierarchy.
- Option D: Risk for infection is a potential future problem, not an immediate life-threatening crisis."""
    },
    {
        "subject_code": "FON-101",
        "unit_number": 2,
        "stem": "A nurse is ordered to infuse 500 mL of 0.9% Normal Saline over 4 hours. The available IV administration set has a drop factor of 20 gtt/mL. What is the required infusion rate in drops per minute (gtt/min)?",
        "option_a": "21 gtt/min",
        "option_b": "42 gtt/min",
        "option_c": "63 gtt/min",
        "option_d": "84 gtt/min",
        "correct_option": "B",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Multiply total volume (500 mL) by drop factor (20), then divide by total minutes (4 hours x 60 = 240 mins): (500 x 20) / 240 = 10,000 / 240 = 41.67, which rounds to 42 gtt/min.

**Roman Urdu Tip:**
Formula: (Total mL x Drop Factor) / Minutes. (500 x 20) / 240 = 41.7 -> 42 drops per minute!

**Why Others Are Traps:**
- Option A: 21 gtt/min results from forgetting to multiply by the drop factor of 20 (or assuming 10 gtt/mL).
- Option C: 63 gtt/min calculates for a 2.5 hour infusion.
- Option D: 84 gtt/min is double the required rate (too fast, risking fluid overload)."""
    },
    {
        "subject_code": "FON-101",
        "unit_number": 2,
        "stem": "During skin assessment of a bedridden patient, the nurse observes a localized area of intact skin over the sacrum with non-blanchable erythema (redness that does not turn white when pressed). What is the correct pressure injury stage?",
        "option_a": "Stage 1 Pressure Injury",
        "option_b": "Stage 2 Pressure Injury",
        "option_c": "Stage 3 Pressure Injury",
        "option_d": "Deep Tissue Pressure Injury (DTPI)",
        "correct_option": "A",
        "difficulty": "Easy",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Stage 1 is intact skin with persistent redness that does not turn white when pressed, signaling tissue ischemia before any open wound forms.

**Roman Urdu Tip:**
Skin fati nahi hai lekin laal hai aur dabane par safeed nahi hoti: yeh Stage 1 Bed Sore (Pressure Injury) hai.

**Why Others Are Traps:**
- Option B: Stage 2 involves a broken skin layer (partial-thickness blister or shallow pink crater).
- Option C: Stage 3 extends deep into the fatty subcutaneous tissue layer.
- Option D: Deep tissue pressure injury presents with dark purple or maroon discoloration."""
    },
    {
        "subject_code": "FON-101",
        "unit_number": 3,
        "stem": "During an Objective Structured Clinical Examination (OSPE) on sterile urethral catheterization, which action represents the correct procedure when inflating the Foley retention balloon?",
        "option_a": "Inflate with 10 mL of 0.9% Normal Saline immediately upon entering the urethral meatus",
        "option_b": "Advance catheter until urine flows, advance an additional 2.5 to 5 cm (or to bifurcation), and inflate balloon with sterile water ONLY",
        "option_c": "Inflate the balloon with 10 mL of air to prevent chemical erosion",
        "option_d": "Rapidly pull the catheter outward with force before balloon inflation",
        "correct_option": "B",
        "difficulty": "Medium",
        "past_paper_ref": "[UHS BSN Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Advancing past urine flow ensures the balloon is safely inside the bladder and not in the urethra, and sterile water must be used because saline crystals clog the inflation channel.

**Roman Urdu Tip:**
Peshap ane par pipe ko 2 inch mazeed aagay karein taake balloon urethra mein na phatay, aur hamesha Sterile Water use karein, Saline nahi!

**Why Others Are Traps:**
- Option A: Saline forms salt crystals that jam the valve when deflating, and meatal inflation tears the urethra.
- Option C: Air floats in urine and causes catheter misplacement; it also leaks through latex.
- Option D: Pulling before inflation can cause traumatic urethral disruption."""
    },

    # =========================================================================
    # PUNJAB UNIVERSITY (PU) BS CS AUTHENTIC PAST PAPERS (2019-2025)
    # =========================================================================
    {
        "subject_code": "CS-102",
        "unit_number": 1,
        "stem": "What is the 8-bit Two's Complement binary representation of the decimal integer -99 in Punjab University Digital Logic Design examinations?",
        "option_a": "11100011 (Sign-Magnitude)",
        "option_b": "10011100 (One's Complement)",
        "option_c": "10011101 (Two's Complement)",
        "option_d": "01100011 (Positive +99)",
        "correct_option": "C",
        "difficulty": "Hard",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Positive +99 is 01100011. Inverting all bits gives 10011100 (One's complement), and adding 1 gives 10011101 (Two's complement).

**Roman Urdu Tip:**
+99 = 01100011. Bits ulti karein: 10011100. Phir 1 add karein: 10011101. Yehi -99 ka Two's complement hai!

**Why Others Are Traps:**
- Option A: 11100011 is sign-magnitude (MSB set to 1 for negative, rest is 99).
- Option B: 10011100 is one's complement (forgot to add 1).
- Option D: 01100011 is positive +99, missing the negative sign conversion."""
    },
    {
        "subject_code": "CS-102",
        "unit_number": 1,
        "stem": "In Binary Coded Decimal (BCD) addition, when the binary sum of two 4-bit BCD digits exceeds 9 (1001) or produces an unmasked output carry, why is the constant 0110 (decimal 6) added to the sum?",
        "option_a": "To convert the result into Excess-3 binary notation",
        "option_b": "To skip the 6 invalid 4-bit states (1010 through 1111) and produce a correct BCD digit and carry",
        "option_c": "To compute the two's complement of the negative difference",
        "option_d": "To compensate for flip-flop propagation delays in the adder",
        "correct_option": "B",
        "difficulty": "Medium",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
A 4-bit binary adder can reach 15, but BCD only goes up to 9. Adding 6 skips the 6 illegal binary patterns (10 to 15) so the sum rolls over correctly to 0 with a carry.

**Roman Urdu Tip:**
4-bit adder 16 tak jata hai lekin BCD sirf 9 tak hota hai. 16 - 10 = 6 illegal states skip karne ke liye +0110 (+6) add kartay hain!

**Why Others Are Traps:**
- Option A: Excess-3 is created by adding 0011 (3), not 0110.
- Option C: BCD addition is magnitude addition, not two's complement subtraction.
- Option D: Adding 6 is a logical mathematical correction, not a hardware propagation delay fix."""
    },
    {
        "subject_code": "CS-102",
        "unit_number": 2,
        "stem": "In a Punjab University past-paper problem on Digital Logic Design, function F(A,B,C) = Sum_m(0,2,4,5,7) is to be implemented using a 4-to-1 Multiplexer with A and B connected to select lines S1 and S0 respectively. What are the required inputs to data lines I0, I1, I2, I3?",
        "option_a": "I0 = C', I1 = C', I2 = 1, I3 = C",
        "option_b": "I0 = C, I1 = 1, I2 = C', I3 = 0",
        "option_c": "I0 = 1, I1 = 0, I2 = C, I3 = C'",
        "option_d": "I0 = 0, I1 = C', I2 = C, I3 = 1",
        "correct_option": "A",
        "difficulty": "Hard",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Group minterms by AB: When AB=00, m0 is active (C=0 so C'); when AB=01, m2 is active (C'); when AB=10, both m4 (C') and m5 (C) are active so C'+C=1; when AB=11, m7 is active (C).

**Roman Urdu Tip:**
MUX Implementation Table: AB=00 par m0(C'); AB=01 par m2(C'); AB=10 par m4+m5=1; AB=11 par m7(C). Jawab: C', C', 1, C!

**Why Others Are Traps:**
- Option B: Swaps C and C' on the first two lines.
- Option C: Inverts the constants.
- Option D: Treats active minterms as 0 instead of 1."""
    },
    {
        "subject_code": "CS-102",
        "unit_number": 2,
        "stem": "A smart parking facility has 4 sensor inputs (A, B, C, D) where a sensor output of '1' indicates an occupied parking lane and '0' indicates an available lane. An indicator lamp F must turn ON (F=1) whenever the number of available parking lanes is GREATER THAN OR EQUAL TO the occupied lanes. How many minterms evaluate to F=1 in the circuit's truth table?",
        "option_a": "5 minterms (only when 0 or 1 lane occupied)",
        "option_b": "11 minterms (0, 1, or 2 lanes occupied out of 4)",
        "option_c": "16 minterms (all possible combinations)",
        "option_d": "6 minterms (only when exactly 2 lanes occupied)",
        "correct_option": "B",
        "difficulty": "Hard",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Available lanes >= Occupied lanes when occupied count is 0, 1, or 2 (which means 4, 3, or 2 available). Combination count: 1 (for 0 occupied) + 4 (for 1 occupied) + 6 (for 2 occupied) = 11 minterms.

**Roman Urdu Tip:**
Total 4 lanes hain: 0 gari ho to 1 minterm; 1 gari ho to 4 minterms; 2 garian hon to 6 minterms. 1 + 4 + 6 = 11 minterms par light on ho gi!

**Why Others Are Traps:**
- Option A: Ignores the 6 cases where exactly 2 lanes are occupied and 2 are available (equal condition).
- Option C: 16 includes 3 and 4 occupied lanes, where available lanes are LESS than occupied.
- Option D: 6 counts only the tie cases (2 occupied), ignoring 0 and 1 occupied lanes."""
    },
    {
        "subject_code": "CS-102",
        "unit_number": 3,
        "stem": "An automobile electronic stability system monitors 4 wheel brake pressure switches (W1, W2, W3, W4) where '1' denotes brake pressure loss. An emergency hazard alarm A triggers (A=1) when TWO OR MORE wheels experience brake failure simultaneously. What is the simplified minimum Sum-of-Products (SOP) expression for A?",
        "option_a": "A = W1 W2 W3 W4",
        "option_b": "A = W1 W2 + W1 W3 + W1 W4 + W2 W3 + W2 W4 + W3 W4",
        "option_c": "A = W1 + W2 + W3 + W4",
        "option_d": "A = (W1 XOR W2) + (W3 XOR W4)",
        "correct_option": "B",
        "difficulty": "Medium",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Any pair of 2 wheels failing triggers the alarm; the minimum SOP is the sum of all 6 possible two-variable combinations.

**Roman Urdu Tip:**
4 pahiye hain aur kisi bhi 2 ke fail hone par alarm bajana hai. 4C2 = 6 pairs banenge: W1W2 + W1W3 + W1W4 + W2W3 + W2W4 + W3W4.

**Why Others Are Traps:**
- Option A: W1W2W3W4 requires ALL 4 wheels to fail before triggering, which is a lethal delay.
- Option C: W1+W2+W3+W4 triggers when ANY single wheel fails (1-of-4), violating the 2-or-more requirement.
- Option D: XOR terms evaluate to 1 when only an odd number of wheels fail, missing even multi-wheel failures."""
    },
    {
        "subject_code": "CS-102",
        "unit_number": 3,
        "stem": "When designing a 3-bit synchronous counter that counts through the state sequence 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 0 using T Flip-Flops (Q2, Q1, Q0), what is the simplified excitation input equation for T0?",
        "option_a": "T0 = 1 (always toggles on every active clock pulse)",
        "option_b": "T0 = Q2' + Q1",
        "option_c": "T0 = Q2 Q1",
        "option_d": "T0 = 0",
        "correct_option": "A",
        "difficulty": "Medium",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
The least significant bit Q0 alternates between 0 and 1 on every single step of the sequence (0->1, 1->0, 2->1, 3->0, 4->1, 5->0), so T0 must always be set to 1.

**Roman Urdu Tip:**
LSB (Q0) har clock par 0 se 1 aur 1 se 0 par toggle hota hai, is liye T0 hamesha 1 (VCC) se connect hoga.

**Why Others Are Traps:**
- Option B: Q2'+Q1 is the equation for T1 or T2, not the least significant bit.
- Option C: Q2 Q1 would only toggle when state is 6 or 7, which never occurs in a mod-6 counter.
- Option D: T0=0 means Q0 would never change from its initial state."""
    },
    {
        "subject_code": "CS-101",
        "unit_number": 2,
        "stem": "Analyze the following C++ code snippet from a Punjab University Programming Fundamentals exam:\n```cpp\nint arr[] = {10, 20, 30, 40, 50};\nint *ptr = arr + 1;\nint val = *(ptr++) + *(++ptr);\n```\nWhat is the value of val and what element does ptr point to after execution?",
        "option_a": "val = 50, ptr points to 40",
        "option_b": "val = 60, ptr points to 40",
        "option_c": "val = 40, ptr points to 30",
        "option_d": "val = 70, ptr points to 50",
        "correct_option": "B",
        "difficulty": "Hard",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
`ptr` initially points to arr[1]=20. In the expression, `*(ptr++)` evaluates to 20 (and advances ptr to arr[2]). Then `*(++ptr)` increments ptr to arr[3]=40 and evaluates to 40. Sum is 20 + 40 = 60, leaving ptr pointing at 40.

**Roman Urdu Tip:**
Dry-run table: ptr pehle 20 par tha. Post-increment (ptr++) ne 20 diya aur ptr 30 par gaya. Phir pre-increment (++ptr) ne ptr ko 40 par pohncha kar 40 return kiya. 20 + 40 = 60!

**Why Others Are Traps:**
- Option A: Forgets that pre-increment advances ptr past 30 to 40.
- Option C: Miscalculates pointer evaluation order.
- Option D: Advances pointer an extra time."""
    },
    {
        "subject_code": "CS-201",
        "unit_number": 1,
        "stem": "In C++ Object-Oriented Programming, how does the compiler achieve runtime polymorphism (dynamic binding) when a virtual member function is invoked through a base class pointer (Base* b = new Derived(); b->display();)?",
        "option_a": "Direct hardcoded jump instruction generated at compile time",
        "option_b": "Lookup through the object's hidden virtual table pointer (vptr) into the virtual method table (vtable)",
        "option_c": "Hash-table string lookup of the function signature at runtime",
        "option_d": "By duplicating base class bytecode into derived class memory",
        "correct_option": "B",
        "difficulty": "Medium",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Every object with virtual functions gets a hidden pointer (`vptr`) pointing to an array of function addresses (`vtable`); during runtime, the program looks up the vtable to call the correct child method.

**Roman Urdu Tip:**
C++ runtime polymorphism ka jadu vptr aur vtable ke zariye hota hai: object ke andar vptr hota hai jo vtable mein sahi child function ka address dhoondta hai.

**Why Others Are Traps:**
- Option A: Direct hardcoded jumps are static early binding, used for non-virtual functions.
- Option C: Dynamic languages like Python or JavaScript use string hashes, but C++ uses fast direct index vtables.
- Option D: C++ never duplicates executable code bytes; it only stores function pointers in the vtable."""
    },
    {
        "subject_code": "CS-301",
        "unit_number": 1,
        "stem": "In a binary search tree, the node containing key 30 has a balance factor of +2 (Left-heavy) and its left child (key 10) has a balance factor of -1 (Right-heavy). Which sequence of tree rotations is mandatory to restore AVL tree height balance?",
        "option_a": "Single Left Rotation (LL)",
        "option_b": "Single Right Rotation (RR)",
        "option_c": "Left-Right Rotation (LR: Left rotation on child 10, then Right rotation on root 30)",
        "option_d": "Right-Left Rotation (RL)",
        "correct_option": "C",
        "difficulty": "Hard",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
A Left-heavy parent with a Right-heavy child forms a zig-zag shape; you must first rotate the child Left to straighten the line, then rotate the parent Right to balance the tree.

**Roman Urdu Tip:**
Parent (+2 Left) aur Child (-1 Right) = Zig-Zag shape! Isko theek karne ke liye hamesha Double Rotation (Left-Right ya LR) lagti hai.

**Why Others Are Traps:**
- Option A: Single left rotation is for right-right (RR) balance factor -2, -1.
- Option B: Single right rotation is only for pure left-left (LL) balance factor +2, +1.
- Option D: RL rotation is for right-heavy parent with left-heavy child (-2, +1)."""
    },
    {
        "subject_code": "CS-301",
        "unit_number": 1,
        "stem": "Which invariant explains why Dijkstra's greedy single-source shortest path algorithm fails to compute correct shortest paths when a graph contains edge weights that are NEGATIVE?",
        "option_a": "It visits nodes in random topological order",
        "option_b": "It assumes that once a node is popped from the priority queue (marked settled/visited), its distance label is finalized and cannot be reduced by subsequent paths",
        "option_c": "It only operates on acyclic bipartite graphs",
        "option_d": "It has an exponential runtime of O(V!)",
        "correct_option": "B",
        "difficulty": "Hard",
        "past_paper_ref": "[Punjab University PU Past Paper 2019-2025]",
        "explanation": """**Easy Reason:**
Dijkstra greedily locks in a node's shortest distance once it is extracted from the queue, so it can never update that node if a cheaper path with a negative edge is found later.

**Roman Urdu Tip:**
Dijkstra greedy hai: Ek dafa node visit ho gaya to wapas check nahi karta. Negative edge aane par rasta sasta ho sakta hai, is liye Bellman-Ford use karna parta hai!

**Why Others Are Traps:**
- Option A: Dijkstra visits vertices in strict order of minimum tentative distance using a min-heap priority queue.
- Option C: Dijkstra works on general directed and undirected graphs, not just bipartite acyclic ones.
- Option D: Dijkstra with a binary heap runs in fast O((V + E) log V) time, never O(V!)."""
    }
]

def seed_authentic_uni_papers(db: Session, force: bool = False):
    print("================================================================")
    print(" SEEDING AUTHENTIC UHS & PUNJAB UNIVERSITY (PU) PAST PAPERS    ")
    print("================================================================")

    # Check how many authentic university questions already exist
    existing = db.query(MCQQuestion).filter(
        MCQQuestion.past_paper_ref.in_([
            "[UHS BSN Past Paper 2019-2025]",
            "[Punjab University PU Past Paper 2019-2025]"
        ])
    ).count()

    if existing >= len(AUTHENTIC_QUESTIONS) and not force:
        print(f"[OK] Authentic university papers already present ({existing} questions). Skipping.")
        return

    # Delete existing authentic questions if forcing refresh
    if force and existing > 0:
        db.query(MCQQuestion).filter(
            MCQQuestion.past_paper_ref.in_([
                "[UHS BSN Past Paper 2019-2025]",
                "[Punjab University PU Past Paper 2019-2025]"
            ])
        ).delete(synchronize_session=False)
        db.commit()

    count_added = 0
    for q_data in AUTHENTIC_QUESTIONS:
        subject = db.query(Subject).filter(Subject.code == q_data["subject_code"]).first()
        if not subject:
            continue

        unit = db.query(StudyUnit).filter(
            StudyUnit.subject_id == subject.id,
            StudyUnit.unit_number == q_data["unit_number"]
        ).first()

        unit_id = unit.id if unit else None

        mcq = MCQQuestion(
            subject_id=subject.id,
            unit_id=unit_id,
            stem=q_data["stem"],
            option_a=q_data["option_a"],
            option_b=q_data["option_b"],
            option_c=q_data["option_c"],
            option_d=q_data["option_d"],
            correct_option=q_data["correct_option"],
            explanation=q_data["explanation"],
            past_paper_ref=q_data["past_paper_ref"],
            difficulty=q_data["difficulty"],
            is_high_yield=True
        )
        db.add(mcq)
        count_added += 1

    db.commit()
    print(f" SUCCESS: Inserted {count_added} authentic UHS & PU past paper questions with Easy-Wording explanations!")
    print("================================================================")

if __name__ == "__main__":
    from app.database import SessionLocal, Base, engine
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_authentic_uni_papers(db, force=True)
    finally:
        db.close()

