import {
  FileText, CheckSquare, FlaskConical, PlayCircle
} from 'lucide-react';

const DesktopTabSwitcher = ({ activeTab, setActiveTab }) => {
  return (
    <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl shrink-0">
      <button
        onClick={() => setActiveTab('notes')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'notes'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <FileText className="w-3.5 h-3.5 shrink-0" />
        <span>1. Study Notes</span>
      </button>

      <button
        onClick={() => setActiveTab('past_papers')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'past_papers'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <CheckSquare className="w-3.5 h-3.5 shrink-0" />
        <span>2. Past Papers &amp; Viva</span>
      </button>

      <button
        onClick={() => setActiveTab('flashcards_lab')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'flashcards_lab'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <FlaskConical className="w-3.5 h-3.5 shrink-0" />
        <span>3. Interactive Lab &amp; Quiz</span>
      </button>

      <button
        onClick={() => setActiveTab('videos_guide')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'videos_guide'
            ? 'bg-rose-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <PlayCircle className="w-3.5 h-3.5 shrink-0" />
        <span>4. Videos &amp; Guide</span>
      </button>
    </div>
  );
};

export default DesktopTabSwitcher;
