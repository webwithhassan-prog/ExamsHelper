import {
  Sparkles, Columns
} from 'lucide-react';

const ReaderModeToggles = ({ radarMode, setRadarMode, splitMode, setSplitMode }) => {
  return (
    <>
                {/* 1. HY Radar Toggle */}
                <button
                  onClick={() => setRadarMode((r) => !r)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs whitespace-nowrap active:scale-95 ${
                    radarMode
                      ? 'bg-amber-500 text-white ring-1 ring-amber-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title="Highlight high-yield exam keywords"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${radarMode ? 'text-white' : 'text-amber-500'}`} />
                  <span className="hidden sm:inline">HY Radar</span>
                </button>

                {/* 2. Split Notebook Toggle */}
                <button
                  onClick={() => setSplitMode((s) => !s)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs whitespace-nowrap active:scale-95 ${
                    splitMode
                      ? 'bg-brand-600 text-white ring-1 ring-brand-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title="Side-by-side blank scratchpad and drawing notebook"
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Split Notebook</span>
                </button>
    </>
  );
};

export default ReaderModeToggles;
