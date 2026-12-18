"""Class-specific selections of original foundational revision, not complete frameworks."""
from app.seeds.computing_revision import L
from app.seeds.science_revision import PHYSICS, CHEMISTRY, BIOLOGY
from app.seeds.general_revision import ALGEBRA, CALCULUS, LINEAR, STATISTICS
from app.seeds.language_revision import ENGLISH, WRITING, ENTERPRISE, CIVICS
from app.services.board_sources import FRAMEWORKS

FBISE = 'https://mail.fbise.edu.pk/curriculum_model_paper.php'
URDU = [
L('اردو: عبارت کا مرکزی خیال اور دلیل', 'مرکزی خیال کو مثال اور ذاتی رائے سے الگ کریں۔',
 'مرکزی خیال وہ بات ہے جس کے گرد عبارت کی تفصیل قائم ہوتی ہے۔ خلاصے میں اصل مفہوم برقرار رکھیں، غیر ضروری مثالیں کم کریں اور اپنی طرف سے نئی معلومات شامل نہ کریں۔ دلیل کسی دعوے کی تائید کرتی ہے، جبکہ صرف پسند یا ناپسند بتانا دلیل نہیں بنتا۔ سوال کا جواب عبارت کے شواہد سے دیں۔',
 'اصل مشقی عبارت: «محلے کی لائبریری شام کو ایک گھنٹہ زیادہ کھلی رہی۔ اس ہفتے شام کے قارئین کی تعداد بڑھی، لیکن امتحانی نتائج کا جائزہ نہیں لیا گیا۔» اس سے شام کی حاضری بڑھنے کا نتیجہ نکلتا ہے؛ بہتر نمبروں کا دعویٰ ثابت نہیں ہوتا۔',
 'عبارت کا ایک جملے میں خلاصہ لکھیں اور ایک ایسا دعویٰ بتائیں جو اس سے ثابت نہیں ہوتا۔',
 'خلاصہ: لائبریری کے اضافی شام کے وقت میں قارئین کی حاضری بڑھی۔ یہ کہنا ثابت نہیں کہ تمام قارئین کے امتحانی نمبر بہتر ہوئے، کیونکہ نتائج کا جائزہ نہیں لیا گیا۔',
 'مشقی عبارت میں کس چیز کا مشاہدہ کیا گیا؟', ['شام کے قارئین کی تعداد','تمام طلبہ کے امتحانی نمبر','ہر قاری کی عمر','سالانہ آمدنی'], 'عبارت حاضری کا ذکر کرتی ہے، امتحانی کارکردگی کا نہیں۔'),
L('اردو: مربوط پیراگراف اور خلاصہ نویسی', 'ایک مرکزی خیال کو مناسب ترتیب اور واضح جملوں سے پیش کریں۔',
 'پیراگراف میں ایک بنیادی خیال، متعلقہ تفصیل اور منطقی ربط ہونا چاہیے۔ «اس لیے»، «تاہم» اور «مثلاً» جیسے الفاظ تعلق واضح کرتے ہیں، مگر کمزور دلیل کی جگہ نہیں لے سکتے۔ خلاصہ اصل عبارت سے مختصر ہوتا ہے اور اس کے معنی کو مسخ نہیں کرتا۔ مبہم ضمیر کی جگہ مناسب اسم استعمال کریں۔',
 '«مطالعے کے لیے پرسکون جگہ مفید ہے۔ غیر ضروری شور توجہ میں خلل ڈالتا ہے۔ اس لیے ہم نے گروہی مشق کے لیے لائبریری کا خاموش حصہ منتخب کیا۔» تینوں جملے ایک ہی خیال سے متعلق ہیں۔',
 'مطالعے کے اوقات کی پابندی پر تین جملوں کا پیراگراف لکھیں۔ ایک غیر متعلقہ جملہ بھی لکھ کر بتائیں کہ اسے کیوں نکالنا چاہیے۔',
 'مثال: «ہم نے روزانہ مشق کا ایک وقت مقرر کیا۔ مقررہ وقت سے کام تقسیم کرنا آسان ہوا۔ ہفتے کے آخر میں ہم نے اپنی پیش رفت دیکھی۔» موسم یا کسی غیر متعلقہ کھیل کی تفصیل مرکزی خیال کی تائید نہیں کرتی۔',
 'اچھے خلاصے کی بنیادی شرط کیا ہے؟', ['اصل مفہوم کی حفاظت کے ساتھ اختصار','اپنی طرف سے نئے واقعات شامل کرنا','اصل سے زیادہ تفصیل دینا','ہر مثال لازماً نقل کرنا'], 'خلاصہ مختصر ہوتا ہے، لیکن اصل معنی اور اہم نکات برقرار رکھتا ہے۔'),
L('اردو: خط اور درخواست کی عملی تحریر', 'مخاطب، مقصد اور مطلوبہ کارروائی کو واضح رکھیں۔',
 'درخواست میں متعلقہ مخاطب، موضوع، ضروری حقائق اور واضح درخواست شامل کریں۔ لہجہ شائستہ ہو، مگر مقصد مبہم نہ ہو۔ تاریخ، مدت اور وجہ جیسی معلومات درست لکھیں۔ کسی ادارے کی مقررہ ساخت یا امتحانی ہدایت موجود ہو تو اسی کی پابندی کریں؛ ایک نمونہ ہر سوال کا تیار جواب نہیں ہوتا۔',
 'لائبریری کے نگران کو مطالعے کے لیے کمرہ مانگتے وقت گروہ کا مقصد، مطلوبہ دن، وقت، افراد کی تعداد اور تصدیق کی درخواست بیان کرنا ضروری ہے۔ صرف «کمرہ چاہیے» لکھنے سے فیصلہ کرنا مشکل رہتا ہے۔',
 'چار طلبہ کے گروہ کے لیے منگل کو سہ پہر تین بجے ایک گھنٹے کی جگہ مانگنے کی مختصر درخواست لکھیں۔',
 'محترم نگران صاحب، ہم چار طلبہ منگل کو سہ پہر تین سے چار بجے تک مشترکہ مطالعہ کرنا چاہتے ہیں۔ براہ کرم مناسب کمرے کی دستیابی اور استعمال کی شرائط سے آگاہ فرمائیں۔ شکریہ۔ اصل امتحان میں مطلوبہ رسمی اجزا بھی شامل کریں۔',
 'درخواست میں کون سی بات فیصلہ کرنے میں براہِ راست مدد دیتی ہے؟', ['مطلوبہ دن، وقت اور مقصد','غیر متعلقہ واقعات','غیر مصدقہ تعریف','مبہم ضمیر'], 'واضح عملی تفصیل مخاطب کو درخواست سمجھنے اور جواب دینے میں مدد دیتی ہے۔'),
L('اردو: ادبی متن کی تشریح میں شواہد', 'متن، سیاق اور اپنی تعبیر کے درمیان فرق واضح کریں۔',
 'تشریح میں پہلے متن کا سادہ مفہوم بیان کریں، پھر الفاظ، تشبیہ، استعارہ یا لہجے سے اپنی تعبیر کی تائید کریں۔ شاعر یا مصنف کا نام اور حوالہ اندازے سے نہ لکھیں۔ ادبی تعبیر میں ایک سے زیادہ امکانات ہو سکتے ہیں، مگر ہر امکان کے لیے متن سے دلیل چاہیے۔ مشقی جملہ کسی معروف شاعر سے منسوب نہ کریں۔',
 'اصل مشقی جملہ: «کتاب نے میرے لیے نئے راستے کھول دیے۔» یہاں راستے لازماً حقیقی سڑکیں نہیں؛ نئے علم یا امکانات کا مفہوم مناسب ہے۔ یہ تعبیر «کتاب» اور «نئے راستے» کے تعلق سے نکلتی ہے۔',
 'مشقی جملے کا سادہ مفہوم اور لفظی و مجازی معنی کا فرق لکھیں۔',
 'سادہ مفہوم: کتاب پڑھنے سے نئے خیالات یا مواقع سمجھ میں آئے۔ لفظی راستہ چلنے کی جگہ ہے؛ یہاں راستہ مجازی طور پر نئے امکانات کے لیے استعمال ہوا ہے۔ اسے کسی شاعر کا مستند مصرع نہ لکھیں۔',
 'ادبی تعبیر کو کس چیز سے مضبوط کرنا چاہیے؟', ['متن کے الفاظ اور سیاق کے شواہد','مصنف کا نام اندازے سے لکھ کر','صرف ذاتی پسند سے','غیر متعلقہ اقتباس سے'], 'تشریح کا تعلق زیرِ مطالعہ متن کے قابلِ شناخت شواہد سے ہونا چاہیے۔'),
]

