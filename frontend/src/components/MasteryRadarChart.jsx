import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Zap, TrendingUp, ShieldCheck } from 'lucide-react';

export default function MasteryRadarChart({ track = 'BSN' }) {
  const isBsn = track === 'BSN';

  const metrics = isBsn
    ? [
        { label: 'Anatomy', val: 0.88, display: '88%' },
        { label: 'Nursing (FON)', val: 0.92, display: '92%' },
        { label: 'Microbiology', val: 0.76, display: '76%' },
        { label: 'Physiology', val: 0.84, display: '84%' },
      ]
    : [
        { label: 'DLD & Logic', val: 0.94, display: '94%' },
        { label: 'Data Structures', val: 0.82, display: '82%' },
        { label: 'OOP in C++', val: 0.89, display: '89%' },
        { label: 'Discrete Math', val: 0.79, display: '79%' },
      ];

  const cx = 110;
  const cy = 110;
  const r = 72;

  // Calculate coordinates for 4 metrics (Top, Right, Bottom, Left)
  const p0 = `${cx},${cy - r * metrics[0].val}`;
  const p1 = `${cx + r * metrics[1].val},${cy}`;
  const p2 = `${cx},${cy + r * metrics[2].val}`;
  const p3 = `${cx - r * metrics[3].val},${cy}`;
  const polygonPoints = `${p0} ${p1} ${p2} ${p3}`;

  // 7-Day XP Velocity data points
  const xpVelocity = [140, 220, 310, 260, 420, 510, 680];
  const maxVelocity = Math.max(...xpVelocity);
  const sparkPoints = xpVelocity
    .map((val, idx) => {
      const x = (idx / (xpVelocity.length - 1)) * 140;
      const y = 42 - (val / maxVelocity) * 36;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* 1. Spider / Radar Chart */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white font-heading">
            <Activity className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>Curriculum Exam Readiness Radar</span>
          </div>
          <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-300/40">
            86% Avg. Readiness
          </span>
        </div>

        {/* SVG Spider Chart */}
        <div className="relative flex items-center justify-center py-2">
          <svg width="220" height="220" className="overflow-visible select-none">
            {/* Concentric Grid Rings */}
            {[0.25, 0.5, 0.75, 1.0].map((level) => {
              const curR = r * level;
              return (
                <polygon
                  key={level}
                  points={`${cx},${cy - curR} ${cx + curR},${cy} ${cx},${cy + curR} ${cx - curR},${cy}`}
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={level === 1 ? 'none' : '2 2'}
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                />
              );
            })}

            {/* Crosshair Axes */}
            <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
            <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />

            {/* Animated Dynamic Data Area */}
            <motion.polygon
              points={polygonPoints}
              initial={{ opacity: 0, scale: 0.2 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="fill-indigo-500/25 dark:fill-indigo-500/30 stroke-indigo-600 dark:stroke-indigo-400"
              strokeWidth="2.5"
            />

            {/* Data Points */}
            {[
              { x: cx, y: cy - r * metrics[0].val },
              { x: cx + r * metrics[1].val, y: cy },
              { x: cx, y: cy + r * metrics[2].val },
              { x: cx - r * metrics[3].val, y: cy },
            ].map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                className="fill-white dark:fill-slate-900 stroke-indigo-600 dark:stroke-indigo-400 stroke-2"
              />
            ))}

            {/* Metric Labels */}
            <text x={cx} y={cy - r - 8} textAnchor="middle" className="text-[10px] font-bold fill-slate-700 dark:fill-slate-300">
              {metrics[0].label} ({metrics[0].display})
            </text>
            <text x={cx + r + 6} y={cy + 3} textAnchor="start" className="text-[10px] font-bold fill-slate-700 dark:fill-slate-300">
              {metrics[1].label} ({metrics[1].display})
            </text>
            <text x={cx} y={cy + r + 16} textAnchor="middle" className="text-[10px] font-bold fill-slate-700 dark:fill-slate-300">
              {metrics[2].label} ({metrics[2].display})
            </text>
            <text x={cx - r - 6} y={cy + 3} textAnchor="end" className="text-[10px] font-bold fill-slate-700 dark:fill-slate-300">
              {metrics[3].label} ({metrics[3].display})
            </text>
          </svg>
        </div>

        <div className="text-[11px] text-slate-500 text-center font-mono pt-1">
          Based on past paper mock tests and viva recall rates.
        </div>
      </div>

      {/* 2. 7-Day XP Velocity Sparkline Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white font-heading">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>7-Day XP Study Velocity</span>
            </div>
            <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-300/40 flex items-center gap-1">
              <Zap className="w-3 h-3 fill-amber-500" />
              <span>+360 XP/Day Avg</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            Consistent daily revision momentum qualifies you for the UHS &amp; FAST Dean\'s List ranking.
          </p>
        </div>

        {/* Sparkline Visual */}
        <div className="py-3 px-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-end justify-between gap-4">
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Today\'s Peak Rate</span>
            <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
              +680 XP
            </div>
            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              <span>Streak Safe for 48 Hours</span>
            </span>
          </div>

          <svg width="140" height="46" className="overflow-visible select-none">
            <defs>
              <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Sparkline Area */}
            <polygon
              points={`0,46 ${sparkPoints} 140,46`}
              fill="url(#velocityGrad)"
            />

            {/* Sparkline Polyline */}
            <motion.polyline
              points={sparkPoints}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />

            {/* Today's Peak Dot */}
            <circle cx="140" cy={42 - (680 / maxVelocity) * 36} r="4" fill="#10B981" className="animate-pulse" />
          </svg>
        </div>

        {/* Days of Week Label Strip */}
        <div className="grid grid-cols-7 text-center font-mono text-[10px] text-slate-400 pt-1">
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">Sun</span>
        </div>
      </div>
    </div>
  );
}

