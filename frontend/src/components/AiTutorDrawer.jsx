import React, { useEffect, useRef, useState } from 'react';
import StudyTutor from './StudyTutor';

export default function AiTutorDrawer({ unitId, unitTitle }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const dialog = useRef(null);
  useEffect(() => {
    const show = event => { setQuery(event.detail?.query?.slice(0, 2000) || ''); setOpen(true); };
    window.addEventListener('prepvault-open-ai-tutor', show);
    return () => window.removeEventListener('prepvault-open-ai-tutor', show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement, overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; dialog.current?.querySelector('button')?.focus();
    const keydown = e => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab') {
        const items = [...dialog.current.querySelectorAll('button:not(:disabled),input,textarea,select,a[href]')].filter(n => n.getClientRects().length);
        if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1)?.focus(); }
        else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0]?.focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keydown); previous?.focus(); };
  }, [open]);
  return <>{!open && <button className="fixed bottom-20 right-4 z-30 min-h-11 rounded-full bg-indigo-600 px-4 py-3 font-semibold text-white shadow-lg sm:bottom-6" onClick={() => setOpen(true)}>Ask about this lesson</button>}
    {open && <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60">
      <div ref={dialog} role="dialog" aria-modal="true" aria-label="Lesson study tutor" className="h-[100dvh] w-full max-w-xl overflow-y-auto bg-white p-4 text-slate-900 dark:bg-slate-900 dark:text-white">
        <div className="mb-4 flex justify-end"><button className="min-h-11 rounded-xl border px-4 py-2" onClick={() => setOpen(false)}>Close tutor</button></div>
        <StudyTutor key={unitId} unitId={unitId} unitTitle={unitTitle} initialQuery={query} />
      </div>
    </div>}
  </>;
}