COMPUTING = [
L('Binary representation and data size','Convert a small binary value and distinguish bits from bytes.',
 'A bit has two possible values. Positional binary uses powers of two, so each position has a different weight. A byte commonly contains eight bits. A stored bit pattern gains meaning from its encoding: the same pattern can represent a number, character or instruction in different contexts. Larger storage does not automatically imply faster processing.',
 'Binary 1011 equals 1×8+0×4+1×2+1=11. Four bytes contain 32 bits. Text characters can occupy different numbers of bytes under encodings such as UTF-8.',
 'Convert binary 1101 to decimal and decimal 6 to binary.',
 '1101₂=8+4+0+1=13. Decimal6=4+2, so it is 110₂.',
 'How many bits are in four eight-bit bytes?', ['32','4','8','16'],'Multiply the number of bytes by eight bits per byte.'),
L('Algorithms, tracing and validation','Trace a loop and design tests for edge cases.',
 'An algorithm is a finite, clearly specified procedure. Trace variables after each step to distinguish intended behavior from actual behavior. Initialization, condition, body and update determine a loop’s result. Validation rejects data outside the contract. Include a normal case, a boundary and invalid input in a test set; one successful example does not prove correctness.',
 'Start total=0. For each value in [2,5,1], add it: totals become2,7,8. An empty list leaves total0. Computing an average additionally requires handling zero count.',
 'Trace maximum selection for [3,−1,7,7] and state how an empty list should be handled.',
 'Initialize from the first element, then compare the rest: maximum stays3, becomes7, remains7. For an empty list, return a documented no-result or validation error; initializing to zero would fail on some all-negative inputs.',
 'Why is maximum=0 a poor general initialization?', ['It can fail when all values are negative','Zero cannot be stored','It always makes the loop infinite','It sorts the data automatically'],'For [−4,−2], zero is not an input and would incorrectly remain the maximum.'),
L('Python functions and collections','Use a function to separate input, computation and output.',
 'A function can accept values, compute a result and return it without reading input or printing. This separation makes it easier to test. Lists are ordered mutable collections; dictionaries map keys to values. Python indexing begins at zero. A return statement gives a value to the caller, whereas print displays text; the two are not interchangeable.',
 'def total(values):\n    result = 0\n    for value in values:\n        result += value\n    return result\n\ntotal([2,4]) returns6. The function also returns0 for an empty list because the loop has no iterations.',
 'Write a function counting positive values in a list, and test [−1,0,2,5] and [].',
 'Initialize count=0, loop over values, increase count when value>0, then return count. Expected results are2 and0. Zero is not positive.',
 'What does return do in a function?', ['Passes a result to its caller and exits that call','Always prints to the screen','Creates an internet connection','Sorts every list'],'Returning a value and displaying it are separate operations.'),
L('Networks, privacy and authentication','Distinguish an account identity from authorization to access data.',
 'Networks connect devices that exchange data using protocols. Authentication checks who is acting; authorization checks what they may do. A strong unique password and additional authentication factors reduce account risk, while permissions limit damage. HTTPS protects data in transit to the authenticated endpoint but does not guarantee that every site is honest. Backups and updates address different risks.',
 'A school portal verifies a student login but must also restrict access to that student’s record. Changing an ID in a request must not reveal another student’s marks.',
 'Explain why hiding an admin button is insufficient and propose one server-side test.',
 'A user can send a request without the button. Test that an ordinary student token calling the admin endpoint receives a denial and cannot change or read protected records.',
 'Which question is authorization concerned with?', ['Is this user allowed to perform this action?','What colour is the login page?','How many bits form a byte?','Which screen is largest?'],'Authorization enforces permissions after or alongside identity verification.'),
]

