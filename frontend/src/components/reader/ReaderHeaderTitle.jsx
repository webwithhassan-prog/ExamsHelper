import { Link } from 'react-router-dom';
import {
  ArrowLeft
} from 'lucide-react';

const ReaderHeaderTitle = ({ unit }) => {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition shrink-0 active:scale-95"
      >
        <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Subjects</span>
      </Link>

      <div className="flex items-center gap-2 truncate">
        <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-md shrink-0">
          Unit {unit.unit_number}
        </span>
        <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate max-w-[180px] sm:max-w-xs md:max-w-sm" title={unit.title}>
          {unit.title}
        </span>
      </div>
    </div>
  );
};

export default ReaderHeaderTitle;
