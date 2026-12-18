import {
  Star, CheckCircle2
} from 'lucide-react';

const BookmarkProgressButtons = ({ isBookmarked, handleToggleBookmark, isCompleted, handleToggleProgress }) => {
  return (
    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
      <button
        onClick={handleToggleBookmark}
        className={`p-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
          isBookmarked
            ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 text-amber-600'
            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
        }`}
      >
        <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
        <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
      </button>

      <button
        onClick={handleToggleProgress}
        className={`p-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
          isCompleted
            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 text-emerald-600'
            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
        }`}
      >
        <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? 'text-emerald-500 fill-emerald-500/20' : ''}`} />
        <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
      </button>
    </div>
  );
};

export default BookmarkProgressButtons;
