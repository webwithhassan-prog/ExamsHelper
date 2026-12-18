import {
  FileText, CheckSquare, FlaskConical, PlayCircle
} from 'lucide-react';

const MobileTabSwitcher = ({ activeTab, setActiveTab }) => {
  return (
    <div className="lg:hidden flex items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-x-auto scrollbar-none">
      <button
        onClick={() => setActiveTab('notes')}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
          activeTab === 'notes'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
        }`}
      >
        <FileText className="w-3.5 h-3.5" />
        <span>1. Notes</span>
      </button>
      <button
        onClick={() => setActiveTab('past_papers')}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
          activeTab === 'past_papers'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
        }`}
      >
        <CheckSquare className="w-3.5 h-3.5" />
        <span>2. Past Papers</span>
      </button>
      <button
        onClick={() => setActiveTab('flashcards_lab')}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
          activeTab === 'flashcards_lab'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
        }`}
      >
        <FlaskConical className="w-3.5 h-3.5" />
        <span>3. Lab &amp; Quiz</span>
      </button>
      <button
        onClick={() => setActiveTab('videos_guide')}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
          activeTab === 'videos_guide'
            ? 'bg-rose-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
        }`}
      >
        <PlayCircle className="w-3.5 h-3.5" />
        <span>4. Videos</span>
      </button>
    </div>
  );
};

export default MobileTabSwitcher;