ECONOMICS = [
L('Scarcity, choice and opportunity cost','Identify the next-best alternative forgone by a decision.',
 'Scarcity means resources are limited relative to possible uses. Choosing one use can sacrifice another. Opportunity cost is the value of the best forgone alternative, not the sum of every imaginable alternative. Marginal analysis compares the additional benefit and additional cost of a change. A sunk cost cannot be recovered and should be distinguished from future consequences.',
 'A student can use an hour for paid tutoring or private revision. If tutoring is the best alternative to revision, the forgone tutoring benefit is part of revision’s opportunity cost. The comparison includes relevant nonmonetary benefits as well as money.',
 'A room can host either a revision class or a workshop at the same time. What information is needed to identify opportunity cost?',
 'Identify the best feasible alternative use and its value under the decision’s objectives. Do not add benefits from mutually incompatible alternatives as if all could have occurred.',
 'What is opportunity cost?', ['The value of the next-best forgone alternative','Every past expense','Only the printed price','The sum of all impossible alternatives'],'The cost of choice concerns the best feasible alternative displaced.'),
L('Demand, supply and comparative statics','Distinguish a movement along a curve from a shift.',
 'A demand curve relates quantity demanded to own price with other factors held constant. A change in own price produces a movement along it. Changes in income, preferences or related-good prices can shift demand. Supply has its own determinants such as input costs and technology. Equilibrium is the intersection of quantity demanded and supplied under the model; real markets may have frictions or controls.',
 'If an input becomes more expensive, supply can shift left. With unchanged downward-sloping demand, the simple competitive model predicts higher equilibrium price and lower quantity. This differs from movement along a fixed supply curve caused only by a price change.',
 'Classify a fall in quantity demanded caused by a higher own price and an increase in demand caused by more buyers.',
 'The first is movement along the demand curve. The second is a rightward shift of demand, holding other factors constant.',
 'What causes movement along a given demand curve?', ['A change in the good’s own price','A change in the number of buyers','A change in consumer taste','A change in income with own price fixed'],'Other demand determinants are held constant when tracing the curve.'),
L('National output, inflation and real values','Separate nominal growth from a change in purchasing power.',
 'Nominal values use current prices; real measures adjust for price changes using a stated method and base. GDP counts final production within an economy over a period and avoids counting intermediate goods again. Inflation is a sustained increase in a general price level, not necessarily an increase in every individual price. An index requires a defined basket and weighting method.',
 'If a price index rises from100 to110, measured inflation over that interval is10%. If nominal spending rises10% while the relevant prices also rise10%, the same basket quantity can be purchased; the nominal increase does not imply a10% real gain.',
 'A price index rises from120 to126. Calculate the percentage increase.',
 '(126−120)/120×100=5%. Dividing by100 instead would use the wrong base.',
 'Which measure adjusts for price-level change?', ['A real measure','A nominal measure by definition','A raw currency total alone','A count of banknotes'],'Real measures separate quantity or purchasing-power changes from price changes.'),
L('Public policy, externalities and evaluation','Identify an external cost and compare policy effects.',
 'An externality is an effect on others not fully reflected in a market transaction. Pollution can impose costs beyond the buyer and seller. Taxes, standards, information and other policies have different incentives, administrative needs and distributional effects. Evaluate a policy against a defined objective and credible counterfactual; a change after a policy is not automatically caused by it.',
 'A workshop’s smoke affects neighboring classrooms. Its private production cost may exclude those effects. A proposed control should consider measured exposure, feasibility, enforcement and who bears the costs.',
 'Give one outcome measure and one possible confounder when evaluating a pollution-control program.',
 'Outcome: a consistently measured pollutant concentration at relevant locations. Confounder: weather or simultaneous changes in production. Comparable conditions and a suitable comparison improve inference.',
 'What makes a pollution effect an external cost?', ['It burdens others outside the transaction without being fully priced','It is always visible','It occurs only abroad','It has no consequences'],'External costs are imposed beyond the private buyer-seller calculation.'),
]

