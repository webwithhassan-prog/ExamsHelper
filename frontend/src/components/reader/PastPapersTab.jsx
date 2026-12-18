import { Link } from 'react-router-dom';
import {
  Sparkles, CheckSquare
} from 'lucide-react';
import MarkdownViewer from '../StudyMarkdown';
import ExternalVivaAccordion from '../ExternalVivaAccordion';

const PastPapersTab = ({ unit, fontSizeClass }) => {
  return (
    <div className="space-y-8">
      {/* Top Quick-Jump Navigation Pills for Past Papers */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
        <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] shrink-0 font-mono">Quick Jump:</span>
        <button
          onClick={() => window.scrollTo({ top: 350, behavior: 'smooth' })}
          className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
        >
          Solved 5-Year SEQs (8 Problems)
        </button>
        <button
          onClick={() => {
            const el = document.querySelector('[id*="ospe"]') || document.querySelector('[id*="lab"]');
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
        >
          OSPE &amp; Lab Practical Viva
        </button>
        <button
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent('prepvault-open-ai-tutor', {
                detail: {
                  query: `Assalam-o-Alaikum! Please act as an official university external examiner and grade my written answer for Unit ${unit?.unit_number}: ${unit?.title} out of 5 marks based on standard UHS/FAST rubrics.`
                }
              })
            );
          }}
          className="px-3 py-1 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold transition shrink-0 flex items-center gap-1.5 hover:bg-brand-100 active:scale-95"
        >
          <Sparkles className="w-3 h-3 text-brand-500" />
          <span>Grade My Answer with AI</span>
        </button>
      </div>

      {/* Top 10 External Examiner Viva Q&A Accordion */}
      {unit.external_viva_qna && unit.external_viva_qna.length > 0 && (
        <ExternalVivaAccordion vivaList={unit.external_viva_qna} />
      )}

      <MarkdownViewer
        content={unit.past_papers_markdown}
        fontSizeClass={fontSizeClass}
      />

      {/* Bottom Practice MCQs Button */}
      <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <Link
          to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
          className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl shadow-xs transition flex items-center gap-2 text-xs active:scale-95"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Practice Unit MCQs →</span>
        </Link>
      </div>
    </div>
  );
};

export default PastPapersTab;
