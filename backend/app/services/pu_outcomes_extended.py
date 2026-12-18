"""Paraphrased introductory CLO mappings, official PU PDFs checked 2026-11-15.
An empty lesson list is a documented gap, not an inferred equivalence.
"""
ROOT = 'https://pu.edu.pk/document/merit/exam/'

SAMPLES = {
'CC-110': (ROOT+'1738648187BS%20Computer%20Science%20CC-110.pdf', [
 ('CLO1','Explain gates and elementary digital circuits.',['Binary representation and Boolean simplification']),
 ('CLO2','Explain how common circuit components operate in digital systems.',['Combinational circuits: adders and multiplexers','Sequential circuits and finite-state design']),
 ('CLO3','Turn a scenario into a digital circuit design.',['Sequential circuits and finite-state design']),
]),
'CC-211': (ROOT+'1751539215CC-211.pdf', [
 ('CLO1','Explain the object-oriented approach.',['Objects, invariants and encapsulation']),
 ('CLO2','Identify collaborating objects and relationships for a solution.',['Inheritance, polymorphism and composition']),
 ('CLO3','Model a problem with object-oriented design principles.',['Objects, invariants and encapsulation','Inheritance, polymorphism and composition']),
 ('CLO4','Evaluate an object-oriented implementation.',['Resource lifetime, exceptions and object testing']),
]),
'CC-212': (ROOT+'1770889102CC-212%20Software%20Engineering.pdf', [
 ('CLO1','Describe development processes and engineering activities.',['Lifecycle choices, risk and controlled change']),
 ('CLO2','Model a medium-sized software system.',['Requirements with observable acceptance criteria']),
 ('CLO3','Apply testing and quality-assurance practices.',['Testing levels, boundaries and defect evidence']),
 ('CLO4','Explain project scheduling, effort and cost estimates, and risk analysis.',['Lifecycle choices, risk and controlled change']),
]),
'CC-213': (ROOT+'1770889119CC-213%20Data%20Structures.pdf', [
 ('CLO1','Implement data structures and use their operations in small applications.',['Arrays, linked structures, stacks and queues','Search trees, heaps and hashing']),
 ('CLO2','Determine the complexity of simple algorithms.',['Data structure selection and operation costs']),
 ('CLO3','Use data structures in another application domain.',['Graph representations and traversals']),
 ('CLO4','Design a new structure and algorithm for a problem.',[]),
]),
'CC-214': (ROOT+'1770889167CC-214%20Computer%20Networks.pdf', [
 ('CLO1','Explain networking terminology and major technologies.',['Layering, encapsulation and addressing']),
 ('CLO2','Explain the responsibilities of Internet protocol layers.',['Layering, encapsulation and addressing']),
 ('CLO3','Identify devices, protocols and their roles in an internetwork.',['IPv4 subnets and route selection']),
 ('CLO4','Analyze protocol behavior and networking performance.',['Reliable transport, congestion and application semantics']),
 ('CLO5','Construct networks with different topologies.',[]),
]),
'CC-312': (ROOT+'1770889186CC-312%20Information%20Security.pdf', [
 ('CLO1','Explain security design, cryptography, risk and professional responsibilities.',['Threat modeling, least privilege and trust boundaries','Hashing, encryption and credential storage']),
 ('CLO2','Discuss professional, ethical and legal responsibilities in security.',[]),
 ('CLO3','Apply security and risk-management tools to protect information and privacy.',['Injection, session revocation and secure testing']),
 ('CLO4','Choose techniques suitable for a security problem.',['Threat modeling, least privilege and trust boundaries']),
]),
'CC-310': (ROOT+'1782212299CC-310%20Artificial%20Intelligence2.pdf', [
 ('CLO1','Explain essential Python language constructs.',['Python data structures and search frontiers']),
 ('CLO2','Explain foundational artificial-intelligence concepts.',['State-space search and admissible heuristics','Training, validation, leakage and classification measures']),
 ('CLO3','Implement AI methods and investigate example applications.',['Python data structures and search frontiers']),
]),
'CC-313': (ROOT+'1782212320CC-313%20Analysis%20of%20Algorithms3.pdf', [
 ('CLO1','Distinguish favorable, average-under-assumptions and unfavorable algorithm behavior.',['Asymptotic analysis and recurrences']),
 ('CLO2','Identify input properties and assumptions that change performance.',['Greedy choice, dynamic programming and counterexamples']),
 ('CLO3','Estimate time and memory requirements of simple algorithms.',['Asymptotic analysis and recurrences']),
 ('CLO4','Compare common complexity categories.',['Shortest paths and computational difficulty']),
 ('CLO5','Use asymptotic notation to justify growth bounds.',['Asymptotic analysis and recurrences']),
 ('CLO6','Choose and apply exhaustive, greedy, divide-and-conquer or dynamic-programming approaches.',['Greedy choice, dynamic programming and counterexamples']),
 ('CLO7','Solve graph problems using shortest-path and spanning-tree algorithms.',['Shortest paths and computational difficulty']),
 ('CLO8','Trace or implement a pattern-search algorithm.',['String matching with explicit boundary cases']),
]),
'DC-320': (ROOT+'1782212331DC-320%20Theory%20of%20Automata%20and%20Formal%20Languages3.pdf', [
 ('CLO1','Explain central models and notation of formal-language theory.',['DFA states as remembered information','Grammars, stacks and the limits of computation']),
 ('CLO2','Prove claims about languages and computing models.',[]),
 ('CLO3','Construct automata, regular expressions and context-free grammars.',['DFA states as remembered information','Grammars, stacks and the limits of computation']),
 ('CLO4','Convert equivalent representations among NFAs, DFAs and regular expressions.',['Regular expressions, NFAs and language equivalence']),
 ('CLO5','Specify a Turing machine for a simple operation.',[]),
 ('CLO6','Distinguish and manipulate regular and context-free language descriptions.',['Grammars, stacks and the limits of computation']),
]),
'DC-321': (ROOT+'1782212343DC-321%20Human%20Computer%20Interaction2.pdf', [
 ('CLO1','Explain different paradigms of human-computer interaction.',['User tasks, research and prototype fidelity']),
 ('CLO2','Explain interface-design guidance and evaluation methods.',['Usability tasks, metrics and interpretation','Accessible interaction and recoverable errors']),
 ('CLO3','Explain cognitive models used in interaction design.',[]),
 ('CLO4','Explain mediated collaboration, pervasive computing and associated technologies.',[]),
]),
'DC-322': (ROOT+'1782212364DC-322%20Computer%20Architecture2.pdf', [
 ('CLO1','Explain how processor, instruction set, memory and input/output cooperate.',['Pipelines, dependencies and branch hazards']),
 ('CLO2','Compare hardwired and microprogrammed processor control.',[]),
 ('CLO3','Explain input/output processes appropriate to different devices.',[]),
 ('CLO4','Explain memory-engineering techniques including caching and virtual memory.',['Cache locality, mapping and effective access time']),
]),
'EC-330': (ROOT+'1782212392EC-330%20Web%20Technologies2.pdf', [
 ('CLO1','Describe web application components and implementation languages.',['HTTP contracts, authorization and caching']),
 ('CLO2','Compare approaches to building web applications.',['Semantic HTML, forms and layout','JavaScript state, events and asynchronous requests']),
 ('CLO3','Implement a web application.',['JavaScript state, events and asynchronous requests','HTTP contracts, authorization and caching']),
]),
}
