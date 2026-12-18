"""Original worked lessons for gaps found in official computing course outcomes."""
from app.seeds.computing_revision import L

LOAN_SCHEMA = '''PRAGMA foreign_keys = ON;
CREATE TABLE Member (member_id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE Copy (copy_id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE Loan (
    loan_id INTEGER PRIMARY KEY,
    member_id INTEGER NOT NULL REFERENCES Member(member_id),
    copy_id INTEGER NOT NULL REFERENCES Copy(copy_id),
    borrowed_on TEXT NOT NULL,
    returned_on TEXT,
    CHECK (returned_on IS NULL OR returned_on >= borrowed_on)
);
CREATE UNIQUE INDEX one_open_loan ON Loan(copy_id) WHERE returned_on IS NULL;
INSERT INTO Member VALUES (1, 'Sam');
INSERT INTO Copy VALUES (10, 'Logic workbook');
INSERT INTO Loan VALUES (100, 1, 10, '2026-11-15', NULL);
'''

MATCH_CODE = '''def matches(text, pattern):
    result = []
    for start in range(len(text) - len(pattern) + 1):
        for j in range(len(pattern)):
            if text[start + j] != pattern[j]:
                break
        else:
            result.append(start)
    return result
'''

BFS_CODE = '''from collections import deque

def shortest_path(graph, start, goal):
    frontier = deque([start])
    parent = {start: None}
    while frontier:
        node = frontier.popleft()
        if node == goal:
            path = []
            while node is not None:
                path.append(node)
                node = parent[node]
            return path[::-1]
        for neighbor in graph.get(node, []):
            if neighbor not in parent:
                parent[neighbor] = node
                frontier.append(neighbor)
    return None
'''

