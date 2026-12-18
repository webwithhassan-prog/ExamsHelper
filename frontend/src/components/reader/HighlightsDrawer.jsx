import { AnimatePresence } from 'framer-motion';
import {
  Highlighter, X
} from 'lucide-react';

const HighlightsDrawer = ({ showHighlightsDrawer, highlights, setShowHighlightsDrawer, removeHighlight }) => {
  return (
    <AnimatePresence>
      {showHighlightsDrawer && (
        <div className="fixed inset-y-0 right-0 z-50 w-80 sm:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Highlighter className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Saved Unit Highlights ({highlights.length})
                </h3>
              </div>
              <button
                onClick={() => setShowHighlightsDrawer(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
              {highlights.map((h) => (
                <div
                  key={h.id}
                  className={`p-3 rounded-xl border text-xs leading-relaxed ${h.color === 'Teal'
                    ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-900/60 text-teal-950 dark:text-teal-200'
                    : h.color === 'Rose'
                      ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-950 dark:text-rose-200'
                      : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-200'
                    }`}
                >
                  <p className="italic">"{h.text}"</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] opacity-75">
                    <span>{h.color} • {h.created_at}</span>
                    <button
                      onClick={() => removeHighlight(h.id)}
                      className="text-rose-600 hover:underline font-bold"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default HighlightsDrawer;
