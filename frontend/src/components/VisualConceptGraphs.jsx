import React, { useState, useMemo } from 'react';
import {
  Activity,
  LineChart,
  Sliders,
  Zap,
  RotateCcw,
  Info,
  Sparkles,
  TrendingUp,
  Cpu,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Play,
  Gauge,
  Heart,
  Droplet,
  Network,
  Maximize2
} from 'lucide-react';

export default function VisualConceptGraphs({
  isMedical = true,
  subjectCode = 'ANAT-101',
  unitTitle = ''
}) {
  // Domain selection (auto-detected, with manual override toggle)
  const [activeDomain, setActiveDomain] = useState(isMedical ? 'medical' : 'cs');
  const [activeGraphIndex, setActiveGraphIndex] = useState(0);

  // -------------------------------------------------------------
  // GRAPH 1 (Medical): Frank-Starling Cardiac Curve
  // -------------------------------------------------------------
  const [starlingPreload, setStarlingPreload] = useState(120); // EDV: 50 to 200 mL
  const [starlingState, setStarlingState] = useState('normal'); // 'normal' | 'digoxin' | 'chf'

  // Function to calculate Stroke Volume (SV) based on EDV and inotropic state
  const calculateSV = (edv, state) => {
    // Normal peak at ~140-160 mL EDV
    let base = 70 * Math.sin(((edv - 40) / 160) * (Math.PI / 2));
    if (state === 'digoxin') {
      base = base * 1.35; // Shifts UP and LEFT
    } else if (state === 'chf') {
      base = base * 0.65; // Depressed plateau
    }
    return Math.max(15, Math.min(115, Math.round(base)));
  };

  const currentSV = useMemo(() => calculateSV(starlingPreload, starlingState), [starlingPreload, starlingState]);

  // Generate SVG path for Starling curves
  const generateStarlingPath = (state) => {
    const points = [];
    for (let x = 50; x <= 200; x += 10) {
      const sv = calculateSV(x, state);
      // Map x (50 to 200) to SVG coords (50 to 350)
      const svgX = 50 + ((x - 50) / 150) * 300;
      // Map sv (0 to 120) to SVG coords (220 to 30)
      const svgY = 220 - (sv / 120) * 190;
      points.push(`${svgX},${svgY}`);
    }
    return `M ${points.join(' L ')}`;
  };

  // -------------------------------------------------------------
  // GRAPH 2 (Medical): Oxygen-Hemoglobin Dissociation Curve (Bohr Effect)
  // -------------------------------------------------------------
  const [bohrShift, setBohrShift] = useState('normal'); // 'normal' | 'right' | 'left'
  const [bohrPaO2, setBohrPaO2] = useState(40); // PaO2: 10 to 100 mmHg

  // Hill equation approximation for O2 Saturation
  const calculateSaO2 = (pao2, shift) => {
    // P50 values
    let p50 = 27;
    if (shift === 'right') p50 = 36; // CADET shifts right
    if (shift === 'left') p50 = 19; // Left shift
    const n = 2.7; // Hill coefficient
    const sat = (Math.pow(pao2, n) / (Math.pow(p50, n) + Math.pow(pao2, n))) * 100;
    return Math.max(0, Math.min(100, Math.round(sat * 10) / 10));
  };

  const currentSaO2 = useMemo(() => calculateSaO2(bohrPaO2, bohrShift), [bohrPaO2, bohrShift]);

  const generateBohrPath = (shift) => {
    const points = [];
    for (let p = 0; p <= 100; p += 2) {
      const sat = calculateSaO2(p, shift);
      const svgX = 50 + (p / 100) * 300;
      const svgY = 220 - (sat / 100) * 190;
      points.push(`${svgX},${svgY}`);
    }
    return `M ${points.join(' L ')}`;
  };

  // -------------------------------------------------------------
  // GRAPH 3 (Medical): Pharmacokinetics Plasma Concentration Curve
  // -------------------------------------------------------------
  const [pkRoute, setPkRoute] = useState('oral'); // 'iv' | 'oral'
  const [pkHalfLife, setPkHalfLife] = useState(4); // t1/2: 2 to 12 hrs
  const [pkTime, setPkTime] = useState(3); // Time cursor: 0 to 24 hrs

  const calculatePlasmaConc = (t, route, halfLife) => {
    const ke = 0.693 / halfLife;
    if (route === 'iv') {
      const c0 = 95;
      return Math.round(c0 * Math.exp(-ke * t) * 10) / 10;
    } else {
      // 1-compartment oral absorption model: ka > ke
      const ka = ke * 3.5;
      const conc = 120 * (ka / (ka - ke)) * (Math.exp(-ke * t) - Math.exp(-ka * t));
      return Math.max(0, Math.round(conc * 10) / 10);
    }
  };

  const currentPlasmaConc = useMemo(() => calculatePlasmaConc(pkTime, pkRoute, pkHalfLife), [pkTime, pkRoute, pkHalfLife]);

  const generatePkPath = (route, halfLife) => {
    const points = [];
    for (let t = 0; t <= 24; t += 0.5) {
      const c = calculatePlasmaConc(t, route, halfLife);
      const svgX = 50 + (t / 24) * 300;
      const svgY = 220 - (Math.min(100, c) / 100) * 190;
      points.push(`${svgX},${svgY}`);
    }
    return `M ${points.join(' L ')}`;
  };

  // -------------------------------------------------------------
  // GRAPH 4 (CS): Big-O Time Complexity Growth Visualizer
  // -------------------------------------------------------------
  const [bigON, setBigON] = useState(16); // N = 4 to 64

  const bigOValues = useMemo(() => {
    return {
      o1: 1,
      oLogN: Math.round(Math.log2(bigON) * 10) / 10,
      oN: bigON,
      oNLogN: Math.round(bigON * Math.log2(bigON)),
      oNSquared: Math.min(4096, bigON * bigON)
    };
  }, [bigON]);

  // Scaled paths for Big-O (normalized against max visual range)
  const generateBigOPath = (type) => {
    const points = [];
    for (let n = 4; n <= 64; n += 2) {
      let val = 1;
      if (type === 'o1') val = 5;
      else if (type === 'oLogN') val = Math.log2(n) * 4;
      else if (type === 'oN') val = n;
      else if (type === 'oNLogN') val = (n * Math.log2(n)) / 3.5;
      else if (type === 'oNSquared') val = Math.pow(n, 2) / 35;

      const svgX = 50 + ((n - 4) / 60) * 300;
      const clampedVal = Math.min(120, val);
      const svgY = 220 - (clampedVal / 120) * 190;
      points.push(`${svgX},${svgY}`);
    }
    return `M ${points.join(' L ')}`;
  };

  // -------------------------------------------------------------
  // GRAPH 5 (CS): TCP Congestion Control Sawtooth Graph
  // -------------------------------------------------------------
  const [ssthresh, setSsthresh] = useState(32); // 16 to 48 KB
  const [tcpEvent, setTcpEvent] = useState('normal'); // 'normal' | 'loss_ack' | 'loss_timeout'

  // Precomputed points for classic TCP Tahoe / Reno sawtooth
  const tcpPoints = useMemo(() => {
    const pts = [];
    let cwnd = 2; // start at 1-2 MSS
    let mode = 'slow_start';

    for (let rtt = 1; rtt <= 20; rtt++) {
      if (tcpEvent === 'loss_ack' && rtt === 10) {
        // Fast Retransmit / Recovery: cut to half
        cwnd = Math.max(4, Math.round(cwnd / 2));
        mode = 'congestion_avoidance';
      } else if (tcpEvent === 'loss_timeout' && rtt === 10) {
        // Timeout: drop to 1 MSS
        cwnd = 2;
        mode = 'slow_start';
      } else {
        if (mode === 'slow_start') {
          cwnd = cwnd * 2;
          if (cwnd >= ssthresh) {
            cwnd = ssthresh;
            mode = 'congestion_avoidance';
          }
        } else {
          // Linear Additive Increase (+2 KB per RTT)
          cwnd += 2;
          if (cwnd > 56) {
            cwnd = Math.round(ssthresh / 2);
          }
        }
      }
      pts.push({ rtt, cwnd: Math.min(60, cwnd) });
    }
    return pts;
  }, [ssthresh, tcpEvent]);

  const tcpPathString = useMemo(() => {
    const coords = tcpPoints.map((p) => {
      const svgX = 50 + ((p.rtt - 1) / 19) * 300;
      const svgY = 220 - (p.cwnd / 60) * 190;
      return `${svgX},${svgY}`;
    });
    return `M ${coords.join(' L ')}`;
  }, [tcpPoints]);

  // -------------------------------------------------------------
  // GRAPH 6 (CS): Amdahl's Law Speedup Curve
  // -------------------------------------------------------------
  const [amdahlP, setAmdahlP] = useState(85); // Parallel fraction % (50 to 99)
  const [amdahlCores, setAmdahlCores] = useState(16); // 1 to 64 cores

  const amdahlSpeedup = useMemo(() => {
    const p = amdahlP / 100;
    const n = amdahlCores;
    const s = 1 / ((1 - p) + (p / n));
    return Math.round(s * 100) / 100;
  }, [amdahlP, amdahlCores]);

  const amdahlMaxLimit = useMemo(() => {
    const p = amdahlP / 100;
    return Math.round((1 / (1 - p)) * 10) / 10;
  }, [amdahlP]);

  const generateAmdahlPath = (pFraction) => {
    const p = pFraction / 100;
    const points = [];
    for (let cores = 1; cores <= 64; cores += 2) {
      const s = 1 / ((1 - p) + (p / cores));
      const svgX = 50 + ((cores - 1) / 63) * 300;
      const svgY = 220 - (Math.min(25, s) / 25) * 190;
      points.push(`${svgX},${svgY}`);
    }
    return `M ${points.join(' L ')}`;
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header with Domain Switcher */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <LineChart className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
                Interactive SVG Simulator
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Phase 42 Concept Engine
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Dynamic Cause-and-Effect Concept Graphs
            </h3>
          </div>
        </div>

        {/* Domain Segmented Toggle */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
          <button
            onClick={() => {
              setActiveDomain('medical');
              setActiveGraphIndex(0);
            }}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeDomain === 'medical'
                ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>BSN Medical (3 Graphs)</span>
          </button>
          <button
            onClick={() => {
              setActiveDomain('cs');
              setActiveGraphIndex(0);
            }}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeDomain === 'cs'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>BS CS Logic (3 Graphs)</span>
          </button>
        </div>
      </div>

      {/* Graph Tabs Selector */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar bg-slate-50/30 dark:bg-slate-900/50 text-xs">
        {activeDomain === 'medical' ? (
          <>
            <button
              onClick={() => setActiveGraphIndex(0)}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeGraphIndex === 0
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>1. Frank-Starling Cardiac Curve</span>
            </button>
            <button
              onClick={() => setActiveGraphIndex(1)}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeGraphIndex === 1
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>2. O2-Hb Dissociation (Bohr Effect)</span>
            </button>
            <button
              onClick={() => setActiveGraphIndex(2)}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeGraphIndex === 2
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Droplet className="w-3.5 h-3.5" />
              <span>3. Pharmacokinetics Plasma Curve</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setActiveGraphIndex(0)}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeGraphIndex === 0
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>1. Big-O Complexity Growth</span>
            </button>
            <button
              onClick={() => setActiveGraphIndex(1)}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeGraphIndex === 1
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>2. TCP Sawtooth Congestion</span>
            </button>
            <button
              onClick={() => setActiveGraphIndex(2)}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeGraphIndex === 2
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>3. Amdahl's Law Speedup</span>
            </button>
          </>
        )}
      </div>

      {/* Graph Area & Live Sliders Grid */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SVG Curve Plot Canvas (7 Columns) */}
        <div className="lg:col-span-7 bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner flex flex-col items-center">
          <svg
            viewBox="0 0 380 250"
            className="w-full h-auto select-none overflow-visible"
            role="img"
            aria-label="Coordinate Concept Graph"
          >
            {/* Grid Lines */}
            <line x1="50" y1="30" x2="350" y2="30" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.75" />
            <line x1="50" y1="95" x2="350" y2="95" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.75" />
            <line x1="50" y1="160" x2="350" y2="160" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.75" />
            <line x1="125" y1="30" x2="125" y2="220" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.75" />
            <line x1="200" y1="30" x2="200" y2="220" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.75" />
            <line x1="275" y1="30" x2="275" y2="220" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.75" />

            {/* X and Y Main Axes */}
            <line x1="50" y1="220" x2="360" y2="220" stroke="#94a3b8" strokeWidth="1.75" />
            <line x1="50" y1="20" x2="50" y2="220" stroke="#94a3b8" strokeWidth="1.75" />

            {/* GRAPH 1: FRANK-STARLING */}
            {activeDomain === 'medical' && activeGraphIndex === 0 && (
              <>
                {/* Reference Baseline Normal Curve */}
                {starlingState !== 'normal' && (
                  <path
                    d={generateStarlingPath('normal')}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                )}

                {/* Active Dynamic Curve */}
                <path
                  d={generateStarlingPath(starlingState)}
                  fill="none"
                  stroke={starlingState === 'digoxin' ? '#10b981' : starlingState === 'chf' ? '#f43f5e' : '#38bdf8'}
                  strokeWidth="3.5"
                  className="transition-all duration-300"
                />

                {/* Operating Point Dot */}
                {(() => {
                  const svgX = 50 + ((starlingPreload - 50) / 150) * 300;
                  const svgY = 220 - (currentSV / 120) * 190;
                  return (
                    <g>
                      <circle cx={svgX} cy={svgY} r="7" fill="#fbbf24" className="animate-pulse" />
                      <circle cx={svgX} cy={svgY} r="4" fill="#ffffff" />
                      <line x1={svgX} y1={svgY} x2={svgX} y2="220" stroke="#fbbf24" strokeDasharray="2 2" strokeWidth="1" />
                      <line x1="50" y1={svgY} x2={svgX} y2={svgY} stroke="#fbbf24" strokeDasharray="2 2" strokeWidth="1" />
                      <text x={svgX + 8} y={svgY - 8} fill="#fbbf24" fontSize="10" fontWeight="bold">
                        {currentSV} mL
                      </text>
                    </g>
                  );
                })()}

                {/* Axis Labels */}
                <text x="200" y="242" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">
                  Preload / End-Diastolic Volume EDV (mL)
                </text>
                <text x="15" y="125" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold" transform="rotate(-90 15,125)">
                  Stroke Volume SV (mL)
                </text>
              </>
            )}

            {/* GRAPH 2: BOHR EFFECT */}
            {activeDomain === 'medical' && activeGraphIndex === 1 && (
              <>
                {/* Normal reference curve if shifted */}
                {bohrShift !== 'normal' && (
                  <path
                    d={generateBohrPath('normal')}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                )}

                {/* Active S-Curve */}
                <path
                  d={generateBohrPath(bohrShift)}
                  fill="none"
                  stroke={bohrShift === 'right' ? '#f97316' : bohrShift === 'left' ? '#06b6d4' : '#3b82f6'}
                  strokeWidth="3.5"
                  className="transition-all duration-300"
                />

                {/* P50 dashed horizontal line at 50% */}
                <line x1="50" y1="125" x2="350" y2="125" stroke="#ef4444" strokeDasharray="3 3" strokeWidth="1" />
                <text x="54" y="120" fill="#ef4444" fontSize="9" fontWeight="bold">P50 (50% SaO2)</text>

                {/* Operating Point Dot */}
                {(() => {
                  const svgX = 50 + (bohrPaO2 / 100) * 300;
                  const svgY = 220 - (currentSaO2 / 100) * 190;
                  return (
                    <g>
                      <circle cx={svgX} cy={svgY} r="7" fill="#10b981" className="animate-pulse" />
                      <circle cx={svgX} cy={svgY} r="4" fill="#ffffff" />
                      <line x1={svgX} y1={svgY} x2={svgX} y2="220" stroke="#10b981" strokeDasharray="2 2" strokeWidth="1" />
                      <line x1="50" y1={svgY} x2={svgX} y2={svgY} stroke="#10b981" strokeDasharray="2 2" strokeWidth="1" />
                      <text x={svgX + 8} y={svgY - 8} fill="#10b981" fontSize="10" fontWeight="bold">
                        {currentSaO2}%
                      </text>
                    </g>
                  );
                })()}

                {/* Axis Labels */}
                <text x="200" y="242" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">
                  Partial Pressure of O2 / PaO2 (mmHg)
                </text>
                <text x="15" y="125" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold" transform="rotate(-90 15,125)">
                  Hemoglobin Saturation SaO2 (%)
                </text>
              </>
            )}

            {/* GRAPH 3: PHARMACOKINETICS */}
            {activeDomain === 'medical' && activeGraphIndex === 2 && (
              <>
                {/* Therapeutic Window Shading (40 to 80 mg/L) */}
                <rect x="50" y="68" width="300" height="76" fill="#10b981" fillOpacity="0.15" />
                <text x="54" y="80" fill="#34d399" fontSize="9" fontWeight="bold">Therapeutic Window (40 - 80 mg/L)</text>
                <text x="54" y="60" fill="#f87171" fontSize="9" fontWeight="bold">Toxic Threshold / MTC (&gt;80 mg/L)</text>

                {/* Active PK Curve */}
                <path
                  d={generatePkPath(pkRoute, pkHalfLife)}
                  fill="none"
                  stroke="#818cf8"
                  strokeWidth="3.5"
                  className="transition-all duration-300"
                />

                {/* Cursor Dot */}
                {(() => {
                  const svgX = 50 + (pkTime / 24) * 300;
                  const svgY = 220 - (Math.min(100, currentPlasmaConc) / 100) * 190;
                  return (
                    <g>
                      <circle cx={svgX} cy={svgY} r="7" fill="#fbbf24" className="animate-pulse" />
                      <circle cx={svgX} cy={svgY} r="4" fill="#ffffff" />
                      <line x1={svgX} y1={svgY} x2={svgX} y2="220" stroke="#fbbf24" strokeDasharray="2 2" strokeWidth="1" />
                      <text x={svgX + 8} y={svgY - 8} fill="#fbbf24" fontSize="10" fontWeight="bold">
                        {currentPlasmaConc} mg/L
                      </text>
                    </g>
                  );
                })()}

                {/* Axis Labels */}
                <text x="200" y="242" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">
                  Time Post-Dose (Hours)
                </text>
                <text x="15" y="125" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold" transform="rotate(-90 15,125)">
                  Plasma Drug Level (mg/L)
                </text>
              </>
            )}

            {/* GRAPH 4: BIG-O TIME COMPLEXITY */}
            {activeDomain === 'cs' && activeGraphIndex === 0 && (
              <>
                {/* 5 Complexity Curves */}
                <path d={generateBigOPath('o1')} fill="none" stroke="#10b981" strokeWidth="2.5" />
                <path d={generateBigOPath('oLogN')} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
                <path d={generateBigOPath('oN')} fill="none" stroke="#fbbf24" strokeWidth="2.5" />
                <path d={generateBigOPath('oNLogN')} fill="none" stroke="#a855f7" strokeWidth="2.5" />
                <path d={generateBigOPath('oNSquared')} fill="none" stroke="#f43f5e" strokeWidth="3" />

                {/* Legend tags */}
                <text x="310" y="210" fill="#10b981" fontSize="9" fontWeight="bold">O(1)</text>
                <text x="310" y="185" fill="#38bdf8" fontSize="9" fontWeight="bold">O(log N)</text>
                <text x="310" y="125" fill="#fbbf24" fontSize="9" fontWeight="bold">O(N)</text>
                <text x="270" y="55" fill="#a855f7" fontSize="9" fontWeight="bold">O(N log N)</text>
                <text x="160" y="40" fill="#f43f5e" fontSize="9" fontWeight="bold">O(N^2)</text>

                {/* Vertical Cursor at N */}
                {(() => {
                  const svgX = 50 + ((bigON - 4) / 60) * 300;
                  return (
                    <g>
                      <line x1={svgX} y1="30" x2={svgX} y2="220" stroke="#ffffff" strokeDasharray="3 3" strokeWidth="1" />
                      <circle cx={svgX} cy="220" r="4" fill="#ffffff" />
                      <text x={svgX} y="25" fill="#ffffff" fontSize="9" textAnchor="middle" fontWeight="bold">
                        N = {bigON}
                      </text>
                    </g>
                  );
                })()}

                {/* Axis Labels */}
                <text x="200" y="242" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">
                  Input Elements Size (N)
                </text>
                <text x="15" y="125" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold" transform="rotate(-90 15,125)">
                  Execution Operations
                </text>
              </>
            )}

            {/* GRAPH 5: TCP CONGESTION SAWTOOTH */}
            {activeDomain === 'cs' && activeGraphIndex === 1 && (
              <>
                {/* ssthresh threshold line */}
                {(() => {
                  const thresholdY = 220 - (ssthresh / 60) * 190;
                  return (
                    <g>
                      <line x1="50" y1={thresholdY} x2="350" y2={thresholdY} stroke="#f59e0b" strokeDasharray="3 3" strokeWidth="1.25" />
                      <text x="54" y={thresholdY - 4} fill="#f59e0b" fontSize="9" fontWeight="bold">
                        ssthresh = {ssthresh} KB
                      </text>
                    </g>
                  );
                })()}

                {/* Sawtooth path */}
                <path d={tcpPathString} fill="none" stroke="#38bdf8" strokeWidth="3" />

                {/* Data points */}
                {tcpPoints.map((p, idx) => {
                  const svgX = 50 + ((p.rtt - 1) / 19) * 300;
                  const svgY = 220 - (p.cwnd / 60) * 190;
                  return (
                    <circle key={idx} cx={svgX} cy={svgY} r="3" fill="#ffffff" />
                  );
                })}

                {/* Axis Labels */}
                <text x="200" y="242" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">
                  Transmission Rounds (RTT)
                </text>
                <text x="15" y="125" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold" transform="rotate(-90 15,125)">
                  Congestion Window cwnd (KB)
                </text>
              </>
            )}

            {/* GRAPH 6: AMDAHL'S SPEEDUP */}
            {activeDomain === 'cs' && activeGraphIndex === 2 && (
              <>
                {/* Asymptotic Maximum Speedup Horizontal Line */}
                {(() => {
                  const limitY = 220 - (Math.min(25, amdahlMaxLimit) / 25) * 190;
                  return (
                    <g>
                      <line x1="50" y1={limitY} x2="350" y2={limitY} stroke="#ec4899" strokeDasharray="3 3" strokeWidth="1.25" />
                      <text x="54" y={limitY - 4} fill="#ec4899" fontSize="9" fontWeight="bold">
                        Theoretical Max Speedup: {amdahlMaxLimit}x (at inf cores)
                      </text>
                    </g>
                  );
                })()}

                {/* Dynamic Speedup Curve */}
                <path d={generateAmdahlPath(amdahlP)} fill="none" stroke="#06b6d4" strokeWidth="3.5" />

                {/* Active Operating Point */}
                {(() => {
                  const svgX = 50 + ((amdahlCores - 1) / 63) * 300;
                  const svgY = 220 - (Math.min(25, amdahlSpeedup) / 25) * 190;
                  return (
                    <g>
                      <circle cx={svgX} cy={svgY} r="7" fill="#fbbf24" className="animate-pulse" />
                      <circle cx={svgX} cy={svgY} r="4" fill="#ffffff" />
                      <text x={svgX + 8} y={svgY - 8} fill="#fbbf24" fontSize="10" fontWeight="bold">
                        {amdahlSpeedup}x
                      </text>
                    </g>
                  );
                })()}

                {/* Axis Labels */}
                <text x="200" y="242" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">
                  Number of Processor Cores (N)
                </text>
                <text x="15" y="125" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold" transform="rotate(-90 15,125)">
                  Speedup Factor S(N)
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Interactive Controls & Real-Time Parameter Sliders (5 Columns) */}
        <div className="lg:col-span-5 space-y-5">
          {/* MEDICAL GRAPH 1 CONTROLS: FRANK-STARLING */}
          {activeDomain === 'medical' && activeGraphIndex === 0 && (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Cardiac Inotropic Condition:
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                  <button
                    onClick={() => setStarlingState('normal')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      starlingState === 'normal'
                        ? 'bg-blue-50 border-blue-300 dark:bg-blue-950/60 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Normal State
                  </button>
                  <button
                    onClick={() => setStarlingState('digoxin')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      starlingState === 'digoxin'
                        ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    + Inotrope (Digoxin)
                  </button>
                  <button
                    onClick={() => setStarlingState('chf')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      starlingState === 'chf'
                        ? 'bg-rose-50 border-rose-300 dark:bg-rose-950/60 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    - Heart Failure (CHF)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Preload (End-Diastolic Volume):
                  </span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
                    {starlingPreload} mL
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="200"
                  step="5"
                  value={starlingPreload}
                  onChange={(e) => setStarlingPreload(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Resulting Stroke Volume:</span>
                  <span className="text-sm font-mono text-emerald-600 dark:text-emerald-400">{currentSV} mL / beat</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>Estimated Cardiac Output (at 72 bpm):</span>
                  <span className="font-mono">{((currentSV * 72) / 1000).toFixed(2)} L/min</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Viva Rationale: </strong>
                  Increasing venous return stretches ventricular myocytes up to an optimal length (~2.2 um), maximizing actin-myosin cross-bridge overlap and ejection force. Beyond 200 mL, overstretch causes pulmonary edema.
                </div>
              </div>
            </div>
          )}

          {/* MEDICAL GRAPH 2 CONTROLS: BOHR EFFECT */}
          {activeDomain === 'medical' && activeGraphIndex === 1 && (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Metabolic Shift Condition:
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                  <button
                    onClick={() => setBohrShift('normal')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      bohrShift === 'normal'
                        ? 'bg-blue-50 border-blue-300 dark:bg-blue-950/60 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Normal (pH 7.4)
                  </button>
                  <button
                    onClick={() => setBohrShift('right')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      bohrShift === 'right'
                        ? 'bg-amber-50 border-amber-300 dark:bg-amber-950/60 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Right Shift (CADET)
                  </button>
                  <button
                    onClick={() => setBohrShift('left')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      bohrShift === 'left'
                        ? 'bg-cyan-50 border-cyan-300 dark:bg-cyan-950/60 dark:border-cyan-800 text-cyan-800 dark:text-cyan-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Left Shift (Alkalosis)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Tissue Oxygen Tension (PaO2):
                  </span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
                    {bohrPaO2} mmHg
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="2"
                  value={bohrPaO2}
                  onChange={(e) => setBohrPaO2(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Hemoglobin Saturation:</span>
                  <span className="text-sm font-mono text-emerald-600 dark:text-emerald-400">{currentSaO2}%</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>P50 Benchmark:</span>
                  <span className="font-mono">{bohrShift === 'right' ? '36 mmHg (High P50)' : bohrShift === 'left' ? '19 mmHg (Low P50)' : '27 mmHg (Normal)'}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/40 text-xs text-purple-900 dark:text-purple-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Mnemonic CADET Face Right: </strong>
                  <strong>C</strong>O2, <strong>A</strong>cidosis (low pH), <strong>D</strong>PG (2,3-DPG), <strong>E</strong>xercise, and <strong>T</strong>emperature shift curve RIGHT, lowering affinity so oxygen is readily unloaded into hard-working muscle tissues!
                </div>
              </div>
            </div>
          )}

          {/* MEDICAL GRAPH 3 CONTROLS: PHARMACOKINETICS */}
          {activeDomain === 'medical' && activeGraphIndex === 2 && (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Drug Administration Route:
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                  <button
                    onClick={() => setPkRoute('oral')}
                    className={`py-2 px-3 rounded-xl border text-center transition ${
                      pkRoute === 'oral'
                        ? 'bg-indigo-50 border-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Oral Tablet (Cmax at ~2-3h)
                  </button>
                  <button
                    onClick={() => setPkRoute('iv')}
                    className={`py-2 px-3 rounded-xl border text-center transition ${
                      pkRoute === 'iv'
                        ? 'bg-indigo-50 border-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    IV Bolus (Instant C0 Peak)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Elimination Half-Life (t1/2):
                  </span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
                    {pkHalfLife} Hours
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="12"
                  step="1"
                  value={pkHalfLife}
                  onChange={(e) => setPkHalfLife(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">Time Cursor:</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
                    Hour {pkTime}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="24"
                  step="0.5"
                  value={pkTime}
                  onChange={(e) => setPkTime(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Plasma Drug Concentration:</span>
                  <span className={`text-sm font-mono font-bold ${
                    currentPlasmaConc > 80
                      ? 'text-rose-600 dark:text-rose-400'
                      : currentPlasmaConc >= 40
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}>
                    {currentPlasmaConc} mg/L
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Therapeutic Status:</span>
                  <span className="font-semibold">
                    {currentPlasmaConc > 80
                      ? 'TOXIC OVERDOSE (MTC Exceeded)'
                      : currentPlasmaConc >= 40
                      ? 'OPTIMAL THERAPEUTIC WINDOW'
                      : 'SUB-THERAPEUTIC (Ineffective)'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* CS GRAPH 1 CONTROLS: BIG-O TIME COMPLEXITY */}
          {activeDomain === 'cs' && activeGraphIndex === 0 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">Input Data Size (N):</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded">
                    N = {bigON} Elements
                  </span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="64"
                  step="2"
                  value={bigON}
                  onChange={(e) => setBigON(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              {/* Real-time Operation Comparison Matrix */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 uppercase block">O(1) Constant</span>
                  <span className="text-base font-black font-mono text-emerald-900 dark:text-emerald-200">{bigOValues.o1} op</span>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
                  <span className="text-[10px] font-mono font-bold text-sky-700 dark:text-sky-300 uppercase block">O(log2 N) Binary</span>
                  <span className="text-base font-black font-mono text-sky-900 dark:text-sky-200">{bigOValues.oLogN} ops</span>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                  <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-300 uppercase block">O(N) Linear</span>
                  <span className="text-base font-black font-mono text-amber-900 dark:text-amber-200">{bigOValues.oN} ops</span>
                </div>
                <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
                  <span className="text-[10px] font-mono font-bold text-purple-700 dark:text-purple-300 uppercase block">O(N log N) Merge</span>
                  <span className="text-base font-black font-mono text-purple-900 dark:text-purple-200">{bigOValues.oNLogN} ops</span>
                </div>
                <div className="col-span-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                  <span className="text-[10px] font-mono font-bold text-rose-700 dark:text-rose-300 uppercase block">O(N^2) Nested Loops</span>
                  <span className="text-base font-black font-mono text-rose-900 dark:text-rose-200">{bigOValues.oNSquared} ops</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <strong>CS Exam Insight: </strong>
                  Notice how at N = {bigON}, binary search requires just {bigOValues.oLogN} comparisons while nested loops take {bigOValues.oNSquared} steps ({Math.round(bigOValues.oNSquared / Math.max(1, bigOValues.oLogN))}x slower).
                </div>
              </div>
            </div>
          )}

          {/* CS GRAPH 2 CONTROLS: TCP CONGESTION SAWTOOTH */}
          {activeDomain === 'cs' && activeGraphIndex === 1 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Slow Start Threshold (ssthresh):
                  </span>
                  <span className="font-mono text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded">
                    {ssthresh} KB
                  </span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="48"
                  step="4"
                  value={ssthresh}
                  onChange={(e) => setSsthresh(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Trigger Network Packet Loss Event at RTT 10:
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                  <button
                    onClick={() => setTcpEvent('normal')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      tcpEvent === 'normal'
                        ? 'bg-blue-50 border-blue-300 dark:bg-blue-950/60 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Smooth Flow
                  </button>
                  <button
                    onClick={() => setTcpEvent('loss_ack')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      tcpEvent === 'loss_ack'
                        ? 'bg-amber-50 border-amber-300 dark:bg-amber-950/60 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    3-Dup ACKs
                  </button>
                  <button
                    onClick={() => setTcpEvent('loss_timeout')}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      tcpEvent === 'loss_timeout'
                        ? 'bg-rose-50 border-rose-300 dark:bg-rose-950/60 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Timeout Drop
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Phase 1 (&lt; {ssthresh} KB):</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">Slow Start (Exponential)</span>
                </div>
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Phase 2 (&gt;= {ssthresh} KB):</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400">Congestion Avoidance (+1 MSS)</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong>PU/FAST Exam Rule: </strong>
                  3-Duplicate ACKs indicate mild packet drop; TCP cuts cwnd in half (AIMD Multiplicative Decrease) and enters Fast Recovery. Timeout indicates total buffer overflow; cwnd crashes to 1 MSS!
                </div>
              </div>
            </div>
          )}

          {/* CS GRAPH 3 CONTROLS: AMDAHL'S LAW */}
          {activeDomain === 'cs' && activeGraphIndex === 2 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Parallelizable Code Fraction (P):
                  </span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold bg-cyan-50 dark:bg-cyan-950/60 px-2 py-0.5 rounded">
                    {amdahlP}% Parallel
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="99"
                  step="1"
                  value={amdahlP}
                  onChange={(e) => setAmdahlP(Number(e.target.value))}
                  className="w-full accent-cyan-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">Active CPU Cores (N):</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold bg-cyan-50 dark:bg-cyan-950/60 px-2 py-0.5 rounded">
                    {amdahlCores} Cores
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="64"
                  step="1"
                  value={amdahlCores}
                  onChange={(e) => setAmdahlCores(Number(e.target.value))}
                  className="w-full accent-cyan-600 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Effective Speedup S(N):</span>
                  <span className="text-base font-mono text-emerald-600 dark:text-emerald-400">{amdahlSpeedup}x Faster</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 font-mono">
                  <span>Theoretical Max Limit:</span>
                  <span>{amdahlMaxLimit}x Speedup</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-900 dark:text-rose-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Amdahl's Bottleneck Law: </strong>
                  If only {amdahlP}% of code is parallel, the remaining {100 - amdahlP}% serial portion strictly limits total speedup to a maximum of {amdahlMaxLimit}x, even with an infinite number of CPU cores!
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
