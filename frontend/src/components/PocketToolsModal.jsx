import React, { useState, useEffect, useMemo, useRef } from 'react';
import EasyCalculators from './EasyCalculators';
import { X, Calculator, Cpu, Activity, Droplets, CheckCircle2, AlertTriangle, RotateCcw, Zap, Check, ChevronRight, GraduationCap, Binary, ShieldAlert, Network } from 'lucide-react';

/**
 * PrepVault PK - Interactive CS & Clinical Pocket Solvers
 * 1. 4-Variable Karnaugh Map (K-Map) Solver (BS CS / Digital Logic)
 * 2. 8-Bit 1's & 2's Complement + Binary Adder (BS CS / Computer Org)
 * 3. Arterial Blood Gas (ABG) ROME Interpreter (BSN / Clinical Nursing)
 * 4. IV Infusion & Pediatric Drip Rate Calculator (BSN / Nursing Math)
 *
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */

// Gray code sequence for rows (AB) and columns (CD): 00, 01, 11, 10
const GRAY_CODES = ['00', '01', '11', '10'];

// Mapping grid (row, col) to minterm index m0..m15
// row 0: 00 -> 0, 1, 3, 2
// row 1: 01 -> 4, 5, 7, 6
// row 2: 11 -> 12, 13, 15, 14
// row 3: 10 -> 8, 9, 11, 10
const KMAP_CELL_MINTERMS = [
  [0, 1, 3, 2],
  [4, 5, 7, 6],
  [12, 13, 15, 14],
  [8, 9, 11, 10],
];

