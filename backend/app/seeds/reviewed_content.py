"""Original revision lessons. Syllabus links establish scope, not endorsement.

This deliberately does not manufacture past papers or claim complete coverage.
Each entry has a concrete objective, explanation, worked example, exercise,
answer and a separately answerable practice question.
"""
import json
from app.models import Subject, StudyUnit, MCQQuestion

PF_SOURCE = "https://pu.edu.pk/document/merit/exam/1738648017BS%20Computer%20Science%20CC-112.pdf"
DB_SOURCE = "https://pu.edu.pk/document/merit/exam/1751541151CC-215.pdf"

# title, objective, explanation, worked example, exercise, solution, MCQ, options, key, rationale
PROGRAMMING = [
    ("Problem solving, algorithms and C programs", "Translate an input/output specification into a terminating algorithm.",
     "An algorithm is a finite sequence of unambiguous steps. Specify valid inputs, expected outputs and exceptional cases before coding. Pseudocode describes the method independently of C syntax. A compiler translates source code; a linker resolves references across object files and libraries. In C, execution begins in main. Include the appropriate header before using a library function. A program that compiles can still compute the wrong result: testing must check the specification.",
     "To compute the mean of three marks: read a, b, c; validate that each is between 0 and 100; compute (a+b+c)/3.0; print the result. For 60, 70, 80 the sum is 210 and the mean is 70.0. Using 3.0 ensures floating-point division.",
     "Write pseudocode for the larger of two numbers, including equal inputs. Trace it for (4,9), (9,4), and (4,4).",
     "If a>b output a; otherwise output b. The outputs are 9, 9 and 4. Equality is valid and does not require an error branch.",
     "Which development stage resolves an external function reference between compiled object files?", ["Preprocessing", "Linking", "Editing", "Input validation"], "B", "The linker combines object files and resolves symbols. Preprocessing handles directives; editing and validation do not resolve compiled symbols."),
    ("Types, expressions and formatted input/output", "Predict arithmetic results and use matching input/output conversions.",
     "An int represents an integer within its implementation's range; double represents approximate real values. Integer division truncates toward zero. A cast changes the type used in an expression, not the operands' previous values. Use %d for int output and %f for double output. scanf needs an address: %d with int*, %lf with double*. Check scanf's return value before using the destination. Prefer bounded line input plus parsing when input may be malformed.",
     "For int a=7,b=2: a/b is 3, (double)a/b is 3.5, and (double)(a/b) is 3.0. The last cast happens after integer division. Multiplication and division bind more tightly than addition, so 2+3*4 is 14.",
     "Explain why int percentage = 3/4*100 gives 0 and supply a floating-point expression.",
     "3/4 is evaluated as integer division, producing 0. Use 3.0/4*100, which produces 75.0.",
     "In C, what is the value of 7 / 2 when both operands are int?", ["3.5", "4", "3", "A compile error"], "C", "Integer division truncates the fractional part. It does not round to nearest and is a valid expression."),
    ("Selection, loops and invariants", "Trace branches and loops, including boundary cases.",
     "if chooses a branch from a condition; == compares while = assigns. A while loop tests before the body, so it may execute zero times. A do-while loop tests after the body. A for loop groups initialization, condition and update. break exits the nearest loop or switch; continue skips to the next iteration. A loop invariant states a property preserved by each iteration and helps justify correctness. Always test empty input, one element and the maximum valid bound.",
     "Sum 1 through n with total=0; for(i=1;i<=n;i++) total+=i. For n=3 the totals are 1,3,6. Before iteration i, total is the sum of 1 through i-1. For n=0 the loop executes zero times and total remains 0.",
     "A loop uses for(i=0;i<=n;i++) to process an array containing n elements. Identify and fix the defect.",
     "Valid indexes are 0 through n-1. Change the condition to i<n. The original accesses a[n], outside the array.",
     "Which loop is guaranteed to execute its body at least once when reached?", ["while", "for", "An empty loop", "do-while"], "D", "do-while checks its condition after running the body. while and for normally check first."),
    ("Functions, scope and recursion", "Decompose programs into functions and trace recursive calls.",
     "A prototype declares a function's interface. Local automatic variables belong to a call's scope and lifetime. C passes arguments by value: assigning to a parameter does not change the caller's variable. Pass a pointer when the function must update caller-owned storage. Each recursive call has its own automatic locals. Recursion needs a base case and progress toward it; otherwise it can exhaust stack space. Static local variables persist between calls and should not be confused with fresh automatic variables.",
     "factorial(n) returns 1 for n<=1; otherwise n*factorial(n-1). factorial(4) becomes 4*3*2*1=24. This version requires a nonnegative n and an upper bound to avoid overflow. A swap function taking int a,int b swaps only copies; int *a,int *b can update the caller via *a and *b.",
     "Trace a recursive sum(n) with sum(0)=0 and sum(n)=n+sum(n-1) for n=3. State a valid input restriction.",
     "sum(3)=3+2+1+0=6. Require n>=0 and a bound preventing integer overflow or excessive recursion depth.",
     "How are ordinary arguments passed to C functions?", ["By value", "Always by reference", "By name", "By textual substitution"], "A", "C passes a value, including when that value is a pointer. Dereferencing a passed pointer can modify the pointed-to object."),
    ("Arrays, searching and sorting", "Process an array safely and compare basic search methods.",
     "An array stores a fixed number of elements of the same type contiguously. Its length is not automatically carried by a pointer parameter, so pass a separate length. Linear search checks elements in sequence and works on unsorted data. Binary search requires sorted data and repeatedly halves the remaining range. Selection sort repeatedly chooses the smallest remaining element; insertion sort extends a sorted prefix. Both basic sorts have quadratic worst-case time.",
     "Binary-search [2,5,8,12,19] for 12. Start low=0, high=4. mid=2 gives 8, so low=3. mid=3 gives 12: found. Compute mid as low+(high-low)/2 to avoid overflowing low+high.",
     "Perform the first two outer passes of insertion sort on [5,2,4,1].",
     "After inserting 2 into [5]: [2,5,4,1]. After inserting 4 into [2,5]: [2,4,5,1]. The prefix is sorted; the whole array is not yet sorted.",
     "Which precondition is required for ordinary binary search?", ["All values are positive", "The array is sorted", "The length is even", "All values are distinct"], "B", "Sorted order justifies discarding half the search range. Negative numbers, odd lengths and duplicates are allowed."),
    ("Pointers and dynamic memory", "Use addresses and dynamically allocated arrays without invalid access.",
     "A pointer stores an address; & obtains an object's address and * dereferences a valid pointer. Pointer arithmetic is scaled by the pointed-to type. Never dereference uninitialized, NULL, freed or out-of-bounds pointers. malloc allocates uninitialized bytes; calloc initializes allocated bytes to zero. Check allocation size and failure, retain ownership and free exactly once. realloc may move storage: use a temporary pointer so failure does not lose the original allocation. Do not access memory after free.",
     "int x=4; int *p=&x; *p=9; leaves x equal to 9. For an allocated int array, a safe size expression is n * sizeof *p after verifying n does not overflow the size calculation. For realloc, assign to tmp first; replace p only when tmp is non-NULL.",
     "Why is returning the address of a local automatic int from a function unsafe?",
     "The object's lifetime ends when the function returns. The pointer then refers to storage no longer holding a live object; dereferencing it is undefined behavior.",
     "What is a dangling pointer?", ["Any NULL pointer", "A pointer to the first array element", "A pointer whose referenced object's lifetime has ended", "A function parameter"], "C", "A dangling pointer can retain an address after the object is destroyed or freed. NULL is a distinct null-pointer value."),
    ("Strings, characters and structures", "Represent text and records with explicit storage bounds.",
     "A C string is a sequence of characters followed by a null byte. A buffer holding n visible characters needs at least n+1 bytes. strlen counts characters before the terminator and excludes it; sizeof an actual array reports storage bytes. fgets accepts a buffer size and can retain the newline. A struct groups named fields and may contain padding. Use . for an object and -> through a pointer. A typedef introduces a type alias, not a new object.",
     "char name[4]=\"Ali\" stores A,l,i,\\0. strlen(name) is 3 and sizeof name is 4. struct Student { int id; double mark; }; groups an ID and mark; Student is not a typedef unless explicitly declared as one.",
     "Can char code[3] store the C string \"ABC\" with its terminator? Explain the required size.",
     "No. Three visible characters plus the null terminator require four bytes. Use char code[4] or let the initializer determine the array size.",
     "How many bytes are needed for the C string \"Exam\", including its terminator?", ["5", "4", "3", "8 on every machine"], "A", "Four characters plus one null byte need five bytes. The string is not terminated by an additional visible character."),
    ("Files, error handling and preprocessing", "Read files safely and distinguish compilation from runtime errors.",
     "fopen returns a FILE pointer or NULL on failure. Modes r,w,a read, truncate/write, or append respectively. Check the result of each read rather than looping on feof before reading. fclose releases the stream and can itself report an error. #include and #define are preprocessing directives. A macro is textual substitution, so parenthesize arguments and avoid arguments with side effects. Header guards prevent repeated declarations within a translation unit.",
     "Read integer records using while(fscanf(fp,\"%d\",&x)==1) { total+=x; }. Check fp before the loop, distinguish malformed input from EOF if required, then close the file. A file containing 2 3 5 gives total 10.",
     "Why is #define SQUARE(x) x*x incorrect for SQUARE(2+3)? Give a safer expression macro and its remaining limitation.",
     "Expansion is 2+3*2+3, giving 11. ((x)*(x)) gives 25 here, but still evaluates x twice. Prefer a function, especially for an argument such as i++.",
     "What should control a loop that reads integer records with fscanf?", ["A fixed assumption that the file has ten records", "feof checked before the first read only", "The filename extension", "The return value of each fscanf call"], "D", "A return value of 1 confirms one successful conversion. EOF or a failed conversion must end or redirect processing."),
]

