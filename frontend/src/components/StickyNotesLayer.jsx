import React, { useState, useEffect } from 'react';
import { StickyNote, X, Plus } from 'lucide-react';

const COLOR_OPTIONS = [
  { key: 'yellow', label: 'Yellow', card: 'bg-amber-50/90 border-amber-300 text-amber-950 dark:bg-amber-950/40 dark:border-amber-700/60 dark:text-amber-200' },
  { key: 'pink',   label: 'Pink',   card: 'bg-rose-50/90 border-rose-300 text-rose-950 dark:bg-rose-950/40 dark:border-rose-700/60 dark:text-rose-200' },
  { key: 'mint',   label: 'Mint',   card: 'bg-emerald-50/90 border-emerald-300 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-700/60 dark:text-emerald-200' },
  { key: 'sky',    label: 'Sky',    card: 'bg-sky-50/90 border-sky-300 text-sky-950 dark:bg-sky-950/40 dark:border-sky-700/60 dark:text-sky-200' },
];
const DOT_COLOR = { yellow: 'bg-amber-400', pink: 'bg-rose-400', mint: 'bg-emerald-400', sky: 'bg-sky-400' };

export default function StickyNotesLayer({ unitId, isOpen, onClose }) {
  const storageKey = `prepvault_sticky_notes_${unitId}`;
  const [notes, setNotes] = useState([]);
  const [draftText, setDraftText] = useState('');
  const [draftColor, setDraftColor] = useState('yellow');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setNotes(saved);
    } catch {}
  }, [storageKey]);

  const save = (updated) => {
    setNotes(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const addNote = () => {
    if (!draftText.trim()) return;
    save([
      {
        id: Date.now(),
        color: draftColor,
        text: draftText.trim(),
        createdAt: new Date().toLocaleDateString(),
      },
      ...notes,
    ]);
    setDraftText('');
  };

  const removeNote = (id) => save(notes.filter((n) => n.id !== id));

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Slide-over Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-80 sm:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
          <div className="flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              My Sticky Notes ({notes.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Add Note Area */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3 bg-slate-50/30 dark:bg-slate-900/40">
          <div className="flex items-center gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c.key}
                onClick={() => setDraftColor(c.key)}
                title={c.label}
                className={`w-6 h-6 rounded-full border-2 transition ${DOT_COLOR[c.key]} ${
                  draftColor === c.key
                    ? 'border-slate-800 dark:border-white scale-110 shadow-xs'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
          <textarea
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            rows={3}
            placeholder="Jot down a quick clinical note or key exam point..."
            className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-800 dark:text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          />
          <button
            onClick={addNote}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition active:scale-95 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Pin Sticky Note</span>
          </button>
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notes.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <StickyNote className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-xs text-slate-400">No notes yet for this unit.</p>
              <p className="text-[11px] text-slate-400">Add key formulas, tips, or mnemonics above.</p>
            </div>
          ) : (
            notes.map((n) => {
              const cfg = COLOR_OPTIONS.find((c) => c.key === n.color) || COLOR_OPTIONS[0];
              return (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-2xl border text-xs leading-relaxed relative shadow-xs transition-shadow ${cfg.card}`}
                >
                  <p className="pr-6 whitespace-pre-wrap font-medium">{n.text}</p>
                  <span className="block mt-2 opacity-60 text-[10px] font-mono">{n.createdAt}</span>
                  <button
                    onClick={() => removeNote(n.id)}
                    className="absolute top-2.5 right-2.5 p-1 rounded-md opacity-40 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