ADDITIONS = {
'mdcat-physics': [L('Vector components, dot products and perpendicular results',
 'Add two-dimensional vectors and distinguish scalar from vector products.',
 'Resolve each vector into components along the same perpendicular axes before adding it. If a vector has magnitude A and makes angle theta from positive x, its components are A cos(theta) and A sin(theta). Add x components and y components separately. The result magnitude is sqrt(Rx²+Ry²); identify the quadrant before reporting direction. The magnitude of a sum is not generally the sum of magnitudes.\n\nThe dot product A·B=AxBx+AyBy equals |A||B|cos(theta) and gives a scalar. It measures alignment and appears in work by a constant force. A zero dot product between two nonzero vectors means they are perpendicular. The cross product in three dimensions is a vector perpendicular to both inputs, with magnitude |A||B|sin(theta) and direction from the right-hand rule. Reversing the order reverses its sign. The cross product of a vector with itself is zero. Do not use the sine formula for the dot product or treat the scalar dot result as a direction.\n\nFor vectors in the xy plane, the z component of A×B is AxBy−AyBx. State the coordinate convention. Angle formulas involving division by magnitudes require both vectors to be nonzero; the angle with a zero vector is undefined.',
 'Let A=(3,4,0) and B=(4,−3,0). Their sum is (7,1,0), of magnitude sqrt(50). The dot product is 12−12=0, so they are perpendicular. A×B=(0,0,3×(−3)−4×4)=(0,0,−25). Both input magnitudes are 5, consistent with cross-product magnitude 25.',
 'For P=(2,0,0) and Q=(1,3,0), calculate P+Q, P·Q and P×Q. Explain why the last two answers have different mathematical types.',
 'P+Q=(3,3,0), P·Q=2 (a scalar), and P×Q=(0,0,6) (a vector). Q×P=(0,0,−6). The dot product measures alignment; the cross product encodes perpendicular orientation. Original rubric: component addition (2), dot product (2), cross product and sign (4), interpretation (2).',
 'For A=(3,4) and B=(4,−3), what is A·B?',
 ['0','25','−25','7'],
 'The dot product is 3×4+4×(−3)=0. The value 25 is the product of magnitudes, without the cosine. −25 is the z component of the corresponding cross product. 7 adds only the x components.')],
'mdcat-biology': [L('Enzyme inhibition and interpreting activity curves',
 'Distinguish competitive inhibition from an ideal noncompetitive case using controlled comparisons.',
 'An inhibitor decreases enzyme-catalyzed reaction activity. Reversible competitive inhibition involves competition at the active site. In the simple Michaelis–Menten model it increases the apparent Km while leaving Vmax unchanged: enough substrate can approach the same limiting rate. This does not mean every inhibitor is overcome by adding substrate.\n\nIn ideal pure noncompetitive inhibition, the inhibitor binds free enzyme and enzyme–substrate complex equally well at a distinct site; Vmax decreases and Km stays unchanged. Mixed inhibition is more general and can change both parameters. Avoid equating every allosteric inhibitor with pure noncompetitive kinetics. Irreversible inhibition reduces active enzyme through persistent inactivation and is a different distinction from reversible binding location.\n\nTo compare activity curves, keep enzyme amount, temperature, pH and measurement conditions controlled. Plot initial rate against substrate concentration. A difference at one substrate concentration alone does not establish a mechanism. An enzyme-free or appropriate blank control can expose background signal. Interpret observations within the stated model and do not infer a clinical drug dose or patient treatment from a classroom rate curve.',
 'A control approaches a limiting initial rate of 100 arbitrary units. With inhibitor X, the curve approaches 100 but needs more substrate to reach 50. This is compatible with simple competitive inhibition. With inhibitor Y, the limit is 60 and half-limit occurs at the same substrate concentration as the control’s half-limit; that is compatible with the ideal pure noncompetitive case.',
 'An inhibitor reduces the observed rate at one substrate concentration. Can you identify its mechanism? Describe a better experiment and distinguish observed evidence from the proposed model.',
 'No single rate determines the mechanism. Measure initial rates over a suitable substrate series, with and without inhibitor, controlling enzyme amount and conditions. Compare estimated limiting rate and substrate dependence; include blanks and replicates. A kinetic pattern supports a model but does not alone prove a molecular binding site. Original rubric: limitation (2), experimental controls (3), rate-series design (3), cautious interpretation (2).',
 'In the simple reversible competitive model, what happens to apparent Km and Vmax?',
 ['Apparent Km increases; Vmax is unchanged','Both necessarily fall','Km is unchanged; Vmax falls','All enzyme molecules are permanently destroyed'],
 'Competitive binding reduces apparent substrate affinity, but sufficiently high substrate approaches the original Vmax. The third choice describes ideal pure noncompetitive behavior; irreversible destruction is not the reversible competitive model.')],
'databases': [L('A small library database: requirements to acceptance tests',
 'Design and test an integrity-constrained database for a small lending service.',
 'Start with business rules: a member can borrow many physical copies over time; each copy can have at most one open loan; returned loans remain as history. Distinguish a physical copy from a title: two copies of the same title may be borrowed simultaneously. The miniature design below keeps the title on Copy for brevity; a production catalog normally separates bibliographic titles, authors and copies. A loan is an event with its own identity, not a current borrower field on Copy. Stable keys preserve identity even when a name changes.\n\nThe foreign keys prevent references to missing members or copies. NOT NULL handles required values, while the partial unique index enforces one open loan per copy. A CHECK that compares a nullable date alone would not make that date mandatory. ISO-formatted date strings sort chronologically only if validated and consistently formatted; PostgreSQL DATE columns provide a stronger choice. Validate dates and borrowing permissions in the application as well.\n\nWrite acceptance tests before a user interface. Reject an unknown member; reject a second open loan; allow borrowing after the previous loan is returned; preserve past events. Perform closing and opening operations in suitable transactions. Do not implement the one-open-loan rule with only an application SELECT followed by an INSERT: concurrent requests can both observe availability. The unique index is the final integrity check. Add reports for overdue loans only after agreeing due dates and the policy for extensions. This exercise does not claim a complete library management system.',
 'Run this SQLite demonstration in a temporary database:\n\n```sql\n'+LOAN_SCHEMA+'```\n\nAttempting another open loan for copy 10 fails. Set returned_on to 2026-11-16 on loan 100; a new open loan can then be inserted. The old row remains as history.',
 'Add member 2 and attempt: (a) an open loan for missing copy 99; (b) a second open loan for copy 10; (c) a valid loan after returning loan 100. Specify expected outcomes and a query listing available copies.',
 'The first two inserts must fail due to foreign-key and unique constraints. The third succeeds after closing loan 100. Available copies: SELECT c.copy_id FROM Copy c WHERE NOT EXISTS (SELECT 1 FROM Loan l WHERE l.copy_id=c.copy_id AND l.returned_on IS NULL). Assess design (3), integrity constraints (3), positive/negative tests (3), and stated limitations (1), out of 10; this is an original practice rubric.',
 'Two borrowers request the same available copy concurrently. What should prevent two open loans?',
 ['A database uniqueness rule for an open loan per copy','Only a prior availability SELECT','Alphabetical sorting of members','Deleting all previous loans'],
 'The database constraint is checked when writing even under concurrent requests. A read-before-write check can race; sorting has no integrity effect, and deleting history does not establish safe concurrency.')],
'discrete': [L('Loop invariants as a bridge from proof to program',
 'Prove a loop result by initialization, preservation and termination.',
 'An invariant is a statement that is true at a chosen loop boundary every time control reaches it. Partial correctness means that if execution terminates, the result satisfies its specification. Total correctness additionally requires termination. Tests examine selected executions; a proof covers every input satisfying its assumptions. Specify the input domain and arithmetic model before proving a claim. Python integers avoid fixed-width overflow in this example; the same arithmetic in a bounded integer type needs an overflow precondition.\n\nTo compute 1+...+n for an integer n>=0, initialize i=0 and total=0, then repeat i=i+1; total=total+i while i<n. At the loop head, use 0<=i<=n and total=i(i+1)/2. Initialization holds at zero. Preservation follows because the new total is i(i+1)/2+(i+1)=(i+1)(i+2)/2. When the guard is false, i>=n; the invariant also says i<=n, so i=n. The postcondition follows. The nonnegative integer n−i decreases by one each iteration, proving termination.\n\nAn invariant can be true but too weak to prove the desired result. For example, total>=0 does not identify the exact sum. It can also fail initially: total=n(n+1)/2 is generally not true before the loop. Proof obligations force these distinctions into the open. This technique supports assertions and program verification; it is not a substitute for confirming that the specification matches the user’s real requirement.',
 'For n=4, loop-head pairs (i,total) are (0,0),(1,1),(2,3),(3,6),(4,10). Each satisfies total=i(i+1)/2. Reversing the update order to total=total+i followed by i=i+1 produces 6 instead of 10 and breaks the chosen invariant.',
 'Prove that a loop initialized with i=0 and total=0, adding 2*i+1 to total before incrementing i until i=n, computes n². State the invariant and termination argument.',
 'Invariant: 0<=i<=n and total=i². The update gives i²+2i+1=(i+1)². At exit i=n, so total=n². Variant n−i decreases to zero. Check n=0 explicitly. Original rubric: initialization (2), preservation (3), exit argument (3), termination and assumptions (2).',
 'Which statement establishes termination of the summation loop for n>=0?',
 ['The nonnegative integer n−i decreases each iteration','The output is positive in one test','The variable total exists','The loop contains an addition'],
 'A decreasing nonnegative integer variant rules out infinitely many iterations. A sample test or the presence of an arithmetic operation cannot establish termination for every permitted input.')],
'algorithms': [L('String matching with explicit boundary cases',
 'Implement overlapping substring matches and justify the bounds and cost.',
 'A pattern match at position s means every pattern character agrees with the corresponding text character starting at s. With text length n and pattern length m, legal starts run from 0 through n−m inclusive. Moving the start by one permits overlaps. The inner loop stops on a mismatch; only exhausting all m characters establishes a match. In Python the else attached to a for-loop executes when the loop finishes without break. It is not attached to the if-statement.\n\nThe simple algorithm checks at most m characters at each legal start, giving O((n−m+1)m) time when 0<m<=n, plus space for reported positions. Repetitive strings can force long matching prefixes at many starts. More advanced methods reuse information about prefixes or character shifts rather than restarting blindly. Do not label the simple nested-loop algorithm linear in general. Here the empty pattern is defined to match at every boundary 0..n. If m>n there are no legal starts. These are explicit API choices and must be tested. Character indexing here follows Python string elements; it is not grapheme-cluster matching or locale-sensitive text search.',
 '```python\n'+MATCH_CODE+'```\n\nFor text="ABABA" and pattern="ABA", the result is [0,2]. For "AAAA" and "AA", it is [0,1,2]. The second case tests overlap handling.',
 'Trace matches("BANANA", "ANA"). Test an empty pattern, a pattern longer than its text and a mismatch at the last possible start. Explain why jumping by the pattern length after a match is wrong for this contract.',
 'BANANA yields [1,3]. An empty pattern in BANANA yields [0,1,2,3,4,5,6]. A longer pattern yields []. Jumping by m may miss overlapping occurrences; advance the candidate start by one. Original rubric: correct matches (3), boundary cases (3), overlap explanation (2), complexity argument (2).',
 'What should matches("AAAA", "AA") return under the overlapping-match contract?',
 ['[0,1,2]','[0,2]','[1,2,3]','[0,1,2,3]'],
 '[0,1,2] includes every legal zero-based start. [0,2] misses an overlap; [1,2,3] shifts the indexing; start 3 does not leave two characters.')],
'ai': [L('Python data structures and search frontiers',
 'Use lists, dictionaries, iteration and a queue to implement unweighted graph search.',
 'Represent a graph as a dictionary from a node label to its outgoing neighbors. A dictionary of parents records both discovery and how to reconstruct a path. A deque provides a FIFO frontier: remove from the left, append on the right. Mark a node discovered when adding it, not after removal, so multiple incoming edges do not repeatedly enqueue it. The function returns a list for a reachable goal and None when no route exists. This explicit distinction is preferable to returning an ambiguous empty list.\n\nBreadth-first search explores increasing edge counts, so its first discovered route to the goal is shortest by number of edges in an unweighted graph. It does not minimize arbitrary edge costs. If the graph changes during the search, the usual fixed-graph reasoning may not apply. In an adjacency-list representation, the work is O(V+E) over the reachable part and the frontier/parent map require O(V) storage. Traversal ordering breaks ties between equal-length paths. This miniature implementation assumes node labels are hashable and that None is reserved for the parent sentinel. Production implementations should document or enforce that assumption.',
 '```python\n'+BFS_CODE+'```\n\nWith graph={"S":["A","B"],"A":["G"],"B":["C"],"C":["G"]}, shortest_path(graph,"S","G") returns ["S","A","G"]. Queue order explores both one-edge neighbors before a deeper alternative.',
 'Test a cycle, an unreachable goal, start equal to goal and two shortest routes. Then explain what fails if edges carry different costs but the program is unchanged.',
 'The parent dictionary prevents repeated discovery on cycles. Unreachable returns None. Equal start and goal returns [start]. Neighbor order selects among tied shortest routes. Different weights require a suitable weighted-path algorithm; fewest edges can cost more. Original rubric: cases (4), frontier trace (2), complexity (2), weighted-graph limitation (2).',
 'Why does the example record a parent when enqueuing a neighbor?',
 ['To mark discovery and avoid duplicate queue entries','To sort nodes alphabetically','To prove every edge has equal cost','To remove the need for a frontier'],
 'Recording discovery on enqueue prevents repeated scheduling through multiple edges. It neither sorts labels nor validates weights, and the queue still controls expansion order.')],
'data-structures': [L('Data structure selection and operation costs',
 'Choose a representation from its required operations and justify worst-case or expected costs.',
 'A complexity claim must name the operation, input size and assumptions. An array supports constant-time indexing, but inserting at the front moves existing elements. A linked list allows a constant-time splice when the needed node references are already known; locating that position may still take linear time. A stack offers LIFO access and a queue FIFO access. A hash table commonly provides expected constant-time lookup under suitable hashing and load management, but collisions can degrade performance. An unbalanced search tree can become a chain; sorted input is an important counterexample.\n\nUse a workload table before choosing a structure. A print queue needs efficient enqueue and dequeue, not random access. A ranking service may need ordered iteration or range queries, which a basic hash table does not provide. Account for memory, locality and implementation complexity alongside asymptotic bounds. Amortized cost distributes expensive occasional operations over a sequence; it is different from average cost under a probability distribution. A resizing dynamic array may have constant amortized append cost while an individual append takes linear time. State which guarantee matters for a deadline-sensitive operation.',
 'Appending 5 items to capacity 4 may require allocation and copying 4 existing items on the fifth append. The exceptional operation is O(n), even if repeated doubling gives amortized O(1) append. Inserting sorted keys into a plain BST can produce height n and O(n) search.',
 'Choose representations for (a) undo history, (b) a FIFO help desk queue, (c) arbitrary key lookup and (d) sorted range queries. Explain one misleading complexity claim for each.',
 'Use a stack, queue/deque, hash table and balanced search tree respectively. A stack does not support arbitrary-history access cheaply; a list with front deletion can make a queue linear per removal; hash lookup is not universally worst-case O(1); an unbalanced BST is not guaranteed logarithmic. Original rubric: choices (4), assumptions (4), realistic tradeoffs (2).',
 'A singly linked list can delete a known next node in constant time. Does that imply deleting a node by value is always constant time?',
 ['No; finding its predecessor may take linear time','Yes; all linked-list operations are constant time','Yes; pointers sort values automatically','No; deletion is impossible in a linked list'],
 'The splice and the search are separate operations. Searching by value may scan n nodes; pointer-based storage does not make all operations constant-time or automatically sorted.')],
}


def extend_packs(packs):
    for key, additions in ADDITIONS.items():
        source, existing = packs[key]
        titles = {row[0] for row in existing}
        packs[key] = (source, existing + [row for row in additions if row[0] not in titles])
