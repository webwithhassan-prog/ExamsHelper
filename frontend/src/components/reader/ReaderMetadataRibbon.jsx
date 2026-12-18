import {
  BookOpen, ChevronDown, ChevronUp, Scale
} from 'lucide-react';

const ReaderMetadataRibbon = ({ unit, isRibbonOpen, setIsRibbonOpen }) => {
  return (
    <div className="rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 text-xs overflow-hidden transition-all">
      <div className="py-2 px-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-3.5 h-3.5 text-brand-500 shrink-0" />
          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
            {unit.reference_textbook ? `Standard Reference: ${unit.reference_textbook}` : 'Curriculum and study references'}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono text-brand-600 dark:text-brand-400 font-bold bg-brand-500/10 px-2 py-0.5 rounded-md hidden sm:inline">
            Study references
          </span>
          <button
            type="button"
            onClick={() => setIsRibbonOpen(!isRibbonOpen)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded transition flex items-center gap-1 font-medium text-[11px]"
            title={isRibbonOpen ? "Collapse metadata ribbon" : "Expand metadata ribbon"}
          >
            <span className="hidden xs:inline">{isRibbonOpen ? 'Collapse' : 'Details'}</span>
            {isRibbonOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
      {isRibbonOpen && (
        <div className="px-3.5 pb-2.5 pt-0.5 flex flex-wrap items-center gap-2 border-t border-slate-200/60 dark:border-slate-800/60 text-slate-600 dark:text-slate-400">
          {unit.reference_textbook && (
            <span className="truncate max-w-md"><strong>Textbook:</strong> {unit.reference_textbook}</span>
          )}
          {unit.paper_blueprint_json && (
            <>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
              <span className="inline-flex items-center gap-1 font-medium truncate">
                <Scale className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>
                  {(() => {
                    try {
                      const bp = JSON.parse(unit.paper_blueprint_json);
                      return `${bp.exam_authority} • ${bp.total_marks} Marks (${bp.passing_percentage}% Pass)`;
                    } catch {
                      return 'Standard Exam Blueprint';
                    }
                  })()}
                </span>
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ReaderMetadataRibbon;
