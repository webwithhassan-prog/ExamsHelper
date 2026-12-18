import React, { useState, useEffect, useRef } from 'react';
import {
  Activity, Heart, Volume2, VolumeX, Play, Pause, SkipBack, SkipForward,
  RotateCcw, Cpu, Layers, GitBranch, ArrowRight, CheckCircle2,
  AlertCircle, ShieldCheck, Zap, Stethoscope, ChevronRight, Binary, Code, Sparkles
} from 'lucide-react';

/**
 * ClinicalCodeVisualizer
 * 1. BSN: 12-Lead ECG Rhythm Analyzer & Pure Web-Audio Heart/Lung Auscultation Synthesizer
 * 2. BS CS: Visual Pointer/Memory Stack, AVL Tree Rotations, QuickSort & Dijkstra Debugger
 *
 * ZERO-EMOJI COMPLIANT: Exclusively uses lucide-react SVG icons.
 */

// ==================== BSN ECG RHYTHMS ====================
const ECG_RHYTHMS = [
  {
    id: 'nsr',
    name: 'Normal Sinus Rhythm (NSR)',
    rate: '72 bpm (Regular)',
    prInterval: '0.16 sec (Normal: 0.12-0.20s)',
    qrsDuration: '0.08 sec (Normal: <0.12s)',
    severity: 'Normal Baseline',
    severityColor: 'emerald',
    description: 'Upright P-wave preceding every uniform QRS complex with regular R-R intervals. Normal SA node depolarization.',
    nursingAction: 'Continue routine vital signs monitoring. Baseline reference for clinical comparisons.',
    svgPath: 'M 0,50 L 30,50 Q 40,42 50,50 L 70,50 L 75,60 L 85,10 L 95,75 L 100,50 L 120,50 Q 140,35 160,50 L 200,50 L 230,50 Q 240,42 250,50 L 270,50 L 275,60 L 285,10 L 295,75 L 300,50 L 320,50 Q 340,35 360,50 L 400,50',
  },
  {
    id: 'afib',
    name: 'Atrial Fibrillation (A-Fib)',
    rate: '110-140 bpm (Irregularly Irregular)',
    prInterval: 'Not Measurable (Absent P-waves)',
    qrsDuration: '0.08 sec (Narrow QRS)',
    severity: 'High Thromboembolic Risk',
    severityColor: 'amber',
    description: 'Chaotic fibrillatory baseline waves with completely variable R-R intervals. Loss of atrial kick decreases cardiac output by 20-30%.',
    nursingAction: 'Assess ventricular rate; administer rate-control agents (Beta-blockers/Diltiazem) & anticoagulants (Heparin/Warfarin) to prevent ischemic stroke.',
    svgPath: 'M 0,50 Q 10,48 20,52 Q 30,47 40,51 L 45,60 L 53,15 L 61,70 L 66,50 Q 80,47 95,53 Q 110,48 125,52 L 130,58 L 138,12 L 146,72 L 151,50 Q 170,48 190,52 Q 210,47 230,51 L 235,59 L 243,14 L 251,71 L 256,50 Q 280,48 310,52 L 315,60 L 323,15 L 331,70 L 336,50 L 400,50',
  },
  {
    id: 'vtach',
    name: 'Ventricular Tachycardia (V-Tach)',
    rate: '180 bpm (Rapid & Regular)',
    prInterval: 'Absent (AV Dissociation)',
    qrsDuration: '0.18 sec (Wide, Sawtooth Monomorphic)',
    severity: 'Life-Threatening Emergency',
    severityColor: 'rose',
    description: 'Wide, bizarre, monomorphic tombstone complexes originating from an ectopic ventricular pacemaker. Cardiac output critically impaired.',
    nursingAction: 'Check carotid pulse immediately! Pulse present: prepare Amiodarone or synchronized cardioversion. Pulseless: shout for Crash Cart, start CPR and immediate Defibrillation.',
    svgPath: 'M 0,50 Q 20,0 40,50 Q 60,100 80,50 Q 100,0 120,50 Q 140,100 160,50 Q 180,0 200,50 Q 220,100 240,50 Q 260,0 280,50 Q 300,100 320,50 Q 340,0 360,50 Q 380,100 400,50',
  },
  {
    id: 'vfib',
    name: 'Ventricular Fibrillation (V-Fib)',
    rate: 'Indeterminate (Chaotic Quivering)',
    prInterval: 'None',
    qrsDuration: 'None (Chaotic Coarse Deflections)',
    severity: 'Cardiac Arrest / Clinical Death',
    severityColor: 'rose',
    description: 'Grossly disorganized electrical quivering with zero mechanical myocardial contraction. Zero cardiac output and absent peripheral pulses.',
    nursingAction: 'CALL CODE BLUE! High-quality chest compressions immediately (100-120 bpm, 2 inches depth). Early defibrillation with 200J biphasic shock. Epinephrine 1mg IV Q3-5min.',
    svgPath: 'M 0,50 Q 15,30 25,65 Q 40,20 55,75 Q 70,35 85,60 Q 105,15 120,80 Q 135,40 150,65 Q 170,25 185,70 Q 205,35 220,60 Q 240,10 255,85 Q 275,30 290,65 Q 310,20 330,75 Q 350,40 370,60 Q 385,30 400,50',
  },
  {
    id: 'stemi',
    name: 'Acute Anterior STEMI (Tombstone)',
    rate: '95 bpm',
    prInterval: '0.14 sec',
    qrsDuration: '0.10 sec (Convex ST-Elevation)',
    severity: 'Acute Coronary Occlusion',
    severityColor: 'rose',
    description: 'Marked convex-upward ST segment elevation (>3mm) merging directly into T-wave in leads V1-V4, pathognomonic for Left Anterior Descending (LAD) coronary occlusion.',
    nursingAction: 'Activate Cardiac Cath Lab within 90 minutes (Door-to-Balloon). Provide High-Flow O2, Aspirin 300mg chewed, Nitroglycerin sublingual, and IV Morphine.',
    svgPath: 'M 0,50 L 30,50 Q 40,42 50,50 L 65,50 L 70,62 L 78,8 L 84,45 Q 110,8 140,20 L 155,50 L 200,50 L 230,50 Q 240,42 250,50 L 265,50 L 270,62 L 278,8 L 284,45 Q 310,8 340,20 L 355,50 L 400,50',
  },
  {
    id: 'heart_block',
    name: '3rd-Degree Complete Heart Block',
    rate: '38 bpm (Severe Bradycardia)',
    prInterval: 'Variable (No Association / AV Dissociation)',
    qrsDuration: '0.14 sec (Wide Ventricular Escape)',
    severity: 'High-Grade Conduction Failure',
    severityColor: 'amber',
    description: 'P-waves march regularly at 75 bpm; QRS complexes march regularly at 38 bpm with no relationship between them. Complete AV nodal transmission block.',
    nursingAction: 'Place transcutaneous pacing pads immediately. Administer Atropine 0.5mg or start Dopamine/Epinephrine infusion. Prepare for permanent pacemaker insertion.',
    svgPath: 'M 0,50 L 20,50 Q 28,42 36,50 L 55,50 L 60,65 L 70,15 L 80,75 L 86,50 Q 98,38 110,50 L 140,50 Q 148,42 156,50 L 180,50 Q 188,42 196,50 L 230,50 L 235,65 L 245,15 L 255,75 L 261,50 Q 273,38 285,50 L 315,50 Q 323,42 331,50 L 360,50 Q 368,42 376,50 L 400,50',
  },
];

