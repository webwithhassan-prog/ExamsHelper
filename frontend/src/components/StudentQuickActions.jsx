import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, HeartPulse, CalendarCheck, RotateCcw, MessageCircleQuestion } from 'lucide-react';

// The study loop, one tap away on every inner page. Calculators and the study
// report stay in the header (calculator and award icons).
const ACTIONS = [
  { to: '/explore', label: 'Find a lesson', icon: BookOpen },
  { to: '/bsn-mcqs', label: 'BSN MCQs', icon: HeartPulse },
  { to: '/simulator?mode=mistakes', label: 'Revise mistakes', icon: RotateCcw },
  { to: '/learning-plan', label: 'Plan & continue', icon: CalendarCheck },
  { to: '/ai-lab', label: 'Ask study assistant', icon: MessageCircleQuestion },
];

// Pages that already lead with the loop do not repeat it.
const HIDDEN_ON = ['/', '/login', '/register', '/dashboard'];

export default function StudentQuickActions() {
  const { pathname } = useLocation();
  if (HIDDEN_ON.includes(pathname)) return null;
  return (
    <nav aria-label="Student quick actions" className="mb-5 -mx-1 overflow-x-auto">
      <ul className="flex gap-2 px-1 pb-1 min-w-max">
        {ACTIONS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 hover:border-brand-500 hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-white"
            >
              <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
