import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2
} from 'lucide-react';

const HighlightToast = ({ highlightToast }) => {
  return (
    <AnimatePresence>
      {highlightToast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white border border-slate-800 text-xs font-bold shadow-xl flex items-center gap-2 backdrop-blur-md"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{highlightToast}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HighlightToast;