// ==================== AUSCULTATION SOUNDS ====================
const AUSCULTATION_SOUNDS = [
  {
    id: 'normal_s1s2',
    name: 'Normal Heart Sound (S1 / S2 Lub-Dub)',
    site: 'Mitral / Apex (5th ICS, Midclavicular)',
    audioMode: 'cardiac',
    description: 'Normal S1 corresponds to Mitral and Tricuspid valve closure. S2 corresponds to Aortic and Pulmonary valve closure.',
    pearl: 'UHS Viva Rule: S1 is loudest at the Apex; S2 is loudest at the Base (Aortic/Pulmonic areas).',
  },
  {
    id: 's3_gallop',
    name: 'S3 Ventricular Gallop (Ken-tuc-ky)',
    site: 'Mitral Apex (Left Lateral Decubitus)',
    audioMode: 'gallop',
    description: 'Dull low-frequency sound occurring immediately after S2 during rapid passive ventricular filling. Indicates fluid volume overload in CHF.',
    pearl: 'Normal in athletic children and pregnant mothers; highly pathological in adults >40 years indicating Congestive Heart Failure.',
  },
  {
    id: 'aortic_murmur',
    name: 'Systolic Ejection Murmur (Aortic Stenosis)',
    site: 'Aortic Area (2nd ICS, Right Sternal Border)',
    audioMode: 'murmur',
    description: 'Harsh crescendo-decrescendo systolic murmur radiating to carotids. Caused by turbulent blood flow through calcified, narrowed aortic valve.',
    pearl: 'Presents with classic triad: Angina, Syncope, Dyspnea (S-A-D). Avoid vasodilators (Nitrates) which precipitous collapse preload.',
  },
  {
    id: 'asthma_wheeze',
    name: 'High-Pitched Expiratory Wheezing',
    site: 'Bilateral Anterior & Posterior Lung Fields',
    audioMode: 'wheeze',
    description: 'Continuous musical high-pitched sound heard during expiration caused by severe bronchoconstriction and airway mucosal edema.',
    pearl: 'First-line emergency intervention: Inhaled short-acting beta-2 agonist (Salbutamol) + Ipratropium bromide nebulization.',
  },
  {
    id: 'coarse_crackles',
    name: 'Coarse Bibasilar Crackles (Rales)',
    site: 'Bilateral Posterior Lung Bases',
    audioMode: 'crackles',
    description: 'Discontinuous bubbling or popping sounds on inspiration as collapsed alveoli suddenly snap open against accumulated edema fluid.',
    pearl: 'Key finding in acute pulmonary edema and lobar pneumonia. Priority nursing action: High Fowler position + IV Furosemide.',
  },
];