// Helper to solve 4-variable K-Map deterministically
function solveKMap(cells) {
  // cells is array of 16 elements: '0', '1', or 'X'
  const ones = [];
  const dontCares = [];
  for (let i = 0; i < 16; i++) {
    if (cells[i] === '1') ones.push(i);
    else if (cells[i] === 'X') dontCares.push(i);
  }

  if (ones.length === 0) {
    return {
      minterms: [],
      dontCares,
      expression: '0',
      groups: ['No active minterms. Output is constant 0.'],
    };
  }

  if (ones.length + dontCares.length === 16) {
    return {
      minterms: ones,
      dontCares,
      expression: '1',
      groups: ['All 16 cells covered (Tautology: Output is constant 1).'],
    };
  }

  // Pre-defined rectangular patterns of size 8, 4, 2, 1 in 4-variable K-Map
  // Each group is defined by { term: string, mask: array of minterm indices }
  const potentialGroups = [];

  // Helper to convert 4-bit minterm index to binary string '0101'
  const toBin = (num) => num.toString(2).padStart(4, '0');

  // Check all possible sub-cubes of size 1, 2, 4, 8, 16
  // Generate all 3^4 = 81 product terms
  const vars = ['A', 'B', 'C', 'D'];
  for (let a = -1; a <= 1; a++) {
    for (let b = -1; b <= 1; b++) {
      for (let c = -1; c <= 1; c++) {
        for (let d = -1; d <= 1; d++) {
          const pattern = [a, b, c, d];
          // Find all minterms (0..15) that match this pattern (-1 means don't care in term)
          const matchingMinterms = [];
          for (let m = 0; m < 16; m++) {
            const bits = toBin(m).split('').map(Number);
            let match = true;
            for (let v = 0; v < 4; v++) {
              if (pattern[v] !== -1 && pattern[v] !== bits[v]) {
                match = false;
                break;
              }
            }
            if (match) matchingMinterms.push(m);
          }

          // Check if all matching minterms are either 1 or X
          const allValid = matchingMinterms.every((m) => cells[m] === '1' || cells[m] === 'X');
          // Must contain at least one '1'
          const containsOne = matchingMinterms.some((m) => cells[m] === '1');

          if (allValid && containsOne) {
            // Build algebraic term string
            let termStr = '';
            for (let v = 0; v < 4; v++) {
              if (pattern[v] === 1) termStr += vars[v];
              else if (pattern[v] === 0) termStr += vars[v] + "'";
            }
            if (termStr === '') termStr = '1';

            potentialGroups.push({
              term: termStr,
              size: matchingMinterms.length,
              minterms: matchingMinterms,
              pattern,
            });
          }
        }
      }
    }
  }

  // Filter to prime implicants: an implicant is prime if it is not a subset of any larger implicant
  const primeImplicants = [];
  for (const g of potentialGroups) {
    const isSubset = potentialGroups.some(
      (other) =>
        other.size > g.size &&
        g.minterms.every((m) => other.minterms.includes(m))
    );
    if (!isSubset) {
      if (!primeImplicants.some((pi) => pi.term === g.term)) {
        primeImplicants.push(g);
      }
    }
  }

  // Greedy set cover to find minimal SOP expression covering all '1's
  const uncoveredOnes = new Set(ones);
  const selectedTerms = [];
  const explanationSteps = [];

  // 1. Find essential prime implicants (covers a 1 that no other prime implicant covers)
  for (const m of ones) {
    const coveringPIs = primeImplicants.filter((pi) => pi.minterms.includes(m));
    if (coveringPIs.length === 1) {
      const epi = coveringPIs[0];
      if (!selectedTerms.some((t) => t.term === epi.term)) {
        selectedTerms.push(epi);
        explanationSteps.push(
          `Essential Prime Implicant: ${epi.term} (covers unique minterm m${m}, size ${epi.size} [${epi.minterms.map((x) => 'm' + x).join(', ')}])`
        );
      }
    }
  }

  // Remove covered minterms
  for (const st of selectedTerms) {
    for (const m of st.minterms) {
      uncoveredOnes.delete(m);
    }
  }

  // 2. Cover any remaining '1's greedily with the prime implicant covering the most uncovered '1's
  while (uncoveredOnes.size > 0) {
    let bestPI = null;
    let maxCover = -1;
    for (const pi of primeImplicants) {
      if (selectedTerms.some((t) => t.term === pi.term)) continue;
      const count = pi.minterms.filter((m) => uncoveredOnes.has(m)).length;
      if (count > maxCover) {
        maxCover = count;
        bestPI = pi;
      }
    }
    if (!bestPI || maxCover === 0) break;
    selectedTerms.push(bestPI);
    explanationSteps.push(
      `Selected Prime Implicant: ${bestPI.term} (covers ${bestPI.minterms.filter((m) => uncoveredOnes.has(m)).map((x) => 'm' + x).join(', ')})`
    );
    for (const m of bestPI.minterms) {
      uncoveredOnes.delete(m);
    }
  }

  const finalExpr = selectedTerms.map((t) => t.term).join(' + ') || '0';

  return {
    minterms: ones,
    dontCares,
    expression: finalExpr,
    groups: explanationSteps.length > 0 ? explanationSteps : ['Simplified with standard grouping.'],
  };
}

