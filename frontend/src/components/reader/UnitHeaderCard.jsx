import {
  Flame, Clock
} from 'lucide-react';

const UnitHeaderCard = ({ unit, liveReadTime }) => {
  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-xs space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400 font-mono uppercase tracking-wider">
          {unit.subject_code} • {unit.subject_name}
        </span>
        <span className="text-xs font-mono text-slate-400">
          Unit {unit.unit_number}
        </span>
        {unit.is_high_yield && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-500" />
            <span>{unit.exam_frequency_tag}</span>
          </span>
        )}
        <span className="text-xs text-slate-400 flex items-center gap-1.5 ml-auto font-medium">
          <Clock className="w-3.5 h-3.5 text-brand-500" />
          <span>{liveReadTime}</span>
        </span>
      </div>

      <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight font-heading">
        {unit.title}
      </h1>
    </div>
  );
};

export default UnitHeaderCard;