# These are deliberately labeled foundation/revision selections. Full class-level
# coverage is assessed separately against the linked official framework.
SELECTIONS = {
 'ssc-1-physics':PHYSICS[:4], 'ssc-2-physics':PHYSICS[4:],
 'hssc-1-physics':PHYSICS[:6], 'hssc-2-physics':PHYSICS[4:],
 'ssc-1-chemistry':CHEMISTRY[:4], 'ssc-2-chemistry':CHEMISTRY[3:],
 'hssc-1-chemistry':CHEMISTRY[:7], 'hssc-2-chemistry':CHEMISTRY[5:],
 'ssc-1-biology':BIOLOGY[:4]+BIOLOGY[6:7], 'ssc-2-biology':BIOLOGY[4:],
 'hssc-1-biology':BIOLOGY[:4], 'hssc-2-biology':BIOLOGY[4:],
 'ssc-1-math':ALGEBRA[:3], 'ssc-2-math':ALGEBRA[2:]+STATISTICS[:2],
 'hssc-1-math':ALGEBRA[2:]+LINEAR[:2], 'hssc-2-math':CALCULUS+STATISTICS[1:3],
 'ecat-computer-science':COMPUTING,
}
for stage in ('ssc','hssc'):
    SELECTIONS[f'{stage}-1-english']=ENGLISH
    SELECTIONS[f'{stage}-2-english']=WRITING+ENGLISH[:1]
    SELECTIONS[f'{stage}-1-urdu']=URDU[:2]
    SELECTIONS[f'{stage}-2-urdu']=URDU[2:]
    SELECTIONS[f'{stage}-1-computer-science']=COMPUTING[:2]+ENTERPRISE[:1]
    SELECTIONS[f'{stage}-2-computer-science']=COMPUTING[2:]+ENTERPRISE[1:]
