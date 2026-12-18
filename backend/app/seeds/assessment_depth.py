"""Additional authored questions; distractor feedback is specific to each option.

Match exact published lesson titles, so unrelated courses cannot receive a bank
because their names happen to contain a keyword. No past-paper attribution.
"""
from app.models import StudyUnit, MCQQuestion

PHYSICS = 'https://openstax.org/books/physics/pages/2-4-velocity-vs-time-graphs'
CHEMISTRY = 'https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry'
SQL = 'https://www.postgresql.org/docs/current/tutorial-agg.html'

# title, stem, options, key, difficulty, explanation, source
QUESTIONS = [
('Moles, equations and limiting reagents',
 'For 2H₂ + O₂ → 2H₂O, mix 3 mol H₂ with 2 mol O₂ and assume complete reaction. How many moles of water form?',
 ['2 mol', '3 mol', '4 mol', '5 mol'], 'B', 'Medium',
 'B: 3 mol H₂ requires 1.5 mol O₂, so H₂ limits production to 3 mol water. A uses the oxygen amount without the ratio. C assumes all 2 mol O₂ can react despite insufficient H₂. D adds reactant mole counts, which are not generally conserved.', CHEMISTRY),
('Moles, equations and limiting reagents',
 'CaCO₃ → CaO + CO₂. Using molar masses 100 g/mol for CaCO₃ and 44 g/mol for CO₂, what mass of CO₂ can 25 g pure CaCO₃ produce on complete decomposition?',
 ['44 g', '25 g', '11 g', '5.5 g'], 'C', 'Medium',
 'C: 25/100=0.25 mol carbonate; the 1:1 ratio yields 0.25 mol CO₂, or 11 g. A assumes one full mole. B assigns all reactant mass to CO₂ and ignores CaO. D incorrectly introduces a 2:1 mole ratio.', CHEMISTRY),
('Moles, equations and limiting reagents',
 'N₂ + 3H₂ → 2NH₃. With 2 mol N₂ and 3 mol H₂, complete conversion of the limiting reagent produces which result?',
 ['4 mol NH₃ and no N₂ left', '2 mol NH₃ and 1 mol N₂ left', '3 mol NH₃ and no N₂ left', '1 mol NH₃ and 2 mol N₂ left'], 'B', 'Hard',
 'B: 3 mol H₂ consumes 1 mol N₂ and forms 2 mol NH₃, leaving 1 mol N₂. A would need 6 mol H₂. C confuses hydrogen input with ammonia output. D neither follows the coefficients nor accounts for consumed nitrogen.', CHEMISTRY),
('Gases and solution concentration',
 'Dissolve 0.20 mol solute to make a final solution volume of 500 mL. What is its molarity?',
 ['0.0004 mol/L', '0.10 mol/L', '2.5 mol/L', '0.40 mol/L'], 'D', 'Easy',
 'D: 500 mL=0.500 L, so c=n/V=0.20/0.500=0.40 mol/L. A divides by millilitres without conversion. B multiplies amount by volume. C inverts volume and amount.', 'https://openstax.org/books/chemistry-2e/pages/3-3-molarity'),
('Acids, bases and pH',
 'For an ideal dilute solution with [H⁺]=1.0 × 10⁻³ mol/L, what is pH?',
 ['3', '−3', '11', '0.001'], 'A', 'Easy',
 'A: pH=−log₁₀[H⁺]=3. B misses the leading minus sign. C is the corresponding pOH at 25°C under the usual dilute-solution approximation. D reports the concentration, not its negative logarithm.', 'https://openstax.org/books/chemistry-2e/pages/14-2-ph-and-poh'),
('Mendelian inheritance and probability',
 'For Aa × Aa with complete dominance and ordinary Mendelian segregation, what is the probability that an offspring is heterozygous?',
 ['1/4', '3/4', '1/2', '1'], 'C', 'Easy',
 'C: the four equally likely combinations are AA, Aa, aA and aa; two are heterozygous. A is the probability of either specified homozygous genotype. B is the dominant-phenotype probability. D incorrectly assumes every child inherits different alleles.', 'https://openstax.org/books/biology-2e/pages/12-2-characteristics-and-traits'),
('Mendelian inheritance and probability',
 'In an Aa × Aa cross, assume offspring outcomes are independent. What is the probability that both of two offspring have genotype aa?',
 ['1/2', '1/8', '1/4', '1/16'], 'D', 'Hard',
 'D: each offspring has probability 1/4 of aa; independence gives (1/4)²=1/16. A adds probabilities for an event requiring both. B uses an unsupported 1/2 factor. C gives only the single-offspring probability.', 'https://openstax.org/books/biology-2e/pages/12-1-mendels-experiments-and-the-laws-of-probability'),
('Motion graphs and constant acceleration',
 'A cyclist maintains +6 m/s for 5 s. What is the displacement?',
 ['1.2 m', '11 m', '30 m', '0 m'], 'C', 'Easy',
 'C: displacement = velocity × time = 6 × 5 = 30 m. A divides by time, giving the wrong dimensions. B adds unlike units. D confuses zero acceleration with zero velocity.', PHYSICS),
('Motion graphs and constant acceleration',
 'Velocity changes uniformly from +8 m/s to −4 m/s over 6 s. What is the signed displacement?',
 ['36 m', '12 m', '−12 m', '24 m'], 'B', 'Hard',
 'B: average velocity = (8−4)/2 = 2 m/s, so displacement = 12 m. A incorrectly uses average speed from endpoint magnitudes. C reverses the displacement sign. D doubles the correct area. The actual distance is 20 m: positive triangle 16 m plus negative triangle magnitude 4 m.', PHYSICS),
('Motion graphs and constant acceleration',
 'A velocity-time graph is horizontal at −3 m/s for 4 s. Which pair is correct: acceleration, displacement?',
 ['−3 m/s², −12 m', '0 m/s², +12 m', '−12 m/s², 0 m', '0 m/s², −12 m'], 'D', 'Medium',
 'D: horizontal slope means zero acceleration, and signed area is −3 × 4 = −12 m. A mistakes velocity for acceleration. B loses the negative direction. C mixes dimensions and incorrectly sets displacement to zero.', PHYSICS),
('Motion graphs and constant acceleration',
 'A cart accelerates uniformly from rest at 2 m/s² for 3 s. Which displacement follows?',
 ['9 m', '6 m', '18 m', '3 m'], 'A', 'Medium',
 'A: s = 0.5at² = 0.5 × 2 × 9 = 9 m. B is the final speed, not displacement. C assumes that final speed applied throughout. D uses the duration as a length without a valid calculation.', PHYSICS),
('Measurement and dimensional checks',
 'Which conversion is correct for 90 km/h?',
 ['90 m/s', '25 m/s', '324 m/s', '0.025 m/s'], 'B', 'Easy',
 'B: 90 × 1000/3600 = 25 m/s. A changes only the unit label. C multiplies by 3.6 instead of dividing. D converts hours to seconds but misses kilometres to metres.', 'https://openstax.org/books/physics/pages/1-2-physical-quantities-and-units'),
('Forces, momentum and work',
 'A 3 kg trolley moving at 4 m/s sticks to a stationary 1 kg trolley. External horizontal impulse is negligible. Find their shared speed.',
 ['4 m/s', '12 m/s', '3 m/s', '2 m/s'], 'C', 'Medium',
 'C: conserve momentum, 3 × 4 = (3+1)v, hence v=3 m/s. A ignores the added mass. B is the initial momentum number with incorrect units. D uses neither the correct total momentum nor total mass.', 'https://openstax.org/books/physics/pages/8-3-elastic-and-inelastic-collisions'),
('Charge, electric fields and circuits',
 'A 12 V ideal source supplies 4 Ω and 8 Ω resistors in series. What is the power in the 8 Ω resistor?',
 ['18 W', '12 W', '1 W', '8 W'], 'D', 'Hard',
 'D: total resistance 12 Ω, current 1 A, so P=I²R=8 W. A applies all 12 V to the 8 Ω resistor. B is total source power, not the power in one resistor. C mistakes current for power.', 'https://openstax.org/books/physics/pages/19-3-electrical-power'),
('SQL queries, grouping and subqueries',
 'A column contains 10, NULL and 20. Which pair is COUNT(column), AVG(column)?',
 ['3, 10', '2, 15', '3, 15', '2, 10'], 'B', 'Easy',
 'B: these aggregates ignore NULL inputs, leaving count 2 and mean 15. A treats NULL as zero. C counts the missing value. D has the correct count but incorrectly uses all three rows as the average denominator.', SQL),
('SQL queries, grouping and subqueries',
 'Which query returns department IDs with at least three employees, using Employee(dept_id, employee_id)?',
 ['SELECT dept_id FROM Employee WHERE COUNT(*)>=3 GROUP BY dept_id;',
  'SELECT dept_id FROM Employee GROUP BY dept_id HAVING COUNT(*)>=3;',
  'SELECT dept_id FROM Employee HAVING employee_id>=3;',
  'SELECT dept_id FROM Employee ORDER BY COUNT(*)>=3;'], 'B', 'Medium',
 'B groups rows by department and filters the groups with HAVING. A puts a group aggregate in the row filter. C compares employee IDs and lacks the required grouping. D sorts rather than constructing and filtering department groups.', SQL),
('SQL queries, grouping and subqueries',
 'A sales report must count only paid rows and keep customers with at least two such rows. Where do the two conditions belong?',
 ['Both in ORDER BY', 'Paid in HAVING; count in WHERE', 'Paid in WHERE; count in HAVING', 'Both in SELECT aliases only'], 'C', 'Hard',
 'C: WHERE removes unpaid rows before GROUP BY customer_id; HAVING COUNT(*)>=2 filters the resulting groups. A sorts without filtering. B reverses row and aggregate stages. D names expressions but does not filter either rows or groups.', SQL),
('Functions, quadratics and graphs',
 'For f(x)=x²−6x+5, what is the vertex?',
 ['(3, −4)', '(−3, −4)', '(3, 5)', '(1, 5)'], 'A', 'Medium',
 'A: complete the square, f(x)=(x−3)²−4. B gets the axis sign wrong. C uses the constant term as the vertex height. D lists the two roots as a coordinate pair; roots are separate x-intercepts.', 'https://openstax.org/books/algebra-and-trigonometry-2e/pages/5-1-quadratic-functions'),
('Equations, inequalities and domains',
 'Solve −4x + 3 > 11 over the real numbers.',
 ['x > −2', 'x < −2', 'x < 2', 'x > 2'], 'B', 'Medium',
 'B: subtract 3, giving −4x>8; division by −4 reverses the sign, so x<−2. A fails to reverse the inequality. C loses the negative sign in division. D makes both errors.', 'https://openstax.org/books/algebra-and-trigonometry-2e/pages/2-7-linear-inequalities-and-absolute-value-inequalities'),
]


from app.seeds.followup_questions import QUESTIONS as FOLLOWUP_QUESTIONS
QUESTIONS.extend(FOLLOWUP_QUESTIONS)


def seed_assessment_depth(db):
    for title, stem, options, key, difficulty, explanation, source in QUESTIONS:
        assert len(options) == len(set(options)) == 4 and key in 'ABCD'
        for unit in db.query(StudyUnit).filter_by(title=title, publication_status='published').all():
            if db.query(MCQQuestion.id).filter_by(unit_id=unit.id, stem=stem).first():
                continue
            db.add(MCQQuestion(subject_id=unit.subject_id, unit_id=unit.id, stem=stem,
                option_a=options[0], option_b=options[1], option_c=options[2], option_d=options[3],
                correct_option=key, difficulty=difficulty, explanation=explanation, source_url=source,
                past_paper_ref='Original practice — not an official past paper', is_high_yield=False,
                publication_status='published', quality_note='Authored extension with option-specific feedback; faculty review pending.'))
    db.flush()
