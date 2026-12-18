from sqlalchemy.orm import Session
from app.models import Subject, ProgramTrack

def seed_bscs_8_semesters(db: Session):
    print("[Seed 3/5] Seeding all 8 Semesters of BS Computer Science (48 Subjects, 6 per Semester)...")

    # BS CS Track ID = 7
    track = db.query(ProgramTrack).filter(ProgramTrack.id == 7).first()
    if not track:
        print("BS CS Track not found, skipping...")
        return

    # Exactly 48 subjects: 6 subjects in each semester from Semester 1 to Semester 8
    bscs_subjects = [
        # Semester 1 (6 subjects)
        (1, "CS-101", "Programming Fundamentals", 4, 6, True, "C++ and Python foundational syntax, memory layout, control structures, and pointers.", "Code"),
        (1, "CS-103", "Intro to ICT", 3, 6, False, "Operating environments, Linux CLI basics, git version control, and computer history.", "Terminal"),
        (1, "CS-102", "Digital Logic Design", 4, 6, True, "Boolean algebra, 1's/2's complement arithmetic, K-Maps, multiplexers, and flip-flops.", "Cpu"),
        (1, "PHY-101", "Applied Physics", 3, 6, False, "Semiconductor physics, electromagnetism, PN junctions, and circuit analysis.", "Zap"),
        (1, "MATH-102", "Calculus & Analytical Geometry", 3, 6, True, "Limits, derivatives, integration techniques, curve sketching, and optimization.", "Calculator"),
        (1, "ENG-101CS", "Functional English", 3, 6, False, "Technical vocabulary, grammar syntax, essay comprehension, and academic communication.", "BookOpen"),

        # Semester 2 (6 subjects)
        (2, "CS-201", "Object Oriented Programming (OOP)", 4, 6, True, "Classes, encapsulation, inheritance, polymorphism, abstract classes, and design patterns.", "Code2"),
        (2, "MATH-101", "Discrete Structures", 3, 6, True, "Propositional logic, truth tables, rules of inference, relations, and mathematical induction.", "Binary"),
        (2, "GENG-201", "Expository Writing", 3, 6, False, "Technical report writing, IEEE citation standards, research abstracts, and presentations.", "FileText"),
        (2, "MATH-202", "Multivariable Calculus", 3, 6, False, "Partial derivatives, multiple integrals, gradient vectors, and divergence theorem.", "Calculator"),
        (2, "HUM-101", "Islamic Studies & Ethics", 2, 6, False, "Islamic ethical principles, social responsibility, and moral philosophy in technology.", "BookOpen"),
        (2, "HUM-102", "Ideology & Constitution of Pakistan", 2, 6, False, "Constitutional history, geopolitical significance, and professional ethical standards.", "Building2"),

        # Semester 3 (6 subjects)
        (3, "CS-301", "Data Structures & Algorithms (DSA)", 4, 6, True, "Asymptotic Big-O analysis, linked lists, stacks, queues, trees, graphs, and hash maps.", "Binary"),
        (3, "CS-302", "Computer Organization & Assembly Language (COAL)", 4, 6, True, "x86 architecture, registers, instruction sets, stack frames, and hardware interrupts.", "Cpu"),
        (3, "MATH-201", "Linear Algebra", 3, 6, True, "Matrices, determinants, eigenvalues, eigenvectors, vector spaces, and linear transformations.", "Grid"),
        (3, "STAT-201", "Probability & Statistics", 3, 6, True, "Bayes theorem, random variables, probability distributions, regression, and data testing.", "BarChart3"),
        (3, "SE-401", "Software Engineering", 3, 6, True, "Agile/Scrum, SRS documentation, UML class diagrams, design principles, and CI/CD.", "Layers"),
        (3, "HUM-201", "Civics & Community Engagement", 2, 6, False, "Civic rights, democratic principles, citizen advocacy, and public interest tech.", "Users"),

        # Semester 4 (6 subjects)
        (4, "CS-303", "Database Systems", 4, 6, True, "ER modeling, relational algebra, SQL optimization, normalization (1NF-BCNF), and ACID.", "Database"),
        (4, "CS-401", "Operating Systems", 4, 6, True, "Processes, POSIX threads, CPU scheduling, deadlocks, virtual memory, and file systems.", "Terminal"),
        (4, "CS-402", "Design & Analysis of Algorithms", 3, 6, True, "Divide & conquer, greedy methods, dynamic programming (DP), graph algorithms, and NP-completeness.", "GitBranch"),
        (4, "CS-404", "Theory of Automata", 3, 6, True, "DFA, NFA, regular expressions, context-free grammars (CFG), and Turing machines.", "BrainCircuit"),
        (4, "CS-405", "Computer Architecture", 3, 6, True, "RISC vs CISC pipelines, superscalar execution, branch prediction, and cache memory hierarchies.", "Cpu"),
        (4, "ENG-201", "Technical & Business Writing", 3, 6, False, "Project proposals, formal engineering RFP responses, business correspondence, and executive summaries.", "FileSpreadsheet"),

        # Semester 5 (6 subjects)
        (5, "CS-403", "Computer Networks", 4, 6, True, "OSI 7-layer model, TCP/IP, subnetting (CIDR), routing protocols (OSPF/BGP), and sockets.", "Network"),
        (5, "CS-502", "Compiler Construction", 3, 6, True, "Lexical analysis (lex), syntax parsing (LL/LR), semantic analysis, and intermediate code generation.", "FileCode"),
        (5, "CS-501", "Artificial Intelligence", 3, 6, True, "A* search, minimax alpha-beta pruning, knowledge representation, CSP, and heuristics.", "Sparkles"),
        (5, "MATH-301", "Numerical Computing", 3, 6, False, "Root-finding algorithms (Newton-Raphson), interpolation, numerical integration, and error analysis.", "Calculator"),
        (5, "CS-503", "Web Technologies (Full-Stack MERN)", 3, 6, True, "Modern React, Node.js/FastAPI backend, RESTful APIs, JWT security, and state management.", "Globe"),
        (5, "CS-505", "Human-Computer Interaction", 3, 6, False, "UI/UX heuristics, usability evaluation, wireframing, cognitive load theory, and accessibility.", "Layout"),

        # Semester 6 (6 subjects)
        (6, "CS-504", "Information Security", 3, 6, True, "Cryptography (AES/RSA), hashing, OWASP Top 10 vulnerabilities, authentication, and firewalls.", "Shield"),
        (6, "CS-602", "Parallel & Distributed Computing", 3, 6, True, "MapReduce, RPC, consensus algorithms (Raft/Paxos), fault tolerance, and concurrency.", "Share2"),
        (6, "CS-601", "Machine Learning", 3, 6, True, "Supervised learning (regression, SVM, random forests), clustering, PCA, and model evaluation.", "TrendingUp"),
        (6, "CS-603", "Mobile App Development", 3, 6, True, "Cross-platform mobile apps (React Native/Flutter), native device APIs, and app stores.", "Smartphone"),
        (6, "CS-605", "Advanced Database Management Systems", 3, 6, True, "NoSQL engines (MongoDB/Redis), distributed query optimization, sharding, and replication.", "Database"),
        (6, "HUM-601", "Professional Practices", 2, 6, False, "PECA Act 2016, intellectual property rights, software patents, and privacy regulations.", "FileText"),

        # Semester 7 (6 subjects)
        (7, "CS-701", "Data Science & Big Data", 3, 6, True, "Pandas, Spark, Hadoop ecosystem, data wrangling, and predictive feature engineering.", "PieChart"),
        (7, "CS-604", "Cloud Computing & DevOps", 3, 6, True, "Docker containers, Kubernetes orchestration, AWS/GCP architecture, and microservices.", "Cloud"),
        (7, "CS-703", "Digital Image Processing", 3, 6, False, "Spatial/frequency domain filtering, edge detection, morphological transforms, and image compression.", "Eye"),
        (7, "MGT-701", "Entrepreneurship", 2, 6, False, "Lean startup methodology, business model canvas, venture capital pitching, and market validation.", "Award"),
        (7, "CS-704", "Deep Learning & NLP", 3, 6, True, "CNNs, RNNs/LSTMs, Transformers, Attention mechanisms, PyTorch, and LLM fine-tuning.", "Cpu"),
        (7, "FYP-701", "Final Year Project I (FYP-I)", 3, 6, True, "Capstone research proposal, architectural design, literature review, and prototype defense.", "Award"),

        # Semester 8 (6 subjects)
        (8, "CS-702", "Cyber Security & Ethical Hacking", 3, 6, True, "Kali Linux tools, network reconnaissance (nmap/Wireshark), Metasploit, and ethical hacking.", "Lock"),
        (8, "CS-802", "Blockchain Architecture", 3, 6, True, "Distributed ledgers, proof-of-work/stake consensus, Solidity smart contracts, and Web3 dApps.", "Boxes"),
        (8, "SE-801", "Software Quality Assurance (SQA)", 3, 6, True, "Black/white-box test design, automated testing (Selenium/Jest), code coverage, and ISO 9001 standards.", "CheckCircle2"),
        (8, "CS-803", "Internet of Things (IoT)", 3, 6, True, "Microcontrollers (ESP32/Arduino), MQTT protocols, sensor networks, and edge computing.", "Radio"),
        (8, "MGT-801", "Principles of Management", 3, 6, False, "Organizational behavior, project scheduling, resource allocation, and team leadership.", "Briefcase"),
        (8, "FYP-801", "Final Year Project II (FYP-II)", 3, 6, True, "Production deployment, comprehensive thesis submission, performance benchmarks, and external viva.", "Award")
    ]

    for sem, code, name, ch, units, high_demand, desc, icon in bscs_subjects:
        existing = db.query(Subject).filter(Subject.track_id == 7, Subject.code == code).first()
        if not existing:
            sub = Subject(
                track_id=7,
                level_number=sem,
                code=code,
                name=name,
                credit_hours=ch,
                total_units=units,
                is_high_demand=high_demand,
                description=desc,
                icon=icon
            )
            db.add(sub)
        else:
            # Update semester/name if shifted
            existing.level_number = sem
            existing.name = name
            existing.credit_hours = ch
            existing.total_units = units
            existing.description = desc
            existing.icon = icon

    db.commit()
    print("[OK] All 48 Subjects of BS Computer Science seeded successfully (6 per semester).")
