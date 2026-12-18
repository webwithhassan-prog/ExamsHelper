import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, BookOpen, CheckSquare, Crown, ShieldAlert, Compass, Zap, Bot
} from 'lucide-react';
import CheckoutModal from './CheckoutModal';

export const BottomNav = () => {
  const { user, activeTrack } = useAuth();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  return (
    <>
      <nav aria-label="Mobile navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-surface-darkcard/95 backdrop-blur-md border-t border-slate-200 dark:border-surface-darkborder px-1 py-1.5 grid grid-flow-col auto-cols-fr items-center [&>a]:min-w-0 [&>a]:px-0 [&>button]:min-w-0 [&>button]:px-0 [&>a]:text-[9px] [&>button]:text-[9px]">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg text-[10px] font-semibold transition ${
              isActive
                ? 'text-brand-500 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`
          }
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg text-[10px] font-semibold transition ${
              isActive
                ? 'text-brand-500 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`
          }
        >
          <Compass className="w-4 h-4" />
          <span>Explore</span>
        </NavLink>

        <NavLink
          to="/learning-plan"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg text-[10px] font-semibold transition ${
              isActive
                ? 'text-brand-500 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`
          }
        >
          <BookOpen className="w-4 h-4" />
          <span>Plan</span>
        </NavLink>

        <NavLink
          to="/simulator"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg text-[10px] font-semibold transition ${
              isActive
                ? 'text-brand-500 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`
          }
        >
          <CheckSquare className="w-4 h-4" />
          <span>MCQs</span>
        </NavLink>

        <NavLink
          to="/blitz"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg text-[10px] font-semibold transition ${
              isActive
                ? 'text-amber-500 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`
          }
        >
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Blitz</span>
        </NavLink>

        <NavLink
          to="/ai-lab"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg text-[10px] font-semibold transition ${
              isActive
                ? 'text-brand-500 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`
          }
        >
          <Bot className="w-4 h-4 text-brand-500" />
          <span>AI Lab</span>
        </NavLink>

        {user && !user.has_active_subscription && user.role !== 'admin' ? (
          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg text-[10px] font-bold text-amber-600 dark:text-amber-400"
          >
            <Crown className="w-4 h-4" />
            <span>Pass</span>
          </button>
        ) : user?.role === 'admin' ? (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg text-[10px] font-semibold transition ${
                isActive
                  ? 'text-brand-500 font-bold'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`
            }
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Admin</span>
          </NavLink>
        ) : null}
      </nav>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        defaultTrack={activeTrack}
      />
    </>
  );
};

export default BottomNav;