// ==================== BS CS ALGORITHM TRACES ====================
const CS_ALGORITHM_PROBLEMS = [
  {
    id: 'cpp_pointers',
    title: 'C++ Pointers, Stack vs Heap & Pointer Arithmetic',
    steps: [
      {
        stepNum: 1,
        codeSnippet: 'int x = 25;\nint y = 50;',
        explanation: 'Variables x and y are allocated on the Stack in sequential frame memory. Initial values: x = 25, y = 50.',
        memoryState: [
          { address: '0x7ffee0', name: 'x', value: '25', type: 'int (Stack)', isPointer: false },
          { address: '0x7ffee4', name: 'y', value: '50', type: 'int (Stack)', isPointer: false },
        ],
        activePointers: [],
      },
      {
        stepNum: 2,
        codeSnippet: 'int *p = &x;',
        explanation: 'Pointer p is allocated on Stack at 0x7ffee8. It stores the exact hexadecimal memory address of variable x (&x = 0x7ffee0).',
        memoryState: [
          { address: '0x7ffee0', name: 'x', value: '25', type: 'int (Stack)', isPointer: false },
          { address: '0x7ffee4', name: 'y', value: '50', type: 'int (Stack)', isPointer: false },
          { address: '0x7ffee8', name: 'p', value: '0x7ffee0', type: 'int* (Stack)', isPointer: true, pointsTo: '0x7ffee0' },
        ],
        activePointers: [{ from: 'p (0x7ffee8)', to: 'x (0x7ffee0)' }],
      },
      {
        stepNum: 3,
        codeSnippet: '*p += 10;',
        explanation: 'Dereference operator (*p) accesses the memory address stored in p (0x7ffee0) and increments variable x directly from 25 to 35.',
        memoryState: [
          { address: '0x7ffee0', name: 'x', value: '35', type: 'int (Stack - Mutated)', isPointer: false, highlighted: true },
          { address: '0x7ffee4', name: 'y', value: '50', type: 'int (Stack)', isPointer: false },
          { address: '0x7ffee8', name: 'p', value: '0x7ffee0', type: 'int* (Stack)', isPointer: true, pointsTo: '0x7ffee0' },
        ],
        activePointers: [{ from: 'p (0x7ffee8)', to: 'x (0x7ffee0)' }],
      },
      {
        stepNum: 4,
        codeSnippet: 'int *heapArr = new int[3]{100, 200, 300};',
        explanation: 'Dynamic array allocated on the Heap via operator new at address 0x6000a0. heapArr pointer on Stack points to base address of array.',
        memoryState: [
          { address: '0x7ffee0', name: 'x', value: '35', type: 'int (Stack)', isPointer: false },
          { address: '0x7ffee8', name: 'p', value: '0x7ffee0', type: 'int* (Stack)', isPointer: true, pointsTo: '0x7ffee0' },
          { address: '0x7ffef0', name: 'heapArr', value: '0x6000a0', type: 'int* (Stack)', isPointer: true, pointsTo: '0x6000a0' },
          { address: '0x6000a0', name: 'heapArr[0]', value: '100', type: 'int (Heap)', isPointer: false },
          { address: '0x6000a4', name: 'heapArr[1]', value: '200', type: 'int (Heap)', isPointer: false },
          { address: '0x6000a8', name: 'heapArr[2]', value: '300', type: 'int (Heap)', isPointer: false },
        ],
        activePointers: [
          { from: 'p (0x7ffee8)', to: 'x (0x7ffee0)' },
          { from: 'heapArr', to: 'heapArr[0] (0x6000a0)' },
        ],
      },
      {
        stepNum: 5,
        codeSnippet: 'p = heapArr + 1;\ncout << *p; // Prints 200',
        explanation: 'Pointer arithmetic: heapArr + 1 advances the pointer by sizeof(int) = 4 bytes (0x6000a0 + 4 = 0x6000a4). Dereferencing *p yields 200.',
        memoryState: [
          { address: '0x7ffee0', name: 'x', value: '35', type: 'int (Stack)', isPointer: false },
          { address: '0x7ffee8', name: 'p', value: '0x6000a4', type: 'int* (Stack - Reassigned)', isPointer: true, pointsTo: '0x6000a4', highlighted: true },
          { address: '0x7ffef0', name: 'heapArr', value: '0x6000a0', type: 'int* (Stack)', isPointer: true, pointsTo: '0x6000a0' },
          { address: '0x6000a0', name: 'heapArr[0]', value: '100', type: 'int (Heap)', isPointer: false },
          { address: '0x6000a4', name: 'heapArr[1]', value: '200', type: 'int (Heap - Target)', isPointer: false, highlighted: true },
          { address: '0x6000a8', name: 'heapArr[2]', value: '300', type: 'int (Heap)', isPointer: false },
        ],
        activePointers: [{ from: 'p (0x7ffee8)', to: 'heapArr[1] (0x6000a4)' }],
      },
    ],
  },
  {
    id: 'avl_tree',
    title: 'AVL Tree Balance Factor & Left-Left (LL) Single Right Rotation',
    steps: [
      {
        stepNum: 1,
        codeSnippet: 'insert(30);',
        explanation: 'Root node 30 inserted into empty tree. Height = 1. Balance factor BF = h(Left) - h(Right) = 0 - 0 = 0 (Balanced).',
        treeNodes: [{ id: 30, val: 30, bf: 0, pos: 'root' }],
      },
      {
        stepNum: 2,
        codeSnippet: 'insert(20);',
        explanation: '20 inserted as Left child of 30. Height of node 30 becomes 2. BF(30) = 1 - 0 = +1 (Valid, within {-1, 0, +1}).',
        treeNodes: [
          { id: 30, val: 30, bf: 1, pos: 'root' },
          { id: 20, val: 20, bf: 0, pos: 'left-child' },
        ],
      },
      {
        stepNum: 3,
        codeSnippet: 'insert(10); // Causes Unbalance at Node 30',
        explanation: '10 inserted as Left child of 20. BF(30) becomes 2 - 0 = +2 (VIOLATION: BF > +1). Insertion was in Left child of Left subtree -> Left-Left (LL) Case.',
        treeNodes: [
          { id: 30, val: 30, bf: 2, pos: 'root', violates: true },
          { id: 20, val: 20, bf: 1, pos: 'left-child' },
          { id: 10, val: 10, bf: 0, pos: 'left-left-child' },
        ],
      },
      {
        stepNum: 4,
        codeSnippet: 'rightRotate(30);',
        explanation: 'Trigger Single Right Rotation on node 30. Node 20 is pulled up to become the new root. Node 30 becomes the Right child of 20.',
        treeNodes: [
          { id: 20, val: 20, bf: 0, pos: 'new-root', rotating: true },
          { id: 10, val: 10, bf: 0, pos: 'left-child' },
          { id: 30, val: 30, bf: 0, pos: 'right-child' },
        ],
      },
      {
        stepNum: 5,
        codeSnippet: 'AVL Tree Restored to Balance (BF = 0 for all nodes)',
        explanation: 'Tree height = 2. Subtree rooted at 20 has BF = 1 - 1 = 0. Both leaves 10 and 30 have BF = 0. AVL property strictly restored in O(1) rotation time.',
        treeNodes: [
          { id: 20, val: 20, bf: 0, pos: 'root', balanced: true },
          { id: 10, val: 10, bf: 0, pos: 'left-child', balanced: true },
          { id: 30, val: 30, bf: 0, pos: 'right-child', balanced: true },
        ],
      },
    ],
  },
  {
    id: 'quicksort',
    title: 'QuickSort Lomuto Partitioning & Call Stack Recursion',
    steps: [
      {
        stepNum: 1,
        codeSnippet: 'quicksort(arr=[38, 27, 43, 3, 9, 82, 10], low=0, high=6);',
        explanation: 'Initial function call placed on Call Stack (Depth 1). Pivot chosen as last element: pivot = 10. Partition boundary i = -1.',
        array: [38, 27, 43, 3, 9, 82, 10],
        pivotIdx: 6,
        iIdx: -1,
        jIdx: 0,
        stackDepth: 1,
      },
      {
        stepNum: 2,
        codeSnippet: 'j=3: arr[3]=3 < 10 -> increment i to 0, swap(arr[0], arr[3])',
        explanation: 'Scanning through elements. First element smaller than 10 is 3. Swapping arr[0] (38) with arr[3] (3). Array becomes [3, 27, 43, 38, 9, 82, 10].',
        array: [3, 27, 43, 38, 9, 82, 10],
        pivotIdx: 6,
        iIdx: 0,
        jIdx: 3,
        stackDepth: 1,
      },
      {
        stepNum: 3,
        codeSnippet: 'j=4: arr[4]=9 < 10 -> increment i to 1, swap(arr[1], arr[4])',
        explanation: 'Element 9 is smaller than 10. Swapping arr[1] (27) with arr[4] (9). Array becomes [3, 9, 43, 38, 27, 82, 10].',
        array: [3, 9, 43, 38, 27, 82, 10],
        pivotIdx: 6,
        iIdx: 1,
        jIdx: 4,
        stackDepth: 1,
      },
      {
        stepNum: 4,
        codeSnippet: 'swap(arr[i+1], arr[high]) -> swap(arr[2], arr[6])',
        explanation: 'Partition loop complete! Swap pivot (10) into its final sorted position at index 2 (between elements <= 10 and elements > 10). Array: [3, 9, 10, 38, 27, 82, 43].',
        array: [3, 9, 10, 38, 27, 82, 43],
        pivotIdx: 2,
        isPivotLocked: true,
        stackDepth: 1,
      },
      {
        stepNum: 5,
        codeSnippet: 'quicksort(arr, 0, 1); // Left subarray\nquicksort(arr, 3, 6); // Right subarray',
        explanation: 'Pivot 10 is permanently sorted! Two new activation records pushed onto Call Stack for left [3, 9] and right [38, 27, 82, 43] partitions. Stack Depth: 2.',
        array: [3, 9, 10, 38, 27, 82, 43],
        pivotIdx: 2,
        isPivotLocked: true,
        stackDepth: 2,
      },
    ],
  },
  {
    id: 'dijkstra',
    title: "Dijkstra's Shortest Path Distance Relaxation & Priority Queue",
    steps: [
      {
        stepNum: 1,
        codeSnippet: 'init: dist[A]=0, dist[others]=inf; PQ.push((0, A))',
        explanation: 'Source node is A. Priority Queue initialized with (distance=0, node=A). All other node distances set to infinity.',
        distances: { A: 0, B: 'inf', C: 'inf', D: 'inf', E: 'inf' },
        visited: [],
        currentExtract: 'A',
      },
      {
        stepNum: 2,
        codeSnippet: 'extract A(0): relax A->B (weight 4), A->C (weight 2)',
        explanation: 'Pop node A from PQ. Relax neighbors: dist[B] = 0 + 4 = 4; dist[C] = 0 + 2 = 2. Push (2, C) and (4, B) into Min-Heap.',
        distances: { A: 0, B: 4, C: 2, D: 'inf', E: 'inf' },
        visited: ['A'],
        currentExtract: 'C',
      },
      {
        stepNum: 3,
        codeSnippet: 'extract C(2): relax C->B (weight 1), C->D (weight 8)',
        explanation: 'Node C has smallest distance (2). Pop C. Relax C->B: new dist = 2 + 1 = 3 < 4 (RELAXED!). Relax C->D: 2 + 8 = 10. PQ now has B(3) at top.',
        distances: { A: 0, B: 3, C: 2, D: 10, E: 'inf' },
        visited: ['A', 'C'],
        currentExtract: 'B',
      },
      {
        stepNum: 4,
        codeSnippet: 'extract B(3): relax B->E (weight 5)',
        explanation: 'Pop B(3). Relax neighbor B->E: 3 + 5 = 8. dist[E] updated to 8. PQ now contains E(8) and D(10).',
        distances: { A: 0, B: 3, C: 2, D: 10, E: 8 },
        visited: ['A', 'C', 'B'],
        currentExtract: 'E',
      },
      {
        stepNum: 5,
        codeSnippet: 'extract E(8): relax E->D (weight 1) -> 8+1=9 < 10 (RELAXED!)',
        explanation: 'Pop E(8). Edge E->D with weight 1 gives 8 + 1 = 9 < 10! Shorter path to D found via A->C->B->E->D. Final shortest distances locked.',
        distances: { A: 0, B: 3, C: 2, D: 9, E: 8 },
        visited: ['A', 'C', 'B', 'E', 'D'],
        currentExtract: 'D',
      },
    ],
  },
];

