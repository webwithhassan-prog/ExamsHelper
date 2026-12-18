import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Highlighter, Plus
} from 'lucide-react';

const SelectionToolbar = ({ toolbarPos, selectedText, addHighlight, handleExplainSelected, handleCreateFlashcard }) => {
  return (
    <AnimatePresence>
      {toolbarPos && selectedText && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          style={{
            position: 'absolute',
            top: `${toolbarPos.top}px`,
            left: `${toolbarPos.left}px`,
            transform: 'translateX(-50%)',
          }}
          className="z-50 flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/95 dark:bg-slate-800/95 text-white shadow-2xl border border-slate-700/80 backdrop-blur-md text-xs select-none pointer-events-auto"
        >
          {/* Color Swatches for Highlighting */}
          <div className="flex items-center gap-1 px-1.5 py-0.5 border-r border-slate-700">
            <span className="text-[10px] font-bold text-slate-400 mr-1 flex items-center gap-1">
              <Highlighter className="w-3 h-3 text-amber-400" />
            </span>
            <button
              onClick={() => addHighlight('Amber')}
              className="w-4 h-4 rounded-full bg-amber-400 hover:scale-125 transition-transform"
              title="Highlight in Amber"
            />
            <button
              onClick={() => addHighlight('Teal')}
              className="w-4 h-4 rounded-full bg-teal-400 hover:scale-125 transition-transform"
              title="Highlight in Teal"
            />
            <button
              onClick={() => addHighlight('Rose')}
              className="w-4 h-4 rounded-full bg-rose-400 hover:scale-125 transition-transform"
              title="Highlight in Rose"
            />
          </div>

          {/* Explain in Roman Urdu */}
          <button
            onClick={handleExplainSelected}
            className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition flex items-center gap-1.5 whitespace-nowrap active:scale-95"
          >
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Explain in Roman Urdu</span>
          </button>

          {/* Create Viva Flashcard */}
          <button
            onClick={handleCreateFlashcard}
            className="px-2.5 py-1 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold transition flex items-center gap-1.5 whitespace-nowrap active:scale-95"
          >
            <Plus className="w-3 h-3" />
            <span>Create Viva (+15 XP)</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SelectionToolbar;
