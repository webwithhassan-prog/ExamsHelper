import {
  ListTree
} from 'lucide-react';

const TableOfContentsAside = ({ tableOfContents }) => {
  return (
    <aside className="hidden xl:block sticky top-36 p-5 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200/90 dark:border-surface-darkborder shadow-xs space-y-3">
      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
        <ListTree className="w-4 h-4 text-brand-500 shrink-0" />
        <span>On This Page</span>
      </div>
      <nav className="space-y-1 text-xs max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
        {tableOfContents.map((h, idx) => (
          <button
            key={idx}
            onClick={() => {
              const el = document.getElementById(h.id);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className={`w-full text-left py-1.5 px-2 rounded-lg transition line-clamp-1 ${h.level === 3
              ? 'pl-4 text-slate-500 hover:text-slate-900 dark:hover:text-white'
              : 'font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-brand-600 dark:hover:text-brand-400'
              }`}
          >
            {h.title}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default TableOfContentsAside;