DATABASES = [
    ("Database architecture and data independence", "Distinguish conceptual data models from physical storage.",
     "A DBMS manages structured data, constraints, concurrent access and recovery. File-based systems often duplicate data and encode storage assumptions in application code. External schemas describe user views; the conceptual schema describes the logical database; the internal schema describes physical storage. Physical data independence permits storage changes without changing the logical model. Logical independence concerns changes to the conceptual schema without forcing every external view to change.",
     "A university adds an index to speed up Student(id) lookup. Tables, columns and SQL results remain unchanged. This is a physical design change. Splitting Student into Person and Enrollment is a logical redesign that may require compatibility views.",
     "Classify replacing a heap file with a B-tree index while retaining the same table definition.",
     "A physical-storage change. Applications should continue using the same logical table; query plans may change without altering query meaning.",
     "Adding an index without changing application queries illustrates which property?", ["Physical data independence", "A violation of atomicity", "A new candidate key necessarily", "Removal of all constraints"], "A", "Indexes change physical access paths. They do not necessarily change keys or logical constraints."),
    ("Relations, keys and integrity", "Choose keys and enforce relationships between tables.",
     "A relation consists of tuples over named attributes. A candidate key is a minimal set of attributes identifying a tuple; the selected candidate key becomes the primary key. A composite key has multiple attributes. Foreign keys constrain references to a key in another table. NOT NULL, UNIQUE, CHECK and foreign-key constraints express different rules. Do not rely only on a web form to protect integrity: concurrent requests and imports can bypass it.",
     "Student(student_id,name), Course(course_id,title), and Enrollment(student_id,course_id,grade) model registration. Enrollment's composite key (student_id,course_id) prevents duplicate registrations; its two foreign keys prevent references to nonexistent students or courses.",
     "Can a student's full name reliably serve as the primary key? Provide a counterexample.",
     "No: two students may share a name, and names may change. A stable student ID is preferable, with any required natural identifiers separately constrained.",
     "Which constraint prevents an enrollment referencing a nonexistent student?", ["ORDER BY", "A foreign key", "A column alias", "A GROUP BY clause"], "B", "A foreign key enforces referential integrity. Sorting, aliases and grouping do not validate references."),
    ("Entity relationships and relational mapping", "Translate one-to-many and many-to-many relationships into tables.",
     "Identify entities, attributes, cardinality and optional participation before writing SQL. Put the foreign key on the many side of a one-to-many relationship. Represent a many-to-many relationship with an associative table. Relationship attributes belong on that associative table. Keep repeating groups out of a single column when they need relational querying and integrity. Cardinality rules should be confirmed with domain users, not inferred from a single example dataset.",
     "One department employs many lecturers: Lecturer carries department_id. Many students take many courses: Enrollment links Student and Course. A grade belongs in Enrollment, because it depends on both the student and the particular course registration.",
     "Model books with multiple authors and authors with multiple books.",
     "Create Book(book_id,...), Author(author_id,...), and BookAuthor(book_id,author_id). The pair can be the associative table's primary key, with foreign keys to the parent tables.",
     "Where should the grade for a student in a specific course normally be stored?", ["Only in Student", "Only in Course", "In the Student-Course enrollment relationship", "In the DBMS configuration"], "C", "The grade describes the enrollment, not the student or course independently."),
    ("Relational algebra and joins", "Explain selection, projection and joins using small relations.",
     "Selection filters rows; projection chooses attributes. A Cartesian product pairs every row from one relation with every row from another. A join combines rows satisfying a condition. An inner join retains matches only. A left outer join also retains unmatched left rows, filling right-side columns with NULL. SQL SELECT normally retains duplicates, unlike set-based relational projection; DISTINCT changes that behavior. NULL requires IS NULL, not equality comparison.",
     "If Student contains IDs 1 and 2 but Enrollment contains only student_id=1, an inner join on student_id yields student 1. A left join starting from Student also includes student 2 with NULL enrollment fields.",
     "Write SQL to find students with no enrollment using a left join.",
     "SELECT s.student_id FROM Student s LEFT JOIN Enrollment e ON e.student_id=s.student_id WHERE e.student_id IS NULL; The tested right-side key must be non-null in real enrollment rows.",
     "Which join preserves unmatched rows from its left input?", ["Cartesian product only", "Inner join", "Self join always", "Left outer join"], "D", "Left outer join preserves every left row. Inner joins discard unmatched rows; a self join merely uses the same table twice."),
    ("SQL queries, grouping and subqueries", "Write aggregate queries with correct row and group filters.",
     "WHERE filters rows before grouping. GROUP BY forms groups; HAVING filters groups after aggregation. COUNT(*) counts rows, while COUNT(column) ignores NULL values in that column. SUM and AVG generally ignore NULL inputs. ORDER BY determines result order; without it, row order is not guaranteed. Parameterize user input rather than concatenating it into SQL. A subquery can express existence using EXISTS without multiplying outer rows.",
     "SELECT course_id, COUNT(*) AS n FROM Enrollment WHERE grade IS NOT NULL GROUP BY course_id HAVING COUNT(*)>=2; This reports courses with at least two graded enrollments. Filtering grade in WHERE removes ungraded rows before counting.",
     "Given grades 80, NULL, 60, determine COUNT(*), COUNT(grade), and AVG(grade).",
     "COUNT(*) is 3; COUNT(grade) is 2; AVG(grade) is 70. NULL is missing/unknown, not automatically zero.",
     "Which clause filters groups using COUNT(*)?", ["HAVING", "WHERE before grouping", "FROM", "CREATE TABLE"], "A", "HAVING operates on groups and may reference aggregate results. WHERE operates on individual input rows."),
    ("Functional dependencies and normalization", "Identify update anomalies and decompose a relation with justified dependencies.",
     "A functional dependency X->Y means equal X values imply equal Y values in every valid instance, not merely the current sample. In first normal form, attributes contain atomic values for the chosen model. Second normal form removes partial dependency of non-prime attributes on a proper subset of a candidate key. Third normal form restricts transitive dependency; formally, for each nontrivial X->A, X is a superkey or A is prime. BCNF requires every nontrivial determinant to be a superkey. Check lossless join and dependency preservation when decomposing.",
     "Enrollment(student_id,course_id,course_title,grade) has key (student_id,course_id), but course_id->course_title. Move course_title to Course(course_id,course_title). This removes the partial dependency while Enrollment retains the grade and foreign key.",
     "Explain the update anomaly if course_title is repeated in every enrollment row.",
     "Renaming a course requires updating many rows; missing one creates contradictory titles. A separate Course row gives one authoritative place for the title.",
     "Which dependency causes a partial-dependency problem for key (student_id,course_id)?", ["The whole key determines grade", "course_id determines course_title", "student_id and course_id jointly identify an enrollment", "A key determines itself"], "B", "course_title depends on only one component of the composite key, assuming it is non-prime."),
    ("Transactions, isolation and recovery", "Analyze concurrent updates and explain transaction guarantees.",
     "Atomicity makes a transaction all-or-nothing; consistency preserves declared and application invariants; isolation controls interference; durability preserves committed changes after supported failures. A lost update occurs when two transactions read the same old value and overwrite one another's changes. Use suitable locking, atomic updates or optimistic version checks. Isolation levels permit different anomalies and are DBMS-specific. Logs support recovery; a backup alone does not replace transaction logging or a tested restore process.",
     "A balance is 100. Two clients read 100 and independently write 90 and 80, losing one deduction. Atomic UPDATE Account SET balance=balance-amount with appropriate transaction rules avoids this read-modify-write overwrite. For a transfer, debit and credit must commit together.",
     "A transfer debits A and crashes before crediting B. Which transaction property prevents a permanently half-completed transfer?",
     "Atomicity: recovery rolls back an uncommitted partial transfer, or the complete transaction commits. Durability concerns preserving a transaction that has already committed.",
     "Which ACID property makes a transfer's debit and credit succeed or fail together?", ["Durability alone", "Isolation alone", "Atomicity", "Index selectivity"], "C", "Atomicity prevents partial transaction effects. Durability preserves committed results and isolation governs concurrency."),
    ("Procedural SQL, indexes and distributed design", "Explain when database-side logic and distribution are appropriate.",
     "A stored procedure packages database-side operations; a trigger runs on specified database events. Trigger syntax and procedural languages vary by DBMS. Keep side effects documented and test rollback behavior. Indexes can reduce reads but consume space and add write cost; inspect query plans before choosing them. Replication maintains copies, while fragmentation partitions data by rows or columns. Distributed systems require explicit consistency and failure policies. NoSQL describes multiple models, not the absence of all schemas or transactions.",
     "A B-tree on Enrollment(course_id,student_id) can help look up students in one course. It is not automatically ideal for queries filtering only student_id. Horizontal fragmentation might divide enrollment rows by campus; replication might keep a read replica of the whole table.",
     "Contrast an index with a replica and explain one cost of each.",
     "An index is an auxiliary access structure with maintenance and storage cost. A replica is another copy of data with synchronization, consistency and operational costs.",
     "Dividing a table into campus-specific subsets of rows is an example of what?", ["Vertical fragmentation", "A foreign key", "A stored procedure", "Horizontal fragmentation"], "D", "Horizontal fragmentation divides rows; vertical fragmentation divides columns, normally retaining keys for reconstruction."),
]

