import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Minimize2
} from 'lucide-react';
import MarkdownViewer from '../StudyMarkdown';
import { getFontSizeClass, getSurfaceClass } from './readerUtils';

const ZenFocusOverlay = ({ isZenMode, setIsZenMode, unit, fontSize, setFontSize, surfaceTheme, setSurfaceTheme, activeTab, scaleX }) => {
  const [isSerif, setIsSerif] = useState(false);

  return (
    <AnimatePresence>
      {isZenMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-50 overflow-y-auto ${getSurfaceClass(surfaceTheme)} transition-colors`}
        >
          {/* Top Zen Reading Progress Bar */}
          <motion.div
            className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-600 via-indigo-500 to-emerald-400 origin-left z-60"
            style={{ scaleX }}
          />

          {/* Top Minimal Zen Header */}
          <div className="sticky top-0 z-40 px-6 py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                Zen Focus
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-sm hidden sm:inline">
                {unit.subject_name} • Unit {unit.unit_number}: {unit.title}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Soft Academic Serif Toggle */}
              <button
                onClick={() => setIsSerif(!isSerif)}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition ${isSerif
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                title="Toggle Soft Serif Font"
              >
                <span className="font-serif">Serif Font</span>
              </button>

              {/* Font Size Selector */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-slate-600 dark:text-slate-300">
                <button
                  onClick={() => setFontSize('compact')}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold transition ${fontSize === 'compact' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xs' : ''}`}
                >
                  15px
                </button>
                <button
                  onClick={() => setFontSize('comfort')}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold transition ${fontSize === 'comfort' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xs' : ''}`}
                >
                  17px
                </button>
                <button
                  onClick={() => setFontSize('large')}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold transition ${fontSize === 'large' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xs' : ''}`}
                >
                  19px
                </button>
              </div>

              {/* Surface Themes */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                <button
                  onClick={() => setSurfaceTheme('white')}
                  className={`w-5 h-5 rounded-md bg-white border ${surfaceTheme === 'white' ? 'ring-2 ring-brand-500' : 'border-slate-300'}`}
                  title="White"
                />
                <button
                  onClick={() => setSurfaceTheme('sepia')}
                  className={`w-5 h-5 rounded-md bg-[#FBF8F1] border ${surfaceTheme === 'sepia' ? 'ring-2 ring-amber-500' : 'border-[#E7E5E4]'}`}
                  title="Warm Sepia"
                />
                <button
                  onClick={() => setSurfaceTheme('slate')}
                  className={`w-5 h-5 rounded-md bg-[#0B0F19] border ${surfaceTheme === 'slate' ? 'ring-2 ring-indigo-400' : 'border-slate-700'}`}
                  title="Slate"
                />
              </div>

              {/* Exit Zen Button */}
              <button
                onClick={() => setIsZenMode(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-bold transition flex items-center gap-1.5 shadow-xs whitespace-nowrap active:scale-95"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit Zen (Esc / F)</span>
              </button>
            </div>
          </div>

          {/* Centered Distraction-Free Reading Canvas */}
          <div className={`max-w-3xl mx-auto py-12 px-6 sm:px-8 space-y-6 ${isSerif ? 'font-serif' : 'font-sans'}`}>
            <div className="text-center pb-6 border-b border-slate-200/60 dark:border-slate-800">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                {unit.subject_code} • {unit.subject_name}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                {unit.title}
              </h1>
            </div>

            <MarkdownViewer
              content={
                activeTab === 'past_papers'
                  ? unit.past_papers_markdown
                  : unit.notes_markdown
              }
              fontSizeClass={getFontSizeClass(fontSize)}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ZenFocusOverlay;
