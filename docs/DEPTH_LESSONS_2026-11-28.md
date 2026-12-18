# Original supplementary workshop lessons

Clinical entries are review drafts. Original examples and rubrics are not official exam papers.

# Stoichiometry workshop: purity, limiting reagent and actual yield

Status: Published supplement

Mapped subject keys: ssc-2-chemistry, hssc-1-chemistry, mdcat-chemistry, ecat-chemistry

## Objective
Track a reaction from an impure sample through a limiting reagent to measured yield.

## Before you start
You need a balanced equation, the chemical identities and compatible units. Coefficients compare amounts in moles, not arbitrary masses. First remove inert impurity from the starting mass; then convert each reactive ingredient into moles. Compare n/coefficient to identify the limiting reactant. Use that reactant to calculate the theoretical product amount. Only then apply percentage yield. These three corrections answer different questions: purity describes the feed, limiting reagent describes available reaction partners, and yield describes recovered product.

## Build an audit trail
Write one line per conversion with units. Keep extra digits until the last line. Check the unused reactant separately: it cannot be negative. A yield above 100% suggests a measurement, drying or purity issue; it is not evidence that atoms were created. The model assumes the stated reaction and no competing reaction. If the question gives a measured product, divide actual by theoretical yield, not the other way round.

## Worked example
Original case: 10.0 g of a sample is 80.0% CaCO3 by mass. It decomposes completely by CaCO3 → CaO + CO2. Use supplied molar masses 100, 56 and 44 g/mol. Reactive carbonate = 8.00 g = 0.0800 mol. Theoretical CaO = 0.0800 × 56 = 4.48 g. At 75.0% recovery, collected CaO = 3.36 g. Theoretical CO2 = 3.52 g; 4.48 + 3.52 = 8.00 g, closing the reactive mass balance. The 2.00 g inert material is separate.

## Independent practice
A 20.0 g sample is 60.0% CaCO3. Using the same masses, calculate theoretical CaO, CaO at 80.0% recovery and mass of inert material. Explain why multiplying 20.0 g directly by 80% is wrong.

## Answer and rubric
Reactive mass = 12.0 g; n = 0.120 mol; theoretical CaO = 6.72 g; collected CaO = 5.376 g (5.38 g to three significant figures); inert mass = 8.00 g. Recovery acts on theoretical product, not total feed. Rubric /10: purity 2, mole conversion 2, product ratio 2, recovery 2, interpretation 2.

## MCQ
For the worked 10.0 g sample, which mass is the theoretical CaO yield?
A. 4.48 g
B. 8.00 g
C. 3.36 g
D. 10.0 g

Answer: A. 4.48 g follows the 1:1 mole ratio and CaO molar mass. 8.00 g is pure reactant, 3.36 g is recovered product, and 10.0 g includes inert material.

[Supporting reading](https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry)

# Electric fields workshop: potential, energy and signs

Status: Published supplement

Mapped subject keys: hssc-2-physics, net-physics, ecat-physics, mdcat-physics, physics

## Objective
Connect field direction to potential change and energy without confusing charge sign.

## Separate three quantities
Potential V is potential energy per unit charge, not force. For a charge q moving from A to B, ΔU=q(VB−VA). Work done by the electric field is −ΔU. In a uniform field, potential falls along the field direction. Along a straight displacement d parallel to the field, ΔV=−Ed; for an angle use the parallel component. Volts per metre and newtons per coulomb are equivalent field units.

## Sign decisions before arithmetic
Draw the field arrow, choose the starting and finishing points, and determine ΔV. Only then multiply by q. A negative charge reverses the sign of the energy change but does not reverse the potential difference between the same points. If only the electric force does work, ΔK=−ΔU. If another agent moves the charge slowly, its work accounts for the energy change instead. The uniform-field approximation excludes edge effects near finite plates.

## Worked example
Let a uniform field be 200 N/C toward +x. A charge moves 0.030 m toward +x: ΔV=−6.0 V. For q=+2.0 μC, ΔU=−12 μJ and field work is +12 μJ. For q=−2.0 μC over the same displacement, ΔU=+12 μJ and field work is −12 μJ. The geometry is unchanged; only the charge sign changes.

## Independent practice
In a 100 N/C field toward +x, a +3.0 μC charge moves 0.020 m toward −x. Find ΔV, ΔU and field work. State what happens to kinetic energy if no other force does work.

