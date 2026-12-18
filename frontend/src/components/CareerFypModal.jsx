import React, { useState } from 'react';
import {
  X, GraduationCap, Briefcase, Stethoscope, Cpu,
  CheckCircle2, ShieldCheck, ChevronRight, BookOpen,
  Award, FileText, Code2, Database, Terminal, ArrowRight,
  Sparkles, Layers
} from 'lucide-react';

/**
 * CareerFypModal - Licensure, Hospital Rotation & Final Year Project (FYP) Blueprint
 * Dedicated Senior Career Guidance for BSN & BS CS Students in Pakistan.
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */

const FYP_PROJECTS = [
  {
    id: 1,
    title: 'AI-Powered Chest X-Ray & CT Triage System',
    category: 'Computer Vision & Healthcare AI',
    problem: 'Shortage of radiologists in rural DHQ/THQ hospitals causing delayed diagnosis of pneumonia and cardiomegaly.',
    stack: 'PyTorch, DenseNet-121, FastAPI, React, DICOM Viewer, Docker',
    defenseTip: 'Be prepared to explain AUC-ROC curves, Grad-CAM heatmap explainability, and sensitivity vs specificity trade-offs.'
  },
  {
    id: 2,
    title: 'Distributed Blockchain Land Ownership Registry',
    category: 'Blockchain & Decentralized Systems',
    problem: 'Eliminates land record tampering and patwari fraud through immutable decentralized ownership ledger.',
    stack: 'Solidity, Ethereum / Polygon, Node.js, Web3.js, IPFS, PostgreSQL',
    defenseTip: 'Viva panel will scrutinize gas optimization, consensus mechanisms (PoS vs PoW), and 51% attack mitigation.'
  },
  {
    id: 3,
    title: 'Real-Time Urdu Speech-to-Code Developer Assistant',
    category: 'Natural Language Processing & Speech',
    problem: 'Enables regional developers and non-English speakers to dictate code logic and SQL queries in colloquial Urdu.',
    stack: 'OpenAI Whisper Fine-Tuned on Roman Urdu, LLaMA-3 LoRA, Electron, Python',
    defenseTip: 'Focus your viva defense on phoneme alignment, low-resource language fine-tuning, and tokenization challenges.'
  },
  {
    id: 4,
    title: 'High-Throughput Distributed Microservices Financial Gateway',
    category: 'Distributed Systems & Fintech',
    problem: 'Handles 50,000+ transactions per second for Pakistani 1LINK / Raast interbank settlement with zero data loss.',
    stack: 'Golang, Apache Kafka, Redis Cluster, PostgreSQL, Docker, Kubernetes',
    defenseTip: 'Explain distributed 2-Phase Commit (2PC) vs Saga orchestration pattern for handling distributed transaction rollbacks.'
  },
  {
    id: 5,
    title: 'IoT Precision Agriculture Soil & Irrigation Telemetry',
    category: 'Embedded Systems & IoT',
    problem: 'Optimizes water usage for wheat and cotton farming in Punjab through smart soil moisture telemetry.',
    stack: 'ESP32 Microcontrollers, LoRaWAN, MQTT Protocol, InfluxDB, Grafana, React Native',
    defenseTip: 'Emphasize deep sleep power consumption profiling and packet loss tolerance over long-range LoRa transmission.'
  },
  {
    id: 6,
    title: 'Automated University OBE Assessment & Accreditation Engine',
    category: 'Enterprise EdTech & Analytics',
    problem: 'Streamlines PEC/NCEAC OBE Course Learning Outcome (CLO) & Program Learning Outcome (PLO) matrix mapping.',
    stack: 'React, TailwindCSS, Django REST Framework, PostgreSQL, ReportLab PDF',
    defenseTip: 'Demonstrate calculation of Bloom taxonomy cognitive level attainment thresholds and direct vs indirect assessment.'
  },
  {
    id: 7,
    title: 'Autonomous Drone Pathfinding in GPS-Denied Environments',
    category: 'Robotics & Computer Vision',
    problem: 'Enables indoor search-and-rescue UAV navigation inside collapsed buildings or mines without satellite signals.',
    stack: 'ROS2 Humble, Gazebo Sim, OpenCV Visual SLAM, A* / RRT* Algorithms, Python',
    defenseTip: 'Viva examiners love asking about drift error accumulation in dead reckoning and Kalman filter sensor fusion.'
  },
  {
    id: 8,
    title: 'Zero-Trust Cloud Identity & Access Security Gateway',
    category: 'Cybersecurity & Cloud Systems',
    problem: 'Replaces perimeter VPNs with continuous device posture validation and microsegmented access controls.',
    stack: 'Rust, eBPF Kernel Probes, OAuth 2.0 / OIDC, Envoy Proxy, Redis',
    defenseTip: 'Defend your memory safety choices using Rust and detail how eBPF inspects network packets directly in Linux kernel.'
  },
  {
    id: 9,
    title: 'Pakistani Vehicle License Plate Recognition & Challan System',
    category: 'Edge AI & Smart Cities',
    problem: 'Real-time vehicle identification on Punjab Safe Cities authority CCTV streams for automated e-challan generation.',
    stack: 'YOLOv8, DeepSORT Multi-Object Tracking, EasyOCR Fine-Tuned on Sindh/Punjab Plates, Flask',
    defenseTip: 'Explain how your model handles degraded night-time lighting, high-speed motion blur, and non-standard number plates.'
  },
  {
    id: 10,
    title: 'Multi-Agent Collaborative Task Automation Swarm',
    category: 'Autonomous Multi-Agent AI',
    problem: 'Coordinates specialized autonomous AI agents (researcher, coder, verifier) to execute complex workflows in parallel.',
    stack: 'LangGraph, FastAPI, ChromaDB / Pinecone Vector Store, OpenAI API / Gemini Pro',
    defenseTip: 'Explain agent state-machine persistence, cycle-detection in dynamic DAG routing, and token budget management.'
  }
];

