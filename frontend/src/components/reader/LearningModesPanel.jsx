import {
  Maximize2, Zap, EyeOff, LineChart
} from 'lucide-react';

const LearningModesPanel = ({ recallBlur, setRecallBlur, isVisualMode, setIsVisualMode, isCrashMode, setIsCrashMode, setIsZenMode, setShowExtraTools }) => {
  return (
    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
        Learning Modes
      </span>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          onClick={() => setRecallBlur((b) => !b)}
          className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
            recallBlur
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          <EyeOff className="w-3.5 h-3.5" />
          <span>Recall Blur</span>
        </button>

        <button
          onClick={() => {
            const next = !isVisualMode;
            setIsVisualMode(next);
            if (next) {
              document.getElementById('encyclopedic-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
          className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
            isVisualMode
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          <LineChart className="w-3.5 h-3.5" />
          <span>Visual Mode</span>
        </button>

        <button
          onClick={() => setIsCrashMode(!isCrashMode)}
          className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
            isCrashMode
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Crash Mode</span>
        </button>

        <button
          onClick={() => {
            setIsZenMode(true);
            setShowExtraTools(false);
          }}
          className="p-2 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition flex items-center gap-1.5 hover:bg-slate-100"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Zen Focus</span>
        </button>
      </div>
    </div>
  );
};

export default LearningModesPanel;