## Answer and rubric
ΔV=+2.0 V, ΔU=+6.0 μJ, field work=−6.0 μJ. Kinetic energy decreases by 6.0 μJ if the trajectory is possible with sufficient initial energy. Rubric /10: direction 2, potential 2, energy 2, work 2, condition 2.

## MCQ
A negative charge moves to a higher electric potential. What happens to its electric potential energy?
A. It equals the field magnitude
B. It must remain zero
C. It decreases
D. It increases for every charge

Answer: C. ΔU=qΔV is negative when q is negative and ΔV positive. Potential alone does not determine the sign of energy change; field magnitude has different units.

[Supporting reading](https://openstax.org/books/college-physics-2e/pages/19-2-electric-potential-in-a-uniform-electric-field)

# Functions workshop: domain, composition and reverse operations

Status: Published supplement

Mapped subject keys: ssc-1-math, ssc-2-math, hssc-1-math, net-math, ecat-math, math-deficiency-1, reasoning-1

## Objective
State domains and distinguish an inverse function from a reciprocal.

## Meaning before manipulation
A function assigns one output to each allowed input. The domain is part of its definition. A denominator cannot be zero over the real numbers; an even-root radicand cannot be negative. Composition f(g(x)) means evaluate the inside rule first, and ensure its output is in the outside rule's domain. This can impose an extra restriction beyond the domain of g alone.

## Reversing a rule
For an inverse, interchange input and output and solve, then check both compositions on their proper domains. A function must be one-to-one on the chosen domain to have a single-valued inverse. Squaring on all real numbers loses the sign, so it is not one-to-one. Restricting to nonnegative inputs allows the nonnegative square-root inverse. The reciprocal 1/f(x) does not undo the mapping; it divides one by the output. Cancelling algebraic factors does not restore an input excluded from the original expression.

## Worked example
Take f(x)=2x+3 and g(x)=1/(x−1). Then f(g(x))=2/(x−1)+3, with x≠1. But g(f(x))=1/(2x+2), with x≠−1. The inverse of f is (x−3)/2; its reciprocal is 1/(2x+3), a different rule. For x=5, f(5)=13 and f⁻¹(13)=5.

## Independent practice
Let h(x)=3x−6. Find h⁻¹(x), check h⁻¹(h(4)), and state the excluded input for 1/h(x). Explain why the exclusions differ.

## Answer and rubric
h⁻¹(x)=(x+6)/3; h(4)=6 and h⁻¹(6)=4. The reciprocal excludes x=2 because its denominator vanishes. The inverse has domain all real numbers since h takes every real output exactly once. Rubric /10: solving 3, composition 2, reciprocal domain 3, explanation 2.

## MCQ
Which expression is the inverse function of h(x)=3x−6?
A. (x+6)/3
B. 1/(3x−6)
C. 3x+6
D. (x−6)/3

Answer: A. Undo subtraction by adding 6, then undo multiplication by dividing by 3. The reciprocal divides by the output; the other rules fail the composition check.

[Supporting reading](https://openstax.org/books/algebra-and-trigonometry-2e/pages/3-3-rates-of-change-and-behavior-of-graphs)

# Membrane transport workshop: prediction, controls and evidence

Status: Published supplement

Mapped subject keys: ssc-1-biology, hssc-1-biology, mdcat-biology, ecat-biology, pnc-foundation-science

## Objective
Explain selective permeability and design a controlled osmosis comparison.

## Mechanism
Diffusion is net movement down a concentration gradient arising from molecular motion. At equilibrium molecules still move, but there is no net transfer between equivalent regions. A membrane changes which substances can cross and how quickly. Water can cross through the lipid bilayer and through water channels. Osmosis concerns net water movement across a selectively permeable membrane; it is not the movement of all solute particles. Predicting a living cell's response requires knowing which solutes effectively remain outside or inside and whether the cell has a wall.

## From explanation to experiment
For a potato-cylinder investigation, compare initial and final mass as a percentage of initial mass. Keep cylinder size, temperature, exposure time, solution volume and blotting procedure consistent. Use several cylinders per condition. A mass change is evidence about net water movement, not a direct count of molecules. A near-zero mean change does not show that water stopped crossing; it can indicate balanced movement. Tissue damage, evaporation and inconsistent blotting can confound results.

## Worked example
Cylinder A changes from 2.00 g to 2.20 g: percentage change = (0.20/2.00)×100 = +10%. Cylinder B changes from 3.00 g to 2.70 g: −10%. Comparing raw changes alone would exaggerate B because it started larger. In a controlled experiment, A is consistent with net water entry and B with net water loss.

## Independent practice
A cylinder changes from 2.50 g to 2.35 g. Calculate percentage change, interpret its sign and list two controls plus one reason for repeating the measurement.

## Answer and rubric
Change = −0.15 g, or −6.0%. Under the stated controls this is consistent with net water loss. Control immersion time and blotting method (also size/temperature). Repeats reveal variation and reduce dependence on an unusual specimen. Rubric /10: calculation 3, mechanism 3, controls 2, repeats 2.

## MCQ
At osmotic equilibrium, which statement is most accurate?
A. Only solute crosses
B. The membrane loses selectivity necessarily
C. Water moves both ways with no net movement
D. All water molecules stop

Answer: C. Equilibrium is dynamic. Equal opposing transfer can produce no net change without stopping molecular motion or destroying membrane selectivity.

[Supporting reading](https://openstax.org/books/biology-2e/pages/5-2-passive-transport)

# Programming workshop: input contracts and boundary tests

Status: Published supplement

Mapped subject keys: programming, programming-c, programming-c-lab, hssc-1-computer-science, hssc-2-computer-science, ecat-computer-science

## Objective
Separate parsing, domain validation and computation with observable failure behavior.

## Three stages
Parsing turns a representation into a value. Domain validation asks whether that value is allowed. Computation assumes the contract has been met. The text "twelve" fails integer parsing; the integer −12 may parse correctly but fail a nonnegative-age contract. Neither should silently become zero. Choose a documented failure response, such as a specific exception or a validation result. Keep user-interface messages separate from the calculation so the same function can be tested without typing into a terminal.

## Boundary reasoning
For a mark allowed from 0 through 100, test −1, 0, 1, 99, 100 and 101, plus malformed text. Include ordinary valid values and failure cases. Tests establish behavior for selected inputs; they do not prove every property. Catch only failures you can handle, and avoid a broad catch that hides programming defects. In C, inspect conversion return values and array bounds. The Python example below is comparative pseudolab material for C students: it is not C syntax.

## Worked example
```python
def parse_mark(text):
    mark = int(text)  # ValueError for malformed integer text
    if not 0 <= mark <= 100:
        raise ValueError("mark must be from 0 to 100")
    return mark
```
"0" and "100" succeed. "101", "-1" and "abc" fail. "3.5" is intentionally rejected under an integer-mark contract. Whitespace accepted by int does not change that domain contract.

## Independent practice
Design a test table for a whole-number quantity restricted to 1 through 20. Include both edges, outside neighbors and malformed input. Explain why silently returning 1 on error is misleading.

## Answer and rubric
Accept 1, 2, 19 and 20; reject 0, 21 and "abc". Also check "2.5" under the integer-only contract. Silent fallback invents a valid order quantity and hides the invalid request. Rubric /10: valid edges 3, invalid edges 3, parse failure 2, error reasoning 2.

## MCQ
Which input parses as an integer but violates a 0–100 mark contract?
A. "3.5"
B. "zero"
C. "101"
D. "abc"

Answer: C. 101 is an integer outside the allowed interval. The other strings fail integer parsing. Parsing success is not the same as domain validity.

[Supporting reading](https://docs.python.org/3/tutorial/errors.html)

# Transactions workshop: inventory races and atomic updates

Status: Published supplement

Mapped subject keys: databases, advanced-databases, databases-lab

## Objective
Explain a read-then-write race and design an atomic inventory decrement.

## A concrete race
Suppose one item remains. Two requests each read stock=1 and both decide they can sell one. If each later writes stock=0 and creates an order, two orders have been accepted for one item. A transaction groups operations, but its isolation behavior and the chosen statements still matter. A prior SELECT is not a reservation by itself.

## Put the condition at the write
An update that decreases stock only where stock>=requested performs the decision with the write. Inspect the affected row count or returned row. Zero rows means no matching available inventory, so do not create a successful order. Keep the successful inventory change and order creation in one transaction; roll back both on failure. Validate that requested is positive. Preventing stock below zero is useful but does not alone prevent duplicate orders from repeated client submissions. A unique request identifier can support idempotency. Serializable transactions can abort conflicting work; applications must handle the documented failure and retry the whole transaction appropriately.

## Worked example
In a PostgreSQL teaching transaction:
```sql
UPDATE inventory
SET stock = stock - 1
WHERE item_id = 7 AND stock >= 1
RETURNING stock;
```
Create the order only if this returns a row, and commit both changes together. With stock initially 1, competing decrements cannot both successfully consume one unit under the conditional update. Test the complete order workflow using two sessions, not just a sequential demonstration.

## Independent practice
List expected outcomes for stock=0, stock=1 and requested=0. Explain what should happen if order insertion fails after the decrement.

## Answer and rubric
Stock=0: no successful decrement/order. Stock=1 with requested=1: one successful order. requested=0: reject before execution as invalid. Order insertion failure: roll back the decrement in the same transaction. Rubric /10: boundaries 4, validation 2, atomic rollback 4.

## MCQ
Why must inventory decrement and order creation share a transaction?
A. To remove the need to validate quantity
B. So a failed order can roll back its inventory change
C. To guarantee every request succeeds
D. To replace all constraints

Answer: B. The transaction keeps related changes atomic. It does not promise success, replace constraints or make invalid quantities meaningful.

[Supporting reading](https://www.postgresql.org/docs/current/transaction-iso.html)

# Evidence workshop: denominators, absolute change and relative change

Status: Published supplement

Mapped subject keys: statistics, hssc-1-statistics, hssc-2-statistics, ecat-statistics, reasoning-2, nursing-research, epidemiology, pnc-foundation-evidence

## Objective
Compare rates fairly and distinguish percentage points from relative percent change.

## Define the population
A count needs context. Twelve events among 100 observations differ from twelve among 1,000. Specify who was eligible, the observation period and what counts as an event. Calculate proportion as events divided by eligible observations. Avoid comparing rates with incompatible definitions or follow-up periods. A descriptive comparison does not alone establish that an intervention caused the difference.

## Two different changes
If a proportion changes from 20% to 10%, the absolute decrease is 10 percentage points, while the relative decrease is (20−10)/20=50%. The baseline belongs in the denominator of relative change. A relative comparison can sound large when baseline frequency is small, so report both original counts and absolute change. If baseline is zero, the usual relative percentage change is undefined. Sampling variation, selection and missing observations can change interpretation; arithmetic correctness does not remove those limitations.

## Worked example
In an invented tutoring comparison, group A has 12 non-submissions among 80 learners; group B has 6 among 100. Rates are 15% and 6%. B is 9 percentage points lower and 60% lower relative to A. This does not prove the tutor caused improvement: groups may differ at baseline and were not described as randomized.

## Independent practice
A training cohort changes from 8 late submissions among 40 learners to 3 among 50. Calculate both rates, percentage-point reduction and relative reduction. Give one reason a causal claim is premature.

## Answer and rubric
Rates 20% and 6%; absolute reduction 14 percentage points; relative reduction 14/20=70%. Different learners or changed assessment rules could explain part of the difference. Rubric /10: rates 4, absolute 2, relative 2, limitation 2.

## MCQ
A rate falls from 5% to 4%. What is its absolute decrease?
A. 20 percentage points
B. 80 percentage points
C. 1 event regardless of sample size
D. 1 percentage point

Answer: D. 5−4=1 percentage point. The relative decrease is 1/5=20%. Counts cannot be recovered without denominators.

[Supporting reading](https://openstax.org/books/introductory-statistics-2e/pages/1-3-frequency-frequency-tables-and-levels-of-measurement)

# Reading workshop: inference, evidence and restrained summaries

Status: Published supplement

Mapped subject keys: english, writing, net-english, ecat-english, mdcat-english, ssc-1-english, ssc-2-english, hssc-1-english, hssc-2-english, pnc-foundation-communication

## Objective
Support an inference with text while separating it from an unsupported claim.

## Read for relationships
Identify who acts, what changes, and any limitation. Words such as although, because and therefore link propositions in different ways: contrast is not a cause, and sequence is not proof of cause. A summary keeps the main claim and essential qualification, using your own phrasing. Removing a limitation can make a short summary less accurate even if every remaining word appears in the passage.

## Test each answer
For a comprehension question, identify the exact evidence that supports the proposed answer. An inference goes beyond a literal restatement but must be justified by the text. An answer can be plausible in life and still unsupported by the passage. Watch quantifiers: some is weaker than all; may is weaker than must. A topic sentence states the paragraph's focus; supporting sentences develop it rather than introducing unrelated facts. In extended writing, evidence supports a claim, and an explanation connects that evidence to the claim.

## Worked example
Original passage: "The college opened its library for two extra evening hours. Evening visits rose during the next month. The college did not measure examination results, and the new timetable was advertised at the same time." Supported: evening attendance rose after the changes. Unsupported: longer hours caused better exam marks. Advertising is a possible competing explanation for attendance, not proof that hours had no effect.

## Independent practice
Write a summary of the passage in at most 30 words. Then identify one supported observation and one unsupported causal claim.

## Answer and rubric
Example: "Evening library visits rose after longer opening hours and publicity, but examination results were not measured." Observation: visits increased. Unsupported: the new hours improved examination marks. Rubric /10: central observation 3, qualification 3, own phrasing and length 2, causal distinction 2.

## MCQ
Which conclusion is supported by the library passage?
A. Every student improved marks
B. Publicity had no effect
C. Longer hours alone caused the increase
D. Evening visits increased during the next month

Answer: D. The text directly reports increased visits. Marks were not measured, and simultaneous publicity prevents attributing the change to hours alone.

[Supporting reading](https://owl.purdue.edu/owl/general_writing/academic_writing/paragraphs_and_paragraphing/index.html)

# Nursing case workshop: observation, escalation and closed-loop communication

Status: Clinical review draft

Mapped subject keys: nursing-fundamentals-1, nursing-fundamentals-2, nursing-ethics, health-assessment-1, pnc-foundation-safety

## Objective
Separate observed facts from interpretation and make a clear supervised escalation request.

## Clinical learning boundary
This is a classroom communication case for supervised nursing education, not a treatment protocol. Follow institutional escalation procedures and the supervising clinician's direction in actual care. A student should not independently diagnose a deterioration or invent a medication change from a written scenario.

## Organize the message
State your role and the immediate concern, provide relevant background, report actual observations with time and units, and make an explicit request. Distinguish patient-reported symptoms from measurements and your interpretation. If an important value is unknown, say it is unknown; do not replace it with a normal value. Check that the recipient understood the concern and clarify the agreed next action. A voicemail or unanswered message is not the same as acknowledged escalation. Record facts and the actual response through the approved confidential record.

## Reflect after the event
A useful debrief asks whether information reached the right person promptly, which details were missing, and whether responsibility for follow-up was clear. It should examine system barriers as well as individual actions. It does not replace the institution's incident-reporting pathway.

## Worked example
In a simulation, a student notices a newly confused person and a missing observation entry. A defensible message is: "I am the student nurse working with your team. This person is newly confused compared with the earlier conversation. I do not have a current complete observation set. Please assess now and direct the next steps." The student follows the local urgent escalation pathway; they do not wait for a perfect written note before asking for help.

## Independent practice
Rewrite "Patient is difficult; probably fine" as a factual simulation handover without inventing clinical values. Name what still needs checking and how you would confirm that help was requested successfully.

## Answer and rubric
Use only supplied behavior, timing and attributed patient words. State that current observations are missing, request supervisor assessment through the local pathway, and confirm receipt and next action. Do not invent a diagnosis or reassurance. Rubric /10: facts 3, uncertainty 2, explicit request 3, acknowledgment/confidentiality 2.

## MCQ
Which statement best handles a missing current observation in a handover?
A. Omit the concern until all paperwork is complete
B. Diagnose the cause from the missing entry
C. State it is unavailable and request appropriate assessment
D. Insert a normal value

Answer: C. Explicit uncertainty and appropriate escalation preserve the distinction between facts and assumptions. Fabricated values and unsupported diagnosis can misdirect care.

[Supporting reading](https://www.who.int/news-room/fact-sheets/detail/patient-safety)

# Nursing audit workshop: process measures and responsible interpretation

Status: Clinical review draft

Mapped subject keys: nursing-research, epidemiology, community-health-1, nursing-leadership

## Objective
Construct an educational audit table and separate process compliance from patient outcomes.

## Start with a defined question
An audit compares observed practice with an agreed standard; research may ask a new generalizable question. Institutional governance determines the approvals needed. For a classroom audit, use invented or approved anonymized data. Never place identifiable patient details in a personal spreadsheet or public tutor prompt.

## Specify the measure
Define numerator, denominator, eligibility, observation period and missing-data handling before counting. A completed checklist is a process measure; it is not direct evidence that every action was performed correctly or that patient harm was prevented. Observers may influence behavior, and excluded records can bias results. Report missingness alongside results rather than quietly removing it. Compare like periods and definitions before describing improvement.

## Close the learning cycle
Choose one feasible change linked to an identified barrier, decide who will implement it, and repeat measurement using the same definition. Check unintended effects, such as increased documentation burden. An improved percentage supports a limited descriptive conclusion; stronger causal claims require a design that addresses competing explanations.

## Worked example
An invented audit has 30 eligible simulation records: 21 complete, 6 incomplete, 3 unavailable. Completion among all eligible records is 21/30=70%. Among available records it is 21/27≈77.8%. These answer different questions; report the denominator and the three unavailable records. Neither percentage estimates actual patient safety outcomes.

## Independent practice
In 40 eligible simulated encounters, 28 checklists are complete, 8 incomplete and 4 missing. Calculate the all-eligible completion percentage and missingness. Suggest one repeat-audit precaution.

## Answer and rubric
Completion = 28/40=70%; missingness=4/40=10%. Use the same eligibility and completeness definition in the repeat audit, and report missing records. Do not infer a 70% patient safety rate. Rubric /10: completion 3, missingness 2, comparability 3, interpretation 2.

## MCQ
What does a 70% checklist completion rate directly measure?
A. A proven treatment effect
B. The absence of all errors
C. The defined documentation process in eligible records
D. The probability every patient is safe

Answer: C. It describes the specified process measure. Clinical outcomes, causality and absence of harm require additional evidence.

[Supporting reading](https://www.who.int/news-room/fact-sheets/detail/patient-safety)

# Algorithm workshop: binary search invariants and termination

Status: Published supplement

Mapped subject keys: data-structures, data-structures-lab, algorithms

## Objective
Trace a half-open search interval and justify both correctness and termination.

## Contract
Binary search requires sorted input under the same comparison used by the search. Use a half-open interval [lo, hi): lo is included and hi is excluded. Initially lo=0 and hi=len(a). The invariant says that if the target exists in the remaining candidate positions, it is in this interval. At each step choose mid=(lo+hi)//2. If a[mid] is smaller than the target, discard mid and everything before it by setting lo=mid+1. If larger, set hi=mid. Equality returns a matching index. This version can return any match when duplicates exist; it does not promise the first.

## Why it finishes
When lo<hi, mid lies inside the interval. Each unsuccessful comparison strictly decreases hi−lo, a nonnegative integer. At lo=hi the interval is empty and failure is justified. Do not set lo=mid after a smaller value: a one-element interval could repeat forever. The logarithmic comparison bound assumes random access, so applying the same idea to a linked list does not automatically give logarithmic total time.

## Worked example
For [2,5,8,12,17,21] and target 17, start [0,6), mid=3 gives 12, so lo=4. Interval [4,6), mid=5 gives 21, so hi=5. Interval [4,5), mid=4 gives 17: return index 4. Target 18 instead ends with lo=hi=5 and no match.

## Independent practice
Trace target 4 in [1,4,4,9]. Also state the result for an empty array and explain why returning index 2 is valid for this contract.

## Answer and rubric
First mid=2 gives 4, so return 2. Empty input starts with [0,0), performs no array access and returns not found. Any matching index is permitted; first occurrence needs a different boundary-search contract. Rubric /10: trace 3, empty case 3, duplicate contract 2, termination 2.

## MCQ
Which quantity strictly decreases after every unsuccessful binary-search comparison?
A. The array length stored in memory
B. Every element in the array
C. hi−lo
D. The target value

Answer: C. The candidate interval shrinks, while the array and target remain unchanged. A nonnegative decreasing interval length establishes termination.

[Supporting reading](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)

# Calculus workshop: optimization with endpoints and units

Status: Published supplement

Mapped subject keys: hssc-2-math, calculus, net-math, ecat-math

## Objective
Translate a constrained quantity into a one-variable function and check its feasible maximum.

## Model the situation
An optimization problem needs a quantity to maximize or minimize and a constraint. Draw the geometry, define variables with units, and use the constraint to eliminate one variable. State the feasible interval before differentiating. A derivative of zero identifies an interior candidate, not automatically the best feasible value.

## Compare candidates
On a closed bounded interval where the objective is continuous, check endpoints as well as interior critical points. A sign change in the derivative from positive to negative indicates a local maximum; a negative second derivative can also establish a strict local maximum at a stationary point. Global claims need comparison over the feasible set. Physical interpretation can exclude a mathematically defined endpoint, such as a rectangle with zero width; in that case state the nondegenerate domain and explain the limiting behavior. Units help detect mistakes: perimeter is a length, area is a length squared.

## Worked example
A rectangle has perimeter 40 m. Let width x; length is 20−x. Area A(x)=x(20−x), with 0<x<20 for a nondegenerate rectangle. A′=20−2x vanishes at x=10; A″=−2. Area increases then decreases, and tends to zero at either boundary. The maximum is 100 m² for a 10 m by 10 m square.

## Independent practice
Repeat the argument for perimeter 60 m. Give the objective, feasible domain, stationary point and maximum area. Explain why x=30 is not the answer.

## Answer and rubric
A=x(30−x), 0<x<30; A′=30−2x=0 gives x=15. Maximum area 225 m². At x=30 the other side is zero, giving a degenerate shape and zero area. Rubric /10: constraint 2, function/domain 3, derivative 2, maximum and boundary explanation 3.

## MCQ
For A(x)=x(30−x), which width maximizes a nondegenerate rectangular area?
A. 30 m
B. 0 m
C. 60 m
D. 15 m

Answer: D. The stationary point is x=15 and the concave quadratic increases before it and decreases after it. Zero and 30 are degenerate boundaries; 60 is infeasible.

[Supporting reading](https://openstax.org/books/calculus-volume-1/pages/4-7-applied-optimization-problems)

# Logic workshop: conditional claims and counterexamples

Status: Published supplement

Mapped subject keys: mdcat-logic, discrete, reasoning-1

## Objective
Distinguish a valid implication argument from affirming the consequent.

## Translate precisely
The statement "If P, then Q" rules out P being true while Q is false. It does not say Q can happen only through P. From P and P→Q, infer Q. From not Q and P→Q, infer not P. These are valid forms. From Q alone, inferring P is invalid unless additional information rules out alternatives. The contrapositive not Q→not P is equivalent to the original implication; the converse Q→P generally is not.

## Test with a counterexample
To disprove a universal claim, one instance in its stated domain that violates it is enough. To support a universal claim conclusively, a few examples are not enough. A counterexample must satisfy the premises and contradict the conclusion. For "all registered participants submitted", an unregistered person who did not submit is irrelevant. Diagramming nested sets can help, but keep possibility distinct from necessity. Empty categories also matter: a universal inclusion by itself does not establish that any member exists.

## Worked example
Rule: every scholarship recipient submitted an application. Sara submitted an application. It does not follow that Sara received a scholarship; an unsuccessful applicant is a counterexample. However, if Bilal did not submit an application, the rule implies he is not a recipient. These conclusions use only the stated rule, not assumptions about selection fairness.

## Independent practice
Rule: every encrypted archive requires a key. An archive requires a key. Must it be encrypted? Construct a countermodel, then state the valid conclusion for an archive that does not require a key.

## Answer and rubric
The converse is not entailed: the rule allows some non-encrypted archives also to require a key. If an archive does not require a key, it cannot be encrypted under the stated rule. This is a logic model, not a software specification. Rubric /10: invalid converse 3, countermodel 3, contrapositive 3, scope 1.

## MCQ
Which inference is valid from P→Q?
A. Not Q implies not P
B. Q implies P in every case
C. Not P implies not Q in every case
D. P must actually occur

Answer: A. The contrapositive preserves the forbidden P-and-not-Q case. The converse and inverse need extra premises; a conditional does not assert that its antecedent occurs.

[Supporting reading](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/)

# Genetics workshop: conditional probability after observing a phenotype

Status: Published supplement

Mapped subject keys: hssc-2-biology, mdcat-biology, ecat-biology

## Objective
Update genotype probabilities using phenotype information under explicit Mendelian assumptions.

## Start with the sample space
For Aa×Aa, independent gamete combinations give AA, Aa, aA and aa, each with probability one quarter. Combining the two heterozygous combinations gives genotype probabilities 1/4, 1/2 and 1/4. Under complete dominance, no differential viability and reliable phenotype classification, AA and Aa share the dominant phenotype. These assumptions are essential; penetrance or survival differences can change an inference from phenotype.

## Condition on what is known
If a child is known to show the dominant phenotype, exclude aa and renormalize the remaining probabilities. The heterozygote probability is (1/2)/(3/4)=2/3, not 1/2. The original denominator described all possible offspring; the new denominator describes only those consistent with the observation. Do not confuse this within-child update with dependence between different births. Under the model, one child's observed outcome does not change the next child's unconditional probability when parental genotypes are fixed.

## Worked example
Among 120 hypothetical offspring expected under Aa×Aa, the model predicts 30 AA, 60 Aa and 30 aa. Of the 90 with dominant phenotype, 60 are heterozygotes: 60/90=2/3. These are expectations, not a promise that a real family or sample will have exactly those counts.

## Independent practice
For Aa×Aa, find the chance of AA given dominant phenotype, and the unconditional chance that the next offspring is aa. Explain why these use different denominators.

## Answer and rubric
P(AA|dominant)=(1/4)/(3/4)=1/3. The next offspring has P(aa)=1/4 under fixed genotypes and independent segregation. The first calculation restricts one offspring to an observed subgroup; the second does not. Rubric /10: conditional numerator/denominator 4, next-offspring probability 3, explanation/assumptions 3.

## MCQ
Under complete dominance in Aa×Aa, what is P(Aa | dominant phenotype)?
A. 3/4
B. 2/3
C. 1/2
D. 1/4

Answer: B. Heterozygotes account for 1/2 of all offspring and the dominant phenotype for 3/4; divide to obtain 2/3. The other values describe unconditional events.

[Supporting reading](https://openstax.org/books/biology-2e/pages/12-1-mendels-experiments-and-the-laws-of-probability)

# Motion workshop: signed area, distance and changing direction

Status: Published supplement

Mapped subject keys: ssc-1-physics, hssc-1-physics, net-physics, ecat-physics, mdcat-physics, physics

## Objective
Read displacement and distance separately from a velocity-time graph.

## Two readings of the same graph
The slope of a velocity-time graph is acceleration. Signed area under it is displacement. Area below the time axis contributes negatively to displacement but positively to distance travelled. To find total distance, split at every zero crossing and add absolute areas. A graph crossing zero signals a possible reversal of direction; reaching zero without changing sign does not.

## Avoid average-value shortcuts
Average velocity is total displacement divided by elapsed time. Average speed is total distance divided by elapsed time. A positive final velocity does not imply positive displacement over the whole trip. The arithmetic mean of initial and final velocities equals average velocity for a uniformly accelerated interval, but not for every changing-velocity history. Straight segments permit rectangle and triangle area calculations; do not extend one segment's constant acceleration across a corner without checking.

## Worked example
Velocity is +4 m/s for 3 s, then decreases uniformly from +4 to −4 m/s over 4 s. First displacement: +12 m. Second interval has +4 m and −4 m triangular areas, so net zero and distance 8 m. Total displacement 12 m; distance 20 m; duration 7 s. Average velocity 12/7 m/s, average speed 20/7 m/s.

## Independent practice
A body moves at −3 m/s for 2 s, then +2 m/s for 3 s; idealize the transition as instantaneous. Find displacement, distance, average velocity and average speed.

## Answer and rubric
Displacement=−6+6=0 m; distance=6+6=12 m; time=5 s; average velocity=0 m/s; average speed=2.4 m/s. The instantaneous change is a graph idealization, not finite physical acceleration. Rubric /10: signed area 3, distance 3, averages 3, assumption 1.

## MCQ
A journey ends at its starting point after nonzero motion. Which quantity must be zero?
A. Elapsed time
B. Total displacement
C. Total distance
D. Every instantaneous velocity

Answer: B. Displacement compares final and initial positions. Distance accumulates path length and is positive for nonzero motion; elapsed time and intermediate velocity need not vanish.

[Supporting reading](https://openstax.org/books/physics/pages/2-4-velocity-vs-time-graphs)