export default function CareerFypModal({ isOpen, onClose, defaultTrack = 'BSN' }) {
  const [activeTrack, setActiveTrack] = useState(defaultTrack); // 'BSN' | 'BSCS'
  const [activeBsnSubTab, setActiveBsnSubTab] = useState('pnc'); // 'pnc' | 'nclex' | 'wards'
  const [activeCsSubTab, setActiveCsSubTab] = useState('fyp'); // 'fyp' | 'ppsc'
  const [selectedFyp, setSelectedFyp] = useState(FYP_PROJECTS[0]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  Senior Career, Licensure &amp; FYP Blueprint Hub
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400 text-slate-950 uppercase">
                  Accredited
                </span>
              </div>
              <p className="text-xs text-indigo-100">
                PNC Licensure, NCLEX, Ward Checklists, HEC FYP Architectures &amp; PPSC Interview Prep
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Track Pill Switcher */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 flex-wrap gap-2">
          <div className="flex items-center bg-white dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold shadow-2xs">
            <button
              onClick={() => setActiveTrack('BSN')}
              className={`px-4 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                activeTrack === 'BSN' ? 'bg-brand-500 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>BS Nursing (PNC &amp; Ward Hub)</span>
            </button>
            <button
              onClick={() => setActiveTrack('BSCS')}
              className={`px-4 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                activeTrack === 'BSCS' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>BS Computer Science (FYP &amp; PPSC Hub)</span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-400">
            {activeTrack === 'BSN' ? 'Nursing study guidance — check your exam pathway' : 'HEC / NCEAC / PPSC Calibrated'}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm">
          {/* ======================================================== */}
          {/* TRACK 1: BS NURSING CAREER & LICENSURE HUB               */}
          {/* ======================================================== */}
          {activeTrack === 'BSN' && (
            <div className="space-y-5">
              {/* Sub-Tabs */}
              <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-bold">
                {[
                  { id: 'pnc', label: '1. PNC Nursing Foundations' },
                  { id: 'nclex', label: '2. NCLEX-RN ABC & Prioritization Rules' },
                  { id: 'wards', label: '3. Hospital Ward Clinical Checklists' }
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setActiveBsnSubTab(st.id)}
                    className={`flex-1 py-2 rounded-lg transition ${
                      activeBsnSubTab === st.id
                        ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs font-extrabold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* BSN SUBTAB 1: PNC NLE */}
              {activeBsnSubTab === 'pnc' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-brand-50/60 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 space-y-2">
                    <span className="font-bold text-brand-950 dark:text-brand-100 flex items-center gap-1.5 text-xs">
                      <ShieldCheck className="w-4 h-4 text-brand-600" />
                      <span>PNC nursing foundation study</span>
                    </span>
                    <p className="text-xs text-brand-900 dark:text-brand-200 leading-relaxed font-sans">
                      PNMC lists different nursing qualification pathways. These topics are supplementary study areas; a current pathway-specific examination blueprint, passing score and marking rules have not been verified.
                    </p>
                    <a href="/explore?trackId=8" className="block font-bold underline">Open PNC foundation lessons</a>
                    <a href="https://pnmc.gov.pk/nursing-curriculum/" target="_blank" rel="noopener noreferrer" className="block underline">Check PNMC qualification curricula</a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      { domain: 'Adult Health Nursing (Med-Surg)', weight: 'Study area', items: 'Cardiovascular, Respiratory, Renal failure, Diabetes & shock protocols' },
                      { domain: 'Maternal & Newborn Care (MCH)', weight: 'Study area', items: 'Normal labor stages, PPH management, APGAR scoring, Eclampsia' },
                      { domain: 'Pharmacology & Fluid Therapy', weight: 'Study area', items: 'High-alert medications, IV drip rate math, Antibiotics, Insulin administration' },
                      { domain: 'Community Health & Primary Care', weight: 'Study area', items: 'EPI vaccination schedule, Polio eradication, Waterborne outbreaks' },
                      { domain: 'Nursing Leadership & Management', weight: 'Study area', items: 'Duty roster scheduling, Incident reporting, Delegation to nursing aides' },
                      { domain: 'Bioethics & Professional Conduct', weight: 'Study area', items: 'Informed consent, Patient confidentiality, Code of Ethics, Negligence' }
                    ].map((d, i) => (
                      <div key={i} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-white">{d.domain}</span>
                          <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{d.weight}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-sans">{d.items}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BSN SUBTAB 2: NCLEX PRIORITIZATION */}
              {activeBsnSubTab === 'nclex' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-1.5">
                    <span className="font-bold text-amber-950 dark:text-amber-100 flex items-center gap-1.5 text-xs">
                      <Award className="w-4 h-4 text-amber-600" />
                      <span>The Gold-Standard ABC &amp; Maslow Prioritization Hierarchy</span>
                    </span>
                    <p className="text-xs text-amber-900 dark:text-amber-200 font-sans">
                      Always prioritize client safety using these 4 sequential rules in clinical exam scenarios:
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    {[
                      { rule: '1. Airway, Breathing, Circulation (ABCs)', desc: 'Stridor, choking, or tracheal deviation ALWAYS supersedes pain or medication administration.' },
                      { rule: '2. Acute vs Chronic Conditions', desc: 'A sudden acute change (new-onset chest tightness) takes precedence over an expected chronic symptom (longstanding COPD wheeze).' },
                      { rule: '3. Unstable vs Stable Patients', desc: 'Unstable patients exhibiting unexpected clinical deterioration must be assessed before routine postoperative follow-ups.' },
                      { rule: '4. Systemic Over Localized Symptoms', desc: 'Signs of anaphylaxis or sepsis (systemic) always take priority over a localized joint sprain or isolated skin rash.' }
                    ].map((r, i) => (
                      <div key={i} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                        <span className="font-bold text-slate-900 dark:text-white block font-heading">{r.rule}</span>
                        <p className="text-slate-600 dark:text-slate-300 font-sans text-xs">{r.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BSN SUBTAB 3: WARD CHECKLISTS */}
              {activeBsnSubTab === 'wards' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="font-bold text-rose-600 dark:text-rose-400 block font-heading">
                      Emergency Room (ER) Checklist:
                    </span>
                    <ul className="space-y-1 list-disc list-inside text-slate-600 dark:text-slate-300 font-sans">
                      <li>Rapid primary survey (ABCDE triage sequence).</li>
                      <li>Insertion of two wide-bore 16G/18G peripheral IV cannulas.</li>
                      <li>Crash cart verification (Defibrillator pads &amp; Epinephrine 1:1000).</li>
                      <li>Serial GCS (Glasgow Coma Scale) pupil reactivity charting.</li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 block font-heading">
                      Intensive Care Unit (ICU) Checklist:
                    </span>
                    <ul className="space-y-1 list-disc list-inside text-slate-600 dark:text-slate-300 font-sans">
                      <li>Ventilator-Associated Pneumonia (VAP) bundle: Head of Bed 30°–45°.</li>
                      <li>Arterial line transducer zeroing and level with phlebostatic axis.</li>
                      <li>Central Line-Associated Bloodstream Infection (CLABSI) sterile care.</li>
                      <li>Daily sedation interruption &amp; spontaneous breathing trials.</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TRACK 2: BS CS FINAL YEAR PROJECTS & PPSC CAREER HUB      */}
          {/* ======================================================== */}
          {activeTrack === 'BSCS' && (
            <div className="space-y-5">
              {/* Sub-Tabs */}
              <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-bold">
                {[
                  { id: 'fyp', label: '1. 10 HEC/NCEAC Final Year Project (FYP) Blueprints' },
                  { id: 'ppsc', label: '2. PPSC CS Lecturer (BS-17) & Technical Interview Sheet' }
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setActiveCsSubTab(st.id)}
                    className={`flex-1 py-2 rounded-lg transition ${
                      activeCsSubTab === st.id
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs font-extrabold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* CS SUBTAB 1: 10 FYP BLUEPRINTS */}
              {activeCsSubTab === 'fyp' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                  {/* Left: Project List */}
                  <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                    {FYP_PROJECTS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedFyp(p)}
                        className={`w-full p-3 rounded-2xl text-left border transition ${
                          selectedFyp.id === p.id
                            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 shadow-2xs'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-[10px] font-mono uppercase font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5">
                          FYP #{p.id} • {p.category.split('&')[0]}
                        </span>
                        <div className="font-bold text-xs leading-snug">{p.title}</div>
                      </button>
                    ))}
                  </div>

                  {/* Right: Selected FYP Deep-Dive & Defense Tips */}
                  <div className="lg:col-span-2 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                      <span className="text-[10px] font-mono font-bold uppercase text-indigo-600 dark:text-indigo-400">
                        {selectedFyp.category}
                      </span>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {selectedFyp.title}
                      </h4>
                    </div>

                    <div className="space-y-1.5">
                      <span className="font-mono text-[10px] uppercase font-bold text-slate-400 block">
                        Problem Statement &amp; Motivation:
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 font-sans leading-relaxed">
                        {selectedFyp.problem}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <span className="font-mono text-[10px] uppercase font-bold text-slate-400 block">
                        Recommended Production Tech Stack:
                      </span>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-mono text-xs text-indigo-600 dark:text-indigo-400 font-bold border border-slate-200 dark:border-slate-700">
                        {selectedFyp.stack}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-1">
                      <span className="font-bold flex items-center gap-1.5 text-[11px] text-amber-900 dark:text-amber-200 font-sans">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Senior Viva Defense Tip (What External Examiners Ask):</span>
                      </span>
                      <p className="text-amber-950 dark:text-amber-100 font-serif italic text-xs leading-relaxed">
                        "{selectedFyp.defenseTip}"
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* CS SUBTAB 2: PPSC CS LECTURER INTERVIEW SHEET */}
              {activeCsSubTab === 'ppsc' && (
                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-1">
                    <span className="font-bold text-indigo-950 dark:text-indigo-100 flex items-center gap-1.5 text-xs">
                      <Award className="w-4 h-4 text-indigo-600" />
                      <span>Punjab Public Service Commission (PPSC) CS Lecturer BS-17 Syllabus Matrix</span>
                    </span>
                    <p className="text-indigo-900 dark:text-indigo-200 font-sans">
                      Written test carries 100 marks (80% Computer Science Core + 20% General Knowledge/Pak Studies).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="font-bold text-slate-900 dark:text-white block">Operating Systems:</span>
                      <p className="text-slate-600 dark:text-slate-300 font-sans">
                        4 Coffman Deadlock Conditions (Mutual Exclusion, Hold &amp; Wait, No Preemption, Circular Wait), Banker's Algorithm, Thrashing, Page Replacement (LRU vs FIFO).
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="font-bold text-slate-900 dark:text-white block">Database Systems:</span>
                      <p className="text-slate-600 dark:text-slate-300 font-sans">
                        ACID Properties, Normal Forms (1NF, 2NF, 3NF, BCNF losslessness), B+ Tree indexing vs Hashing, Write-Ahead Logging (WAL) recovery.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="font-bold text-slate-900 dark:text-white block">Data Structures &amp; Algo:</span>
                      <p className="text-slate-600 dark:text-slate-300 font-sans">
                        Asymptotic Master Theorem, QuickSort worst-case O(n^2) pivot degradation, Dijkstra vs Bellman-Ford (negative edge cycles), Red-Black Tree rotation invariants.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="font-bold text-slate-900 dark:text-white block">Computer Networks:</span>
                      <p className="text-slate-600 dark:text-slate-300 font-sans">
                        Subnetting (CIDR prefix calculations), TCP Slow Start &amp; Congestion Avoidance (AIMD), Distance Vector vs Link State routing algorithms (OSPF vs BGP).
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
