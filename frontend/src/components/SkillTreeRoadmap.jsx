import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Zap, 
  Lock, 
  BookOpen, 
  Sparkles, 
  Award, 
  ChevronRight, 
  PlayCircle 
} from 'lucide-react';

export default function SkillTreeRoadmap({ subjects = [], activeTrack = 'BSN' }) {
  const safeSubjects = Array.isArray(subjects) ? subjects : [];
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    safeSubjects[0]?.id || null
  );

  // If selected subject is not in list (e.g. track switch), default to first
  const currentSubject = safeSubjects.find((s) => s.id === selectedSubjectId) || safeSubjects[0];
  const units = Array.isArray(currentSubject?.units) && currentSubject.units.length > 0
    ? currentSubject.units
    : [
        { id: 1, unit_number: 1, title: 'Cellular Foundations & Membrane Physiology' },
        { id: 2, unit_number: 2, title: 'Tissue Architecture & Epithelial Layers' },
        { id: 3, unit_number: 3, title: 'Central & Peripheral Nervous Pathways' },
        { id: 4, unit_number: 4, title: 'Musculoskeletal Dynamics & Biomechanics' },
        { id: 5, unit_number: 5, title: 'Cardiovascular Hemodynamics & ECG Waves' },
        { id: 6, unit_number: 6, title: 'Renal Glomerular Filtration & Acid-Base' },
      ];

  // SVG dimensions & node layout
  // Center is width 400. Horizontal oscillation: center (200), left (120), center (200), right (280)
  const nodeSpacingY = 110;
  const startY = 60;
  const svgWidth = 400;
  const totalHeight = startY + units.length * nodeSpacingY + 60;

  // Calculate coordinates for each node
  const nodes = units.map((u, idx) => {
    let x = 200;
    const mod = idx % 4;
    if (mod === 1) x = 110; // Left curve
    else if (mod === 3) x = 290; // Right curve

    const y = startY + idx * nodeSpacingY;

    // Simulate progress: 1st two units completed, 3rd in-progress, rest locked
    let status = 'locked';
    if (idx < 2) status = 'completed';
    else if (idx === 2) status = 'active';

    return {
      ...u,
      x,
      y,
      status,
      index: idx,
    };
  });

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 shadow-sm">
      {/* Subject Selector Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4 shrink-0" />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
              Syllabus Skill-Tree Roadmap
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Progress through textbook units step-by-step. Master past paper questions to advance to the next node.
          </p>
        </div>

        {/* Subject switcher pills */}
        {safeSubjects.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {safeSubjects.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubjectId(sub.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  (currentSubject?.id === sub.id)
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {sub.code || sub.name.slice(0, 15)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Subject Header */}
      {currentSubject && (
        <div className="mt-4 mb-2 flex items-center justify-between text-xs px-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 dark:text-white font-heading">
              {currentSubject.name}
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              ({currentSubject.code})
            </span>
          </div>
          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-200/50 dark:border-indigo-800">
            {units.length} Target Units
          </span>
        </div>
      )}

      {/* SVG Roadmap Container */}
      <div className="relative mx-auto flex justify-center py-6 overflow-x-auto">
        <div className="relative" style={{ width: svgWidth, height: totalHeight }}>
          <svg
            width={svgWidth}
            height={totalHeight}
            className="absolute inset-0 pointer-events-none select-none"
          >
            {/* Draw Animated Bezier Curves between sequential nodes */}
            {nodes.map((node, i) => {
              if (i === nodes.length - 1) return null;
              const nextNode = nodes[i + 1];
              const isPastCompleted = node.status === 'completed';

              const x1 = node.x;
              const y1 = node.y;
              const x2 = nextNode.x;
              const y2 = nextNode.y;
              const midY = (y1 + y2) / 2;
              const pathD = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;

              return (
                <g key={`path-${i}`}>
                  {/* Background shadow path */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  {/* Foreground active path */}
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke={isPastCompleted ? '#10B981' : '#6366F1'}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={isPastCompleted ? 'none' : '6 6'}
                    className={isPastCompleted ? 'opacity-90' : 'opacity-40'}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, delay: i * 0.1 }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Render Interactive Node Buttons on top of the SVG */}
          {nodes.map((node) => {
            const isCompleted = node.status === 'completed';
            const isActive = node.status === 'active';
            const isLocked = node.status === 'locked';

            const subId = currentSubject?.id || 1;
            const targetUrl = `/study/${subId}/unit/${node.id}`;

            return (
              <div
                key={node.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group"
                style={{ left: node.x, top: node.y }}
              >
                {/* Active Floating Pill */}
                {isActive && (
                  <motion.div
                    initial={{ y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="absolute -top-7.5 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-extrabold text-[10px] uppercase tracking-wider shadow-lg shadow-indigo-500/30 whitespace-nowrap flex items-center gap-1 z-20"
                  >
                    <Zap className="w-3 h-3 fill-current" />
                    <span>Continue Here</span>
                  </motion.div>
                )}

                {/* Node Button */}
                <Link
                  to={targetUrl}
                  className="relative z-10 block focus:outline-hidden"
                >
                  {/* Active radar ping */}
                  {isActive && (
                    <span className="absolute -inset-2 rounded-full bg-indigo-500 animate-ping opacity-30 pointer-events-none" />
                  )}

                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.94 }}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-md ${
                      isCompleted
                        ? 'bg-emerald-500 text-white ring-4 ring-emerald-200 dark:ring-emerald-950/80 shadow-emerald-500/20'
                        : isActive
                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-200 dark:ring-indigo-900 shadow-indigo-600/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-7 h-7" />
                    ) : isActive ? (
                      <Zap className="w-7 h-7 fill-current" />
                    ) : (
                      <Lock className="w-5 h-5 text-slate-400" />
                    )}
                  </motion.div>
                </Link>

                {/* Node Caption / Tooltip Label */}
                <div className="mt-2.5 text-center max-w-[130px] pointer-events-none">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider block text-slate-400">
                    Unit {node.unit_number}
                  </span>
                  <span className={`text-xs font-bold leading-tight block truncate ${
                    isActive ? 'text-indigo-600 dark:text-indigo-400 font-heading' : isCompleted ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'
                  }`}>
                    {node.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Milestone */}
      <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white font-heading">
              Final Milestone: UHS / FAST Exam Mock
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Complete all units in this subject to unlock the External Examiner Boss Battle.
            </p>
          </div>
        </div>
        <Link
          to="/boss-battle"
          className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-indigo-600 dark:hover:bg-indigo-400 dark:hover:text-white transition whitespace-nowrap"
        >
          Boss Arena →
        </Link>
      </div>
    </div>
  );
}

