import React, { useState } from 'react';
import { Crown } from 'lucide-react';
import CheckoutModal from './CheckoutModal';

/** Shown in place of a feature that needs a pass. The server enforces the same rule. */
export default function PassRequired({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div role="status" className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-3">
      <p className="flex gap-2 text-sm text-slate-800 dark:text-slate-200">
        <Crown className="w-5 h-5 shrink-0 text-amber-600" aria-hidden="true" />
        <span>{children}</span>
      </p>
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold">See plans</button>
      <CheckoutModal isOpen={open} onClose={() => setOpen(false)} />
    </div>
  );
}