PACKS = {"programming-c": (PF_SOURCE, PROGRAMMING), "programming-c-lab": (PF_SOURCE, PROGRAMMING),
         "databases": (DB_SOURCE, DATABASES), "databases-lab": (DB_SOURCE, DATABASES)}
from app.seeds.nursing_revision import PACKS as NURSING_PACKS
PACKS.update(NURSING_PACKS)
from app.seeds.computing_revision import PACKS as COMPUTING_PACKS
from app.seeds.nursing_extended import PACKS as EXTENDED_NURSING_PACKS
from app.seeds.general_revision import PACKS as GENERAL_PACKS
from app.seeds.language_revision import PACKS as LANGUAGE_PACKS
PACKS.update(COMPUTING_PACKS)
PACKS.update(EXTENDED_NURSING_PACKS)
PACKS.update(GENERAL_PACKS)
PACKS.update(LANGUAGE_PACKS)
from app.seeds.science_revision import PACKS as SCIENCE_PACKS
from app.seeds.board_revision import PACKS as BOARD_PACKS
from app.seeds.practical_revision import PACKS as PRACTICAL_PACKS
from app.seeds.nursing_advanced import PACKS as ADVANCED_NURSING_PACKS
PACKS.update(SCIENCE_PACKS)
PACKS.update(BOARD_PACKS)
PACKS.update(PRACTICAL_PACKS)
PACKS.update(ADVANCED_NURSING_PACKS)
from app.seeds.integrative_revision import PACKS as INTEGRATIVE_PACKS, NURSING_ONLY_PACKS
PACKS.update(INTEGRATIVE_PACKS)
from app.seeds.curriculum_gap_lessons import extend_packs
extend_packs(PACKS)


