const ReadingDisplaySettings = ({ fontSize, decreaseFontSize, increaseFontSize, surfaceTheme, setSurfaceTheme }) => {
  return (
    <div className="space-y-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
        Reading Display
      </span>
      <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 rounded-xl p-1 border border-slate-200/70 dark:border-slate-700/70">
        <button
          onClick={decreaseFontSize}
          disabled={fontSize === 'compact'}
          className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 transition"
        >
          A-
        </button>
        <span className="px-2 text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
          {fontSize === 'compact' ? '15px Compact' : fontSize === 'comfort' ? '17px Comfort' : '19px Large'}
        </span>
        <button
          onClick={increaseFontSize}
          disabled={fontSize === 'large'}
          className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 transition"
        >
          A+
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5 pt-1">
        <button
          onClick={() => setSurfaceTheme('white')}
          className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold text-center transition ${
            surfaceTheme === 'white'
              ? 'bg-white border-brand-500 text-brand-600 ring-2 ring-brand-500/20'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          White
        </button>
        <button
          onClick={() => setSurfaceTheme('sepia')}
          className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold text-center transition ${
            surfaceTheme === 'sepia'
              ? 'bg-[#FBF8F1] border-amber-500 text-amber-800 ring-2 ring-amber-500/20'
              : 'bg-[#FBF8F1] border-[#E7E5E4] text-[#292524]'
          }`}
        >
          Sepia
        </button>
        <button
          onClick={() => setSurfaceTheme('slate')}
          className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold text-center transition ${
            surfaceTheme === 'slate'
              ? 'bg-[#0B0F19] border-indigo-400 text-indigo-300 ring-2 ring-indigo-400/20'
              : 'bg-[#0B0F19] border-slate-700 text-slate-300'
          }`}
        >
          Slate
        </button>
      </div>
    </div>
  );
};

export default ReadingDisplaySettings;