export const ClinicalCodeVisualizer = ({ defaultDomain = 'medical' }) => {
  const [activeDomain, setActiveDomain] = useState(defaultDomain); // 'medical' or 'cs'

  // BSN State
  const [selectedRhythm, setSelectedRhythm] = useState(ECG_RHYTHMS[0]);
  const [selectedSound, setSelectedSound] = useState(AUSCULTATION_SOUNDS[0]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioCtxRef = useRef(null);
  const audioTimerRef = useRef(null);

  // BS CS State
  const [selectedAlgo, setSelectedAlgo] = useState(CS_ALGORITHM_PROBLEMS[0]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlayingAlgo, setIsPlayingAlgo] = useState(false);

  // Web-Audio Synthesis Engine (Pure JS - Zero external MP3/WAV files)
  const stopAudio = () => {
    if (audioTimerRef.current) {
      clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      try {
        audioCtxRef.current.close();
      } catch (e) {}
      audioCtxRef.current = null;
    }
    setIsPlayingAudio(false);
  };

  const playSynthesizedSound = (soundObj) => {
    stopAudio();

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    setIsPlayingAudio(true);

    const mode = soundObj.audioMode;

    const triggerHeartBeat = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
      const now = ctx.currentTime;

      // S1 "Lub" - Low frequency punch (100Hz -> 40Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(110, now);
      osc1.frequency.exponentialRampToValueAtTime(45, now + 0.12);
      gain1.gain.setValueAtTime(0.6, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.13);

      // Murmur if mode === 'murmur'
      if (mode === 'murmur') {
        const bufferSize = ctx.sampleRate * 0.2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 650;
        filter.Q.value = 3.0;
        const murmurGain = ctx.createGain();
        murmurGain.gain.setValueAtTime(0.01, now + 0.12);
        murmurGain.gain.linearRampToValueAtTime(0.35, now + 0.22);
        murmurGain.gain.linearRampToValueAtTime(0.01, now + 0.32);
        whiteNoise.connect(filter);
        filter.connect(murmurGain);
        murmurGain.connect(ctx.destination);
        whiteNoise.start(now + 0.12);
        whiteNoise.stop(now + 0.33);
      }

      // S2 "Dub" - Slightly higher frequency snap (140Hz -> 60Hz) at now + 0.35s
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(140, now + 0.35);
      osc2.frequency.exponentialRampToValueAtTime(60, now + 0.45);
      gain2.gain.setValueAtTime(0.5, now + 0.35);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.35);
      osc2.stop(now + 0.46);

      // S3 Ventricular Gallop if mode === 'gallop'
      if (mode === 'gallop') {
        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.type = 'sine';
        osc3.frequency.setValueAtTime(75, now + 0.52);
        osc3.frequency.exponentialRampToValueAtTime(35, now + 0.62);
        gain3.gain.setValueAtTime(0.35, now + 0.52);
        gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.start(now + 0.52);
        osc3.stop(now + 0.63);
      }
    };

    const triggerWheeze = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.linearRampToValueAtTime(540, now + 0.8);
      osc.frequency.linearRampToValueAtTime(460, now + 1.4);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.4);
      gain.gain.linearRampToValueAtTime(0.01, now + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    };

    const triggerCrackles = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
      const now = ctx.currentTime;
      // Fire 6 short random pops
      for (let i = 0; i < 6; i++) {
        const popTime = now + 0.1 + Math.random() * 0.9;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 180 + Math.random() * 300;
        gain.gain.setValueAtTime(0.18, popTime);
        gain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(popTime);
        osc.stop(popTime + 0.05);
      }
    };

    if (mode === 'cardiac' || mode === 'gallop' || mode === 'murmur') {
      triggerHeartBeat();
      audioTimerRef.current = setInterval(triggerHeartBeat, 1000); // 60 bpm cycle
    } else if (mode === 'wheeze') {
      triggerWheeze();
      audioTimerRef.current = setInterval(triggerWheeze, 2000);
    } else if (mode === 'crackles') {
      triggerCrackles();
      audioTimerRef.current = setInterval(triggerCrackles, 1600);
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  // Algorithm Step Play / Pause Timer
  useEffect(() => {
    let timer;
    if (isPlayingAlgo) {
      timer = setInterval(() => {
        setCurrentStepIdx((prev) => {
          if (prev >= selectedAlgo.steps.length - 1) {
            setIsPlayingAlgo(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2200);
    }
    return () => clearInterval(timer);
  }, [isPlayingAlgo, selectedAlgo]);

  const activeStep = selectedAlgo.steps[currentStepIdx] || selectedAlgo.steps[0];

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden space-y-0">
      {/* Top Banner & Domain Selector */}
      <div className="p-5 sm:p-6 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/20 text-brand-400 flex items-center justify-center shrink-0">
            {activeDomain === 'medical' ? <Activity className="w-5 h-5 text-rose-400" /> : <Cpu className="w-5 h-5 text-indigo-400" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-white/10 text-slate-300">
                Interactive Lab
              </span>
              <span className="text-[11px] text-amber-300 font-bold">
                {activeDomain === 'medical' ? 'UHS / Clinical Rotation Standard' : 'FAST / PU Exam Trace'}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold font-heading text-white">
              {activeDomain === 'medical'
                ? '12-Lead ECG Analyzer & Web-Audio Auscultation Trainer'
                : 'C++ Memory, AVL Rotation & Algorithm Step Debugger'}
            </h3>
          </div>
        </div>

        {/* Domain Switcher */}
        <div className="flex items-center bg-slate-800 p-1 rounded-xl text-xs font-bold shrink-0">
          <button
            onClick={() => {
              setActiveDomain('medical');
              stopAudio();
            }}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeDomain === 'medical'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>BSN Clinical</span>
          </button>
          <button
            onClick={() => {
              setActiveDomain('cs');
              stopAudio();
            }}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeDomain === 'cs'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>BS CS Code Trace</span>
          </button>
        </div>
      </div>

      {/* ==================== BSN CLINICAL SUITE ==================== */}
      {activeDomain === 'medical' && (
        <div className="p-5 sm:p-6 space-y-6">
          {/* Sub-Section 1: 12-Lead ECG Rhythm Analyzer */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-500" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                  1. Real-Time 12-Lead ECG Rhythm Strip
                </h4>
              </div>
              <span className="text-xs text-slate-500 font-mono">
                Select rhythm to analyze rate, intervals &amp; emergency action
              </span>
            </div>

            {/* Rhythm Selector Pills */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
              {ECG_RHYTHMS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRhythm(r)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap border shrink-0 ${
                    selectedRhythm.id === r.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>

            {/* ECG Strip Canvas / SVG Screen */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 shadow-inner relative overflow-hidden">
              {/* Medical Millimeter Grid Background */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #f43f5e 1px, transparent 1px), linear-gradient(to bottom, #f43f5e 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              />

              <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                  LEAD II CONTINUOUS TRACE (25 mm/sec, 10 mm/mV)
                </span>
                <span className="text-slate-300 font-bold">{selectedRhythm.rate}</span>
              </div>

              {/* Animated Wave Strip */}
              <div className="relative z-10 w-full overflow-hidden h-28 flex items-center">
                <svg
                  viewBox="0 0 400 100"
                  className="w-full h-full stroke-emerald-400 fill-none"
                  style={{ strokeWidth: '2.5px', strokeLinecap: 'round', strokeLinejoin: 'round' }}
                >
                  <path d={selectedRhythm.svgPath} />
                </svg>
              </div>

              {/* Rhythm Metrics Grid */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-800/80 text-xs font-mono">
                <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Rhythm / Rate</span>
                  <span className="font-bold text-white">{selectedRhythm.rate}</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">PR Interval</span>
                  <span className="font-bold text-slate-200">{selectedRhythm.prInterval}</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">QRS Complex</span>
                  <span className="font-bold text-slate-200">{selectedRhythm.qrsDuration}</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Clinical Severity</span>
                  <span
                    className={`font-black uppercase text-[11px] ${
                      selectedRhythm.severityColor === 'rose'
                        ? 'text-rose-400'
                        : selectedRhythm.severityColor === 'amber'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {selectedRhythm.severity}
                  </span>
                </div>
              </div>
            </div>

            {/* Clinical Breakdown & Priority Nursing Action */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
                <span className="font-bold text-slate-900 dark:text-white uppercase font-mono text-[10px] tracking-wider block">
                  Electrophysiological Analysis
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedRhythm.description}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 space-y-1">
                <span className="font-bold text-rose-700 dark:text-rose-400 uppercase font-mono text-[10px] tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>NCLEX &amp; Hospital Priority Action</span>
                </span>
                <p className="text-rose-950 dark:text-rose-200 font-medium leading-relaxed">
                  {selectedRhythm.nursingAction}
                </p>
              </div>
            </div>
          </div>

          {/* Sub-Section 2: Web-Audio Heart & Breath Sound Auscultation */}
          <div className="p-4 sm:p-5 rounded-2xl bg-linear-to-r from-indigo-950/40 via-slate-900/50 to-indigo-950/40 border border-indigo-900/50 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-indigo-400">
                <Stethoscope className="w-4 h-4" />
                <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                  2. Web-Audio Auscultation Synthesizer (Zero External Audio Files)
                </h4>
              </div>

              <div className="flex items-center gap-2">
                {isPlayingAudio ? (
                  <button
                    onClick={stopAudio}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Mute Sound</span>
                  </button>
                ) : (
                  <button
                    onClick={() => playSynthesizedSound(selectedSound)}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-indigo-600/30 active:scale-95"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen Live Audio</span>
                  </button>
                )}
              </div>
            </div>

            {/* Sound Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {AUSCULTATION_SOUNDS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedSound(s);
                    playSynthesizedSound(s);
                  }}
                  className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                    selectedSound.id === s.id
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="font-bold text-xs block leading-tight">{s.name}</span>
                    <span className="text-[10px] font-mono opacity-80 block truncate">Site: {s.site}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/10 text-[10px]">
                    <span className="font-semibold">{selectedSound.id === s.id && isPlayingAudio ? 'Playing...' : 'Click to Play'}</span>
                    <Volume2 className="w-3 h-3" />
                  </div>
                </button>
              ))}
            </div>

            {/* Active Sound Detail Card */}
            <div className="p-3.5 rounded-xl bg-slate-900 border border-indigo-900/80 text-xs space-y-2">
              <div className="flex items-center justify-between text-indigo-300 font-mono text-[11px]">
                <span>Anatomical Stethoscope Position: <strong>{selectedSound.site}</strong></span>
                <span className="text-amber-400 font-bold">UHS Clinical High-Yield</span>
              </div>
              <p className="text-slate-300 leading-relaxed">{selectedSound.description}</p>
              <p className="text-amber-200/90 font-medium text-[11px] border-t border-slate-800 pt-1.5">
                Key Exam Takeaway: {selectedSound.pearl}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BS CS ALGORITHM & MEMORY SUITE ==================== */}
      {activeDomain === 'cs' && (
        <div className="p-5 sm:p-6 space-y-6">
          {/* Algorithm Selector Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4 text-indigo-500" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                Step-by-Step Execution Trace &amp; Visual Memory
              </h4>
            </div>

            <div className="flex items-center gap-1.5">
              {CS_ALGORITHM_PROBLEMS.map((algo) => (
                <button
                  key={algo.id}
                  onClick={() => {
                    setSelectedAlgo(algo);
                    setCurrentStepIdx(0);
                    setIsPlayingAlgo(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
                    selectedAlgo.id === algo.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {algo.title.split('&')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          {/* Stepper Controls */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h5 className="text-xs font-extrabold uppercase font-mono text-indigo-600 dark:text-indigo-400">
                {selectedAlgo.title}
              </h5>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Step {currentStepIdx + 1} of {selectedAlgo.steps.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStepIdx((prev) => Math.max(0, prev - 1))}
                disabled={currentStepIdx === 0}
                className="p-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 disabled:opacity-40 transition"
                title="Previous Step"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlayingAlgo(!isPlayingAlgo)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
              >
                {isPlayingAlgo ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isPlayingAlgo ? 'Pause Trace' : 'Auto Play'}</span>
              </button>

              <button
                onClick={() => setCurrentStepIdx((prev) => Math.min(selectedAlgo.steps.length - 1, prev + 1))}
                disabled={currentStepIdx === selectedAlgo.steps.length - 1}
                className="p-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 disabled:opacity-40 transition"
                title="Next Step"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setCurrentStepIdx(0);
                  setIsPlayingAlgo(false);
                }}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition"
                title="Reset to Step 1"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Code Snippet & Live Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-2xl bg-slate-950 text-slate-200 border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                Source Code Execution (Step {activeStep.stepNum})
              </span>
              <pre className="font-mono text-emerald-400 bg-slate-900/80 p-3 rounded-xl overflow-x-auto whitespace-pre leading-relaxed">
                {activeStep.codeSnippet}
              </pre>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 space-y-2">
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 uppercase font-bold tracking-wider block">
                Compiler / Memory Trace Analysis
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-sans text-xs">
                {activeStep.explanation}
              </p>
            </div>
          </div>

          {/* Visual Memory State / Visualization Renderers */}
          {selectedAlgo.id === 'cpp_pointers' && activeStep.memoryState && (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="text-slate-500 uppercase">Memory Allocation Table (Hex Addresses &amp; Stack/Heap)</span>
                <span className="text-indigo-600 dark:text-indigo-400">Pointer Arrow Active</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {activeStep.memoryState.map((mem) => (
                  <div
                    key={mem.address}
                    className={`p-3 rounded-xl border font-mono text-xs transition ${
                      mem.highlighted
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700'
                        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{mem.address}</span>
                      <span className="font-bold">{mem.type}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-slate-900 dark:text-white">{mem.name}:</span>
                      <span className="font-black text-indigo-600 dark:text-indigo-400">{mem.value}</span>
                    </div>
                    {mem.isPointer && mem.pointsTo && (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-200 dark:border-slate-700 flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                        <ArrowRight className="w-3 h-3" />
                        <span>Points to &rarr; {mem.pointsTo}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedAlgo.id === 'avl_tree' && activeStep.treeNodes && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center space-y-3">
              <span className="text-xs font-mono font-bold text-slate-500 uppercase block">
                AVL Tree Visualization (Balance Factors)
              </span>
              <div className="flex items-center justify-center gap-6 py-4">
                {activeStep.treeNodes.map((node) => (
                  <div
                    key={node.id}
                    className={`w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center font-mono transition shadow-md ${
                      node.violates
                        ? 'bg-rose-100 dark:bg-rose-950 border-rose-500 text-rose-700 dark:text-rose-300 animate-pulse'
                        : node.rotating
                        ? 'bg-amber-100 dark:bg-amber-950 border-amber-500 text-amber-700 dark:text-amber-300'
                        : 'bg-indigo-50 dark:bg-indigo-950 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                    }`}
                  >
                    <span className="text-sm font-black">{node.val}</span>
                    <span className="text-[10px] font-bold">BF: {node.bf}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedAlgo.id === 'quicksort' && activeStep.array && (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="text-slate-500 uppercase">Array State</span>
                <span className="text-indigo-600 dark:text-indigo-400">Call Stack Depth: {activeStep.stackDepth}</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto py-2">
                {activeStep.array.map((val, idx) => {
                  const isPivot = idx === activeStep.pivotIdx;
                  return (
                    <div
                      key={idx}
                      className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center font-mono font-black text-sm shrink-0 transition ${
                        isPivot
                          ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-105'
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <span>{val}</span>
                      <span className="text-[8px] font-normal opacity-80">idx {idx}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {selectedAlgo.id === 'dijkstra' && activeStep.distances && (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
              <span className="text-xs font-mono font-bold text-slate-500 uppercase block">
                Dijkstra Distance Array Relaxation Table
              </span>
              <div className="grid grid-cols-5 gap-2 text-center font-mono text-xs">
                {Object.entries(activeStep.distances).map(([node, dist]) => (
                  <div
                    key={node}
                    className={`p-2.5 rounded-xl border ${
                      activeStep.visited.includes(node)
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span className="text-[10px] text-slate-400 uppercase block">Node {node}</span>
                    <span className="font-black text-sm">{dist}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ClinicalCodeVisualizer;