def get_pack(subject):
    if subject.track_id == 6 and subject.canonical_key in NURSING_ONLY_PACKS:
        return NURSING_ONLY_PACKS[subject.canonical_key]
    return PACKS.get(subject.canonical_key)


def seed_reviewed_content(db):
    for subject in db.query(Subject).filter(Subject.curriculum_id.isnot(None)).all():
        pack = get_pack(subject)
        if not pack:
            continue
        source, lessons = pack
        existing = db.query(StudyUnit).filter_by(subject_id=subject.id).all()
        # Retire replaced seed-only material without deleting student history.
        # In particular, dedicated lab tasks replace the former copied theory pack.
        expected_titles = {lesson[0] for lesson in lessons}
        for old in existing:
            if old.title not in expected_titles and old.quality_note == "Original revision lesson; course coverage remains partial.":
                old.publication_status = "review_required"
                for question in db.query(MCQQuestion).filter_by(unit_id=old.id).all():
                    question.publication_status = "review_required"
                    question.quality_note = "Superseded seed lesson retained with its history."
        next_number = max([u.unit_number for u in existing] or [0]) + 1
        for lesson in lessons:
            title, objective, explanation, example, exercise, solution, stem, options, key, rationale = lesson
            unit = next((u for u in existing if u.title == title), None)
            if unit:
                continue  # Never overwrite later editorial improvements or student progress.
            number = next_number
            next_number += 1
            unit = StudyUnit(subject_id=subject.id, unit_number=number, title=title,
                notes_markdown=f"# {title}\n\n## Learning objective\n{objective}\n\n## Explanation\n{explanation}\n\n## Worked example\n{example}\n\n## Practice task\n{exercise}\n\n## Model answer\n{solution}\n\n## Source and scope\n[Curriculum or supporting reading]({source}). This is original revision material, not an official paper or a complete textbook chapter. Consult the course study plan for the official requirements and broader reading.",
                past_papers_markdown=f"# Original practice — not a past paper\n\n{exercise}\n\n## Worked answer\n{solution}\n\nNo authenticated past paper is attached to this lesson.",
                cheat_sheet_markdown=f"# Recall and self-check\n\n{objective}\n\n{rationale}\n\nBefore moving on, complete the practice task without looking at the answer.",
                viva_flashcards_json=json.dumps([{"q": exercise, "a": solution}]),
                source_url=source, publication_status="published", quality_note="Original revision lesson; course coverage remains partial.",
                estimated_read_time="10–15 min including practice", exam_frequency_tag="Original practice", is_high_yield=False,
                is_free_preview=True)
            db.add(unit)
            db.flush()
            db.add(MCQQuestion(subject_id=subject.id, unit_id=unit.id, stem=stem,
                option_a=options[0], option_b=options[1], option_c=options[2], option_d=options[3],
                correct_option=key, explanation=rationale, source_url=source,
                past_paper_ref="Original practice — not an official past paper", difficulty="Medium",
                publication_status="published", quality_note="Mapped to the lesson objective.", is_high_yield=False))
        subject.total_units = db.query(StudyUnit).filter_by(subject_id=subject.id, publication_status="published").count()
