import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Columns,
  Calculator,
  BookMarked,
  Flame,
  FileSpreadsheet,
  Layers,
  Printer,
  ChevronDown,
  ChevronUp,
  Zap,
  Sparkles,
  Command,
  Eye,
  Brain
} from 'lucide-react';

export default function FingertipSuperDock({
  onToggleVisualMode,
  isVisualMode = false,
  onToggleSplitMode,
  isSplitMode = false,
  onOpenSolvers,
  onOpenCompendium,
  onOpenGuessPaper,
  onOpenSlideConverter,
  onOpenWorkbench,
  onOpenSurvivalSheet,
  onOpenCognitiveTools,
  unitTitle = ''
}) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [hoveredAction, setHoveredAction] = useState(null);

  // Keyboard shortcut listeners (Alt+1 to Alt+8 and Alt+D)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Must be Alt key + number or D
      if (!e.altKey) return;

      if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setIsCollapsed((prev) => !prev);
        return;
      }

      switch (e.key) {
        case '1':
          e.preventDefault();
          onToggleVisualMode?.();
          break;
        case '2':
          e.preventDefault();
          onToggleSplitMode?.();
          break;
        case '3':
          e.preventDefault();
          onOpenSolvers?.();
          break;
        case '4':
          e.preventDefault();
          onOpenCompendium?.();
          break;
        case '5':
          e.preventDefault();
          onOpenGuessPaper?.();
          break;
        case '6':
          e.preventDefault();
          onOpenSlideConverter?.();
          break;
        case '7':
          e.preventDefault();
          onOpenWorkbench?.();
          break;
        case '8':
          e.preventDefault();
          onOpenSurvivalSheet?.();
          break;
        case '9':
          e.preventDefault();
          onOpenCognitiveTools?.();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    onToggleVisualMode,
    onToggleSplitMode,
    onOpenSolvers,
    onOpenCompendium,
    onOpenGuessPaper,
    onOpenSlideConverter,
    onOpenWorkbench,
    onOpenSurvivalSheet,
    onOpenCognitiveTools
  ]);

  const dockItems = [
    {
      id: 'visual_mode',
      keyNum: '1',
      title: 'Visual Mode & Mind Map',
      icon: LineChart,
      active: isVisualMode,
      activeColor: 'bg-blue-600 text-white',
      badgeColor: 'text-blue-500',
      action: onToggleVisualMode
    },
    {
      id: 'split_notebook',
      keyNum: '2',
      title: 'Split Rough Scratchpad',
      icon: Columns,
      active: isSplitMode,
      activeColor: 'bg-indigo-600 text-white',
      badgeColor: 'text-indigo-500',
      action: onToggleSplitMode
    },
    {
      id: 'solvers',
      keyNum: '3',
      title: 'CS & Clinical Calculators',
      icon: Calculator,
      active: false,
      activeColor: 'bg-emerald-600 text-white',
      badgeColor: 'text-emerald-500',
      action: onOpenSolvers
    },
    {
      id: 'compendium',
      keyNum: '4',
      title: 'A-Z Glossary & Formula Bible',
      icon: BookMarked,
      active: false,
      activeColor: 'bg-purple-600 text-white',
      badgeColor: 'text-purple-500',
      action: onOpenCompendium
    },
    {
      id: 'guess_paper',
      keyNum: '5',
      title: '5-Yr Guess Paper & Heatmap',
      icon: Flame,
      active: false,
      activeColor: 'bg-amber-600 text-white',
      badgeColor: 'text-amber-500',
      action: onOpenGuessPaper
    },
    {
      id: 'slides',
      keyNum: '6',
      title: 'Paste Teacher Slides -> Notes',
      icon: FileSpreadsheet,
      active: false,
      activeColor: 'bg-pink-600 text-white',
      badgeColor: 'text-pink-500',
      action: onOpenSlideConverter
    },
    {
      id: 'workbench',
      keyNum: '7',
      title: 'NANDA Care Plan / DBMS Workbench',
      icon: Layers,
      active: false,
      activeColor: 'bg-teal-600 text-white',
      badgeColor: 'text-teal-500',
      action: onOpenWorkbench
    },
    {
      id: 'survival_sheet',
      keyNum: '8',
      title: 'Exam Morning 1-Page Sheet',
      icon: Printer,
      active: false,
      activeColor: 'bg-rose-600 text-white',
      badgeColor: 'text-rose-500',
      action: onOpenSurvivalSheet
    },
    {
      id: 'cognitive_palace',
      keyNum: '9',
      title: '5-Whys Ladder & Memory Palace',
      icon: Brain,
      active: false,
      activeColor: 'bg-amber-600 text-white',
      badgeColor: 'text-amber-500',
      action: onOpenCognitiveTools
    }
  ];

  if (isCollapsed) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 select-none animate-fade-in">
        <button
          onClick={() => setIsCollapsed(false)}
          className="px-3.5 py-1.5 rounded-full bg-slate-900/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-700 text-white shadow-2xl flex items-center gap-2 hover:bg-slate-800 transition active:scale-95 text-xs font-bold"
          title="Expand Super-Dock (Alt+D)"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-mono">Super-Dock</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-700 text-slate-300 font-mono">
            Alt+D
          </span>
          <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>
    );
  }

  return (
    <aside
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 select-none animate-fade-in max-w-[95vw]"
      aria-label="Floating Study Super-Dock"
    >
      <div className="flex flex-col items-center">
        {/* Hover Tooltip Preview Tag */}
        {hoveredAction && (
          <div className="mb-2 px-3 py-1 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg border border-slate-700 animate-fade-in flex items-center gap-1.5">
            <span>{hoveredAction.title}</span>
            <span className="px-1.5 py-0.2 rounded bg-slate-800 font-mono text-[10px] text-amber-300">
              Alt+{hoveredAction.keyNum}
            </span>
          </div>
        )}

        {/* Main Dock Bar */}
        <div className="flex items-center gap-1 sm:gap-1.5 p-1.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 shadow-2xl">
          {dockItems.map((item) => {
            const Icon = item.icon;
            const isItemActive = item.active;

            return (
              <button
                key={item.id}
                onClick={item.action}
                onMouseEnter={() => setHoveredAction(item)}
                onMouseLeave={() => setHoveredAction(null)}
                className={`relative p-2 sm:p-2.5 rounded-xl transition-all duration-200 flex flex-col items-center group active:scale-90 ${
                  isItemActive
                    ? item.activeColor + ' shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
                aria-label={`${item.title} (Alt+${item.keyNum})`}
              >
                <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />

                {/* Keyboard Shortcut Badge (shown on hover on desktop) */}
                <span className="absolute -top-1 -right-1 text-[8px] font-mono font-bold px-1 rounded bg-slate-800 text-white opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline">
                  {item.keyNum}
                </span>

                {/* Indicator dot if active */}
                {isItemActive && (
                  <span className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-white dark:bg-white" />
                )}
              </button>
            );
          })}

          <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-700 mx-0.5" />

          {/* Minimize Chevron */}
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Minimize Dock (Alt+D)"
            aria-label="Minimize Dock"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