export const PocketToolsModal = ({ isOpen, onClose, initialTab = 'quick' }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const dialogRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector('button')?.focus();
    const trap = e => {
      if (e.key !== 'Tab') return;
      const nodes = [...dialogRef.current.querySelectorAll('button:not(:disabled), input, select, textarea, a[href], [tabindex="0"]')].filter(n => n.getClientRects().length);
      const first = nodes[0], last = nodes.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', trap);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', trap); previous?.focus(); };
  }, [isOpen]);

  // Sync initialTab when modal opens
  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Listen to prepvault-open-pocket-tools global event
  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.initialTab) {
        setActiveTab(e.detail.initialTab);
      }
    };
    window.addEventListener('prepvault-open-pocket-tools', handler);
    return () => window.removeEventListener('prepvault-open-pocket-tools', handler);
  }, []);

  // Close on ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // ==================== 1. K-MAP STATE & HANDLERS ====================
  // Array of 16 values: '0', '1', 'X'
  const [kmapCells, setKmapCells] = useState(Array(16).fill('0'));

  const handleCellClick = (mintermIndex) => {
    setKmapCells((prev) => {
      const copy = [...prev];
      const cur = copy[mintermIndex];
      copy[mintermIndex] = cur === '0' ? '1' : cur === '1' ? 'X' : '0';
      return copy;
    });
  };

  const kmapSolution = useMemo(() => solveKMap(kmapCells), [kmapCells]);

  const loadKmapPreset = (type) => {
    const fresh = Array(16).fill('0');
    if (type === 'clear') {
      setKmapCells(fresh);
    } else if (type === 'all_ones') {
      setKmapCells(Array(16).fill('1'));
    } else if (type === 'full_adder_sum') {
      // S = A XOR B XOR Cin -> m1, m2, m4, m7
      [1, 2, 4, 7].forEach((m) => {
        fresh[m] = '1';
      });
      setKmapCells(fresh);
    } else if (type === 'full_adder_carry') {
      // Cout = AB + BC + AC -> m3, m5, m6, m7
      [3, 5, 6, 7].forEach((m) => {
        fresh[m] = '1';
      });
      setKmapCells(fresh);
    } else if (type === 'even_parity') {
      // 0, 3, 5, 6, 9, 10, 12, 15
      [0, 3, 5, 6, 9, 10, 12, 15].forEach((m) => {
        fresh[m] = '1';
      });
      setKmapCells(fresh);
    }
  };

  // ==================== 2. TWO'S COMPLEMENT STATE & HANDLERS ====================
  const [decInputA, setDecInputA] = useState(-42);
  const [decInputB, setDecInputB] = useState(25);

  const twosCompData = useMemo(() => {
    const valA = Math.max(-128, Math.min(127, Number(decInputA) || 0));
    const valB = Math.max(-128, Math.min(127, Number(decInputB) || 0));

    // Convert decimal to 8-bit two's complement binary array [b7..b0]
    const to8Bit = (val) => {
      const u8 = (val + 256) % 256;
      return u8.toString(2).padStart(8, '0').split('').map(Number);
    };

    const bitsA = to8Bit(valA);
    const bitsB = to8Bit(valB);

    // 1's complement of A (invert bits)
    const onesCompA = bitsA.map((b) => (b === 0 ? 1 : 0));

    // Two's complement addition: bitsA + bitsB
    const sumBits = [];
    const carries = Array(9).fill(0);
    for (let i = 7; i >= 0; i--) {
      const s = bitsA[i] + bitsB[i] + carries[i + 1];
      sumBits[i] = s % 2;
      carries[i] = s >= 2 ? 1 : 0;
    }

    const cIn = carries[1]; // Carry into MSB (bit 7)
    const cOut = carries[0]; // Carry out of MSB
    const overflow = cIn !== cOut;

    // Signed decimal value of sum
    let signedSum = 0;
    for (let i = 0; i < 8; i++) {
      const weight = i === 0 ? -128 : Math.pow(2, 7 - i);
      signedSum += sumBits[i] * weight;
    }

    return {
      valA,
      valB,
      bitsA,
      bitsB,
      onesCompA,
      carries: carries.slice(0, 8),
      sumBits,
      cIn,
      cOut,
      overflow,
      expectedSum: valA + valB,
      signedSum,
    };
  }, [decInputA, decInputB]);

  // ==================== 5. IEEE-754 & IPv4 CIDR DATA & STATE ====================
  const [floatInput, setFloatInput] = useState('-12.625');
  const [ipInput, setIpInput] = useState('192.168.10.50');
  const [cidrInput, setCidrInput] = useState(26);

  const ieeeResult = useMemo(() => {
    const num = parseFloat(floatInput);
    if (isNaN(num)) return { error: 'Please enter a valid decimal number' };

    if (num === 0) {
      return {
        sign: '0',
        exponentBiased: '00000000',
        exponentDec: 0,
        actualExp: 0,
        mantissa: '00000000000000000000000',
        binary32: '00000000000000000000000000000000',
        hex: '0x00000000',
        steps: ['Input is 0. Sign=0, Biased Exponent=00000000, Mantissa=0.'],
      };
    }

    const sign = num < 0 ? '1' : '0';
    const buffer = new ArrayBuffer(4);
    const view = new DataView(buffer);
    view.setFloat32(0, num);
    const uint32 = view.getUint32(0);
    const bin32 = uint32.toString(2).padStart(32, '0');
    const hex = '0x' + uint32.toString(16).toUpperCase().padStart(8, '0');

    const expBits = bin32.slice(1, 9);
    const mantissaBits = bin32.slice(9, 32);
    const exponentDec = parseInt(expBits, 2);
    const actualExp = exponentDec - 127;

    return {
      sign,
      exponentBiased: expBits,
      exponentDec,
      actualExp,
      mantissa: mantissaBits,
      binary32: bin32,
      hex,
      steps: [
        `1. Sign Bit: ${num < 0 ? 'Negative number -> Sign bit S = 1' : 'Positive number -> Sign bit S = 0'}.`,
        `2. Absolute Value: |${num}| = ${Math.abs(num)}.`,
        `3. Scientific Binary: 1.${mantissaBits.slice(0, 8)}... x 2^(${actualExp}).`,
        `4. Biased Exponent: E_biased = E + 127 = ${actualExp} + 127 = ${exponentDec} -> 8-Bit Binary: ${expBits}.`,
        `5. Mantissa (23-bit fractional payload): ${mantissaBits}.`,
        `6. 32-Bit Hex Representation: ${hex}.`
      ]
    };
  }, [floatInput]);

  const cidrResult = useMemo(() => {
    const parts = ipInput.trim().split('.').map(Number);
    if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
      return { error: 'Please enter a valid IPv4 address (e.g. 192.168.10.50)' };
    }
    const prefix = Math.max(0, Math.min(32, parseInt(cidrInput) || 24));
    const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
    const maskInt = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;

    const intToIp = (val) => [
      (val >>> 24) & 255,
      (val >>> 16) & 255,
      (val >>> 8) & 255,
      val & 255
    ].join('.');

    const subnetMask = intToIp(maskInt);
    const networkAddress = intToIp(netInt);
    const broadcastAddress = intToIp(bcastInt);

    const totalHosts = prefix >= 31 ? (prefix === 31 ? 2 : 1) : Math.pow(2, 32 - prefix);
    const usableHosts = prefix >= 31 ? 0 : Math.max(0, totalHosts - 2);
    const firstUsable = prefix >= 31 ? 'N/A' : intToIp(netInt + 1);
    const lastUsable = prefix >= 31 ? 'N/A' : intToIp(bcastInt - 1);

    let ipClass = 'Class A';
    if (parts[0] >= 128 && parts[0] <= 191) ipClass = 'Class B';
    else if (parts[0] >= 192 && parts[0] <= 223) ipClass = 'Class C';
    else if (parts[0] >= 224 && parts[0] <= 239) ipClass = 'Class D (Multicast)';
    else if (parts[0] >= 240) ipClass = 'Class E (Experimental)';

    return {
      subnetMask,
      networkAddress,
      broadcastAddress,
      firstUsable,
      lastUsable,
      totalHosts,
      usableHosts,
      ipClass,
      prefix
    };
  }, [ipInput, cidrInput]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="calculator-title" className="w-full max-w-4xl max-h-[92dvh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Modal Top Bar */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/50 dark:bg-slate-850/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 id="calculator-title" className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-heading">
                Study calculators
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Clear inputs, worked steps and practice examples
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Segmented Tool Tabs */}
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { id: 'quick', label: 'Easy calculators', track: 'Start here', icon: Calculator, color: 'text-indigo-600' },
            {
              id: 'kmap',
              label: '4-Variable K-Map Solver',
              track: 'BS CS',
              icon: Cpu,
              color: 'text-indigo-600 dark:text-indigo-400',
            },
            {
              id: 'twos_comp',
              label: "8-Bit 1's & 2's Complement",
              track: 'BS CS',
              icon: Zap,
              color: 'text-purple-600 dark:text-purple-400',
            },
            {
              id: 'abg',
              label: 'ABG — review pending',
              track: 'BSN',
              icon: Activity,
              color: 'text-rose-600 dark:text-rose-400',
            },
            {
              id: 'iv_drip',
              label: 'IV Infusion & Drip Rate',
              track: 'BSN',
              icon: Droplets,
              color: 'text-emerald-600 dark:text-emerald-400',
            },
            {
              id: 'gpa_merit',
              label: 'Marks, GPA & aggregate',
              track: 'Uni & MDCAT',
              icon: GraduationCap,
              color: 'text-amber-600 dark:text-amber-400',
            },
            {
              id: 'ieee_cidr',
              label: 'IEEE-754 & IPv4 CIDR Solver',
              track: 'BS CS',
              icon: Binary,
              color: 'text-indigo-600 dark:text-indigo-400',
            },
            {
              id: 'antidotes',
              label: 'Medication references — review pending',
              track: 'BSN',
              icon: ShieldAlert,
              color: 'text-rose-600 dark:text-rose-400',
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? '' : tab.color}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.2 rounded-md ${isActive
                      ? 'bg-white/20 dark:bg-black/20 text-current'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                >
                  {tab.track}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* ==================== TAB 1: 4-VARIABLE K-MAP SOLVER ==================== */}
          {activeTab === 'kmap' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/60 text-xs">
                <div>
                  <h4 className="font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>4-Variable Gray Code Karnaugh Map (AB \ CD)</span>
                  </h4>
                  <p className="text-[11px] text-indigo-900/70 dark:text-indigo-300/70">
                    Click any cell to cycle value: <strong>0 → 1 → X (Don't Care)</strong>. Real-time Quine-McCluskey SOP generation.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => loadKmapPreset('full_adder_sum')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-xs font-semibold"
                  >
                    FA Sum (XOR)
                  </button>
                  <button
                    onClick={() => loadKmapPreset('full_adder_carry')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-xs font-semibold"
                  >
                    FA Carry
                  </button>
                  <button
                    onClick={() => loadKmapPreset('all_ones')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-xs font-semibold"
                  >
                    All 1s
                  </button>
                  <button
                    onClick={() => loadKmapPreset('clear')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* K-Map Grid */}
              <div className="flex flex-col items-center justify-center p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                <div className="overflow-x-auto max-w-full pb-2">
                  <table className="border-collapse select-none">
                    <thead>
                      <tr>
                        <th className="p-2 text-center text-xs font-mono font-bold text-slate-400 border-b border-r border-slate-200 dark:border-slate-700">
                          AB \ CD
                        </th>
                        {GRAY_CODES.map((cd) => (
                          <th
                            key={cd}
                            className="p-2 w-14 sm:w-16 text-center text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 border-b border-slate-200 dark:border-slate-700 bg-indigo-50/40 dark:bg-indigo-950/20"
                          >
                            {cd}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {GRAY_CODES.map((ab, rIdx) => (
                        <tr key={ab}>
                          <th className="p-2 text-center text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 border-r border-slate-200 dark:border-slate-700 bg-indigo-50/40 dark:bg-indigo-950/20">
                            {ab}
                          </th>
                          {GRAY_CODES.map((cd, cIdx) => {
                            const minterm = KMAP_CELL_MINTERMS[rIdx][cIdx];
                            const val = kmapCells[minterm];
                            return (
                              <td
                                key={cd}
                                onClick={() => handleCellClick(minterm)}
                                className="p-1 sm:p-1.5 border border-slate-200/90 dark:border-slate-800 text-center cursor-pointer"
                              >
                                <div
                                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex flex-col items-center justify-center transition-all shadow-2xs ${val === '1'
                                      ? 'bg-indigo-600 text-white font-black shadow-md scale-102 ring-2 ring-indigo-400'
                                      : val === 'X'
                                        ? 'bg-amber-400 text-slate-950 font-black'
                                        : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 font-semibold'
                                    }`}
                                >
                                  <span className="text-base sm:text-lg font-mono font-bold leading-none">
                                    {val}
                                  </span>
                                  <span
                                    className={`text-[9px] font-mono mt-1 ${val === '1'
                                        ? 'text-indigo-200'
                                        : val === 'X'
                                          ? 'text-amber-900 font-bold'
                                          : 'text-slate-400'
                                      }`}
                                  >
                                    m{minterm}
                                  </span>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Output & SOP Expression Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Simplified SOP expression (greedy grouping)
                  </span>
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-base sm:text-lg font-black text-indigo-600 dark:text-indigo-300 break-words flex items-center justify-between">
                    <span>F(A,B,C,D) = {kmapSolution.expression}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 space-y-1">
                    <div>
                      <strong>Minterms:</strong>{' '}
                      {kmapSolution.minterms.length > 0
                        ? `∑ m(${kmapSolution.minterms.join(', ')})`
                        : 'None'}
                    </div>
                    {kmapSolution.dontCares.length > 0 && (
                      <div className="text-amber-600 dark:text-amber-400">
                        <strong>Don't Cares:</strong> + d({kmapSolution.dontCares.join(', ')})
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Step-by-Step Grouping &amp; Prime Implicants
                  </span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 text-xs">
                    {kmapSolution.groups.map((grp, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px] flex items-start gap-1.5"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{grp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: 8-BIT 1's & 2's COMPLEMENT ==================== */}
          {activeTab === 'twos_comp' && (
            <div className="space-y-5">
              <div className="p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/70 dark:border-purple-900/60 text-xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-purple-950 dark:text-purple-200 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span>8-Bit Signed Arithmetic &amp; Overflow Detector</span>
                  </h4>
                  <p className="text-[11px] text-purple-900/70 dark:text-purple-300/70">
                    Range: -128 to +127. Overflow occurs when carry into sign bit ≠ carry out (V = Cin ⊕ Cout).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Operand A:
                  </label>
                  <input
                    type="number"
                    min="-128"
                    max="127"
                    value={decInputA}
                    onChange={(e) => setDecInputA(e.target.value)}
                    className="w-20 px-2 py-1 rounded-lg border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                  />
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 ml-2">
                    Operand B:
                  </label>
                  <input
                    type="number"
                    min="-128"
                    max="127"
                    value={decInputB}
                    onChange={(e) => setDecInputB(e.target.value)}
                    className="w-20 px-2 py-1 rounded-lg border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                  />
                </div>
              </div>

              {/* Bit Breakdown for Operand A */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Operand A Step-by-Step Representation ({twosCompData.valA})
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Sign Bit: {twosCompData.bitsA[0]} ({twosCompData.bitsA[0] === 1 ? 'Negative' : 'Positive'})
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400">
                      Step 1: 1's Complement (Bit Flip)
                    </span>
                    <div className="flex items-center gap-1 font-mono text-sm font-bold text-purple-600 dark:text-purple-300">
                      {twosCompData.onesCompA.map((b, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/40">
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400">
                      Step 2: 2's Complement (1's Comp + 1)
                    </span>
                    <div className="flex items-center gap-1 font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {twosCompData.bitsA.map((b, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40">
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 8-Bit Addition & Carry Ripple Table */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Two's Complement Addition: ({twosCompData.valA}) + ({twosCompData.valB})
                  </span>
                  <div
                    className={`px-2 py-0.5 rounded-lg text-xs font-bold font-mono flex items-center gap-1 ${twosCompData.overflow
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300'
                      }`}
                  >
                    {twosCompData.overflow ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>OVERFLOW (V=1)</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>VALID (V=0)</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <div className="inline-block min-w-full font-mono text-xs sm:text-sm p-3 rounded-xl bg-slate-900 text-slate-100 space-y-1">
                    {/* Carry row */}
                    <div className="flex items-center text-amber-400">
                      <span className="w-24 text-[11px] text-slate-400">Carry:</span>
                      <div className="flex gap-2">
                        {twosCompData.carries.map((c, i) => (
                          <span key={i} className="w-6 text-center text-xs opacity-75">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* A row */}
                    <div className="flex items-center">
                      <span className="w-24 text-[11px] text-slate-400">A ({twosCompData.valA}):</span>
                      <div className="flex gap-2">
                        {twosCompData.bitsA.map((b, i) => (
                          <span key={i} className="w-6 text-center font-bold">
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* B row */}
                    <div className="flex items-center">
                      <span className="w-24 text-[11px] text-slate-400">B ({twosCompData.valB}):</span>
                      <div className="flex gap-2">
                        {twosCompData.bitsB.map((b, i) => (
                          <span key={i} className="w-6 text-center font-bold">
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-700 my-1"></div>

                    {/* Sum row */}
                    <div className="flex items-center text-emerald-400">
                      <span className="w-24 text-[11px] text-slate-400">Sum ({twosCompData.signedSum}):</span>
                      <div className="flex gap-2">
                        {twosCompData.sumBits.map((b, i) => (
                          <span key={i} className="w-6 text-center font-black">
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500">
                  Carry In to MSB = <strong>{twosCompData.cIn}</strong>, Carry Out of MSB ={' '}
                  <strong>{twosCompData.cOut}</strong>. XOR ={' '}
                  <strong>{twosCompData.cIn ^ twosCompData.cOut}</strong>.{' '}
                  {twosCompData.overflow
                    ? `Mathematical sum (${twosCompData.expectedSum}) exceeds signed 8-bit capacity [-128, 127].`
                    : `Hardware result matches decimal addition exactly (${twosCompData.signedSum}).`}
                </p>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: ABG ROME INTERPRETER ==================== */}
          {activeTab === 'abg' && <div className="space-y-3"><h3 className="text-lg font-bold">ABG teaching tool under review</h3><p>The previous automated interpretation did not handle mixed disorders or compensation reliably. It is unavailable until qualified clinical review is complete.</p><button className="rounded-xl border px-4 py-3" onClick={() => setActiveTab('quick')}>Open study calculators</button></div>}

          {activeTab === 'iv_drip' && <EasyCalculators initialKind="iv" fixed />}
          {(activeTab === 'quick' || activeTab === 'gpa_merit') && <EasyCalculators key={activeTab} />}

          {activeTab === 'ieee_cidr' && (
            <div className="space-y-6">
              {/* Tool 1: IEEE-754 32-Bit Single Precision Converter */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Binary className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-xs font-black uppercase font-mono tracking-wider text-slate-800 dark:text-white">
                      1. IEEE-754 32-Bit Single-Precision Floating-Point Converter
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Sign (1) • Exponent (8) • Mantissa (23)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 mb-1">
                      Decimal Float Input (e.g. -12.625)
                    </label>
                    <input
                      type="text"
                      value={floatInput}
                      onChange={(e) => setFloatInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono font-bold text-xs text-slate-900 dark:text-white"
                      placeholder="-12.625"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 self-end pb-0.5">
                    {['-12.625', '0.15625', '17.5', '-85.125', '263.3'].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => setFloatInput(preset)}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 text-[11px] font-mono font-bold transition"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {ieeeResult.error ? (
                  <p className="text-xs text-rose-500 font-mono">{ieeeResult.error}</p>
                ) : (
                  <div className="space-y-3">
                    {/* Bits Display Breakdown */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs font-mono">
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase block">Sign Bit (S)</span>
                        <span className="text-base font-black text-rose-500">{ieeeResult.sign}</span>
                        <span className="text-[10px] text-slate-500 block">{ieeeResult.sign === '1' ? 'Negative' : 'Positive'}</span>
                      </div>

                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase block">Biased Exp (8-Bit)</span>
                        <span className="text-base font-black text-indigo-600 dark:text-indigo-400">{ieeeResult.exponentBiased}</span>
                        <span className="text-[10px] text-slate-500 block">E={ieeeResult.actualExp} (Bias: {ieeeResult.exponentDec})</span>
                      </div>

                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 sm:col-span-2">
                        <span className="text-[10px] text-slate-400 uppercase block">32-Bit Hex &amp; Mantissa</span>
                        <span className="text-base font-black text-emerald-600 dark:text-emerald-400">{ieeeResult.hex}</span>
                        <span className="text-[10px] text-slate-500 block truncate">M: {ieeeResult.mantissa}</span>
                      </div>
                    </div>

                    {/* Step-by-Step Exam Working */}
                    <div className="p-3 rounded-xl bg-slate-900 text-slate-200 text-xs font-mono space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block border-b border-slate-800 pb-1">
                        Step-by-Step Examination Solution:
                      </span>
                      {ieeeResult.steps.map((st, sIdx) => (
                        <p key={sIdx} className="text-slate-300 text-[11px] leading-relaxed">
                          {st}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Tool 2: IPv4 CIDR & Subnetting Calculator */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Network className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-xs font-black uppercase font-mono tracking-wider text-slate-800 dark:text-white">
                      2. IPv4 CIDR &amp; Variable-Length Subnetting Calculator
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Prefix Range: /0 to /32
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 mb-1">
                      IPv4 Host IP Address
                    </label>
                    <input
                      type="text"
                      value={ipInput}
                      onChange={(e) => setIpInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono font-bold text-xs text-slate-900 dark:text-white"
                      placeholder="192.168.10.50"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 mb-1">
                      CIDR Prefix (/{cidrInput})
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="32"
                      value={cidrInput}
                      onChange={(e) => setCidrInput(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono font-bold text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Quick Presets:</span>
                  {[
                    { ip: '192.168.1.1', prefix: 24 },
                    { ip: '192.168.10.50', prefix: 26 },
                    { ip: '10.0.0.1', prefix: 8 },
                    { ip: '172.16.5.20', prefix: 20 },
                    { ip: '192.168.0.1', prefix: 30 },
                  ].map((pr, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setIpInput(pr.ip);
                        setCidrInput(pr.prefix);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 text-[11px] font-mono font-bold transition"
                    >
                      {pr.ip}/{pr.prefix}
                    </button>
                  ))}
                </div>

                {cidrResult.error ? (
                  <p className="text-xs text-rose-500 font-mono">{cidrResult.error}</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 uppercase block">Subnet Mask</span>
                      <span className="font-bold text-slate-900 dark:text-white truncate block">{cidrResult.subnetMask}</span>
                      <span className="text-[10px] text-slate-500 block">/{cidrResult.prefix}</span>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 uppercase block">Network Address</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 truncate block">{cidrResult.networkAddress}</span>
                      <span className="text-[10px] text-slate-500 block">Subnet ID</span>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 uppercase block">Broadcast Address</span>
                      <span className="font-bold text-rose-600 dark:text-rose-400 truncate block">{cidrResult.broadcastAddress}</span>
                      <span className="text-[10px] text-slate-500 block">All Host Bits = 1</span>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 uppercase block">Usable Host Count</span>
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm block">{cidrResult.usableHosts} Hosts</span>
                      <span className="text-[10px] text-slate-500 block">2^(32-{cidrResult.prefix}) - 2</span>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 sm:col-span-2">
                      <span className="text-[10px] text-slate-400 uppercase block">Usable Host Range</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                        {cidrResult.firstUsable} &rarr; {cidrResult.lastUsable}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 sm:col-span-2">
                      <span className="text-[10px] text-slate-400 uppercase block">IP Address Class</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        {cidrResult.ipClass}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 7: HIGH-ALERT PHARMACOLOGY ANTIDOTES ==================== */}
          {activeTab === 'antidotes' && <div className="space-y-3"><h3 className="text-lg font-bold">Medication reference under review</h3><p>The previous limited interaction list could imply that unlisted combinations were safe. It is unavailable pending qualified pharmacy review and verified sources.</p></div>}

        </div>
      </div>
    </div>
  );
};

export default PocketToolsModal;