for part in (1,2):
    SELECTIONS[f'hssc-{part}-statistics']=STATISTICS[:2] if part==1 else STATISTICS[2:]
    SELECTIONS[f'hssc-{part}-economics']=ECONOMICS[:2] if part==1 else ECONOMICS[2:]
PACKS={key:(FRAMEWORKS.get(key,FBISE),lessons) for key,lessons in SELECTIONS.items()}

LOGIC = [
L('Logical implications and counterexamples','Distinguish a valid implication from its converse.',
 'If P then Q rules out P being true while Q is false. It does not say that Q can occur only when P occurs. The contrapositive, if not Q then not P, is equivalent; the converse need not be. To refute a universal claim, one valid counterexample is enough. Read all quantifiers carefully and use only the given assumptions.',
 'All squares are rectangles. A square therefore satisfies the rectangle condition, but a rectangle with unequal adjacent sides is a counterexample to “all rectangles are squares.”',
 'Given “all members of group A passed the test” and “Sara passed”, can Sara’s membership in A be concluded?',
 'No. People outside A may also have passed. Concluding membership would affirm the consequent without an additional premise.',
 'What disproves a universal claim?', ['One valid counterexample','Repeating the claim','A merely possible but inconsistent example','An unrelated fact'],'A universal statement asserts every eligible case, so one genuine exception refutes it.'),
L('Ordering constraints and necessary conclusions','Solve a small ordering puzzle by checking every constraint.',
 'Represent each stated constraint explicitly before choosing an answer. “Before” need not mean immediately before. A necessary conclusion holds in every valid arrangement; a possible conclusion holds in at least one. List or systematically eliminate arrangements for small problems. A tempting real-world assumption is irrelevant unless given in the question.',
 'A, B and C present once each. A is before B, and C is after B. Only A-B-C satisfies both constraints. If the second rule is removed, A-C-B and C-A-B are also possible.',
 'Four talks A,B,C,D occur once each. A is before B; C is immediately before D. Is A necessarily first? Give a valid counterexample if not.',
 'No. C-D-A-B satisfies both rules and places A third. A-B-C-D is another valid order, so the rules do not determine one complete order.',
 'What must a necessary conclusion satisfy?', ['It holds in every arrangement allowed by the premises','It holds in one convenient arrangement only','It matches outside knowledge only','It adds an unstated constraint'],'Necessity requires truth across all valid cases.')]
PACKS['mdcat-logic']=('https://pmdc.pk/Publication/Syllabus',LOGIC)
