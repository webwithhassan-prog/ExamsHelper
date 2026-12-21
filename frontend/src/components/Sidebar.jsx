import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen, Layers, CheckSquare, Sparkles,
  ShieldCheck, Crown, GraduationCap, HeartPulse, CalendarCheck, PanelLeftClose, PanelLeftOpen, UserCheck
} from 'lucide-react';
import CheckoutModal from './CheckoutModal';

export const Sidebar = () => {
  const { user, activeTrack } = useAuth();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('prepvault_sidebar_collapsed') === 'true';
    } catch (e) {
      return false;
    }
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('prepvault_sidebar_collapsed', String(next));
      } catch (e) {}
      return next;
    });
  };

  // The study loop first, then browsing and the rest.
  const navLinks = [
    { to: '/dashboard', label: 'My Subjects', icon: BookOpen },
    { to: '/bsn-mcqs', label: 'BSN MCQ practice', icon: HeartPulse },
    { to: '/simulator', label: 'Practice MCQs', icon: CheckSquare },
    { to: '/learning-plan', label: 'My Study Plan', icon: CalendarCheck },
    { to: '/explore', label: 'All Semesters (1-8)', icon: Layers },
    { to: '/ai-lab', label: 'AI Tutor & Games', icon: Sparkles },
    { to: '/profile', label: 'My Profile & Vault', icon: UserCheck },
  ];

  if (user?.role === 'admin') {
    navLinks.push({
      to: '/admin',
      label: 'Admin Command',
      icon: ShieldCheck,
    });
  }

  return (
    <>
      <aside
        className={`hidden md:flex flex-col sticky top-16 z-30 h-[calc(100vh-4rem)] overflow-y-auto shrink-0 border-r border-slate-200/80 dark:border-surface-darkborder bg-white/80 dark:bg-surface-dark/80 backdrop-blur-xs transition-all duration-200 ${
          isCollapsed ? 'w-16 p-2 space-y-4' : 'w-60 p-4 space-y-5'
        }`}
      >
        {/* Top Header: Workspace Indicator & Collapse Toggle */}
        <div
          className={`flex items-center rounded-2xl bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 transition-all ${
            isCollapsed ? 'p-2 justify-center flex-col gap-2' : 'p-3 justify-between'
          }`}
        >
          <div className={`flex items-center gap-2.5 min-w-0 ${isCollapsed ? 'justify-center' : ''}`}>
            <div
              className={`p-1.5 rounded-xl shrink-0 ${
                activeTrack === 'BSN'
                  ? 'bg-teal-500/15 text-teal-600 dark:text-teal-400'
                  : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
              }`}
              title={activeTrack === 'BSN' ? 'BS Nursing' : 'BS Computer Science'}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {activeTrack === 'BSN' ? 'BS Nursing' : 'BS Computer Science'}
                </span>
                <span className="text-[10px] text-slate-500 font-medium truncate">
                  {activeTrack === 'BSN' ? 'UHS syllabus' : 'Punjab University and FAST'}
                </span>
              </div>
            )}
          </div>

          {/* 1-Click Collapse Toggle Button */}
          <button
            onClick={toggleCollapse}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition shrink-0"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar to Slim Rail'}
            aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* 4 Clean Navigation Links */}
        <nav className="flex-1 space-y-1.5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const activeStyle =
              activeTrack === 'BSN'
                ? 'bg-teal-50 text-teal-700 font-bold dark:bg-teal-950/50 dark:text-teal-300 shadow-2xs'
                : 'bg-indigo-50 text-indigo-700 font-bold dark:bg-indigo-950/50 dark:text-indigo-300 shadow-2xs';
            const inactiveStyle =
              'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white font-medium';

            return (
              <NavLink
                key={link.to}
                to={link.to}
                title={isCollapsed ? link.label : undefined}
                className={({ isActive }) =>
                  `flex items-center rounded-xl text-xs whitespace-nowrap transition-all ${
                    isCollapsed ? 'p-2.5 justify-center' : 'px-3.5 py-2.5 gap-3'
                  } ${isActive ? activeStyle : inactiveStyle}`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCollapsed && <span className="truncate">{link.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Semester Pass Promo if not subscribed */}
        {user && !user.has_active_subscription && user.role !== 'admin' && (
          isCollapsed ? (
            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition flex items-center justify-center shrink-0"
              title="Unlock Full Semester Pass"
            >
              <Crown className="w-4 h-4" />
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-linear-to-br from-amber-50 to-amber-100/70 dark:from-amber-950/40 dark:to-amber-900/20 border border-amber-200 dark:border-amber-800/50 space-y-2">
              <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 text-xs font-bold">
                <Crown className="w-4 h-4 shrink-0" />
                <span>Full Semester Pass</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                View available material and the exact scope of each plan.
              </p>
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full py-2 px-3 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs transition active:scale-95"
              >
                View plans
              </button>
            </div>
          )
        )}

        {/* Anti-Piracy Security Status Pill */}
        <div
          className={`rounded-2xl bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 ${
            isCollapsed ? 'p-2 flex flex-col items-center gap-1' : 'p-3 space-y-1'
          }`}
          title="Single-Device Bound Security Guard"
        >
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-0.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {user?.device_switch_count !== undefined ? user.device_switch_count : 1}/3
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Device Guard</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                  ACTIVE
                </span>
              </div>
              <p className="text-[10px] leading-tight">
                Single-Device Bound ({user?.device_switch_count !== undefined ? user.device_switch_count : 1}/3 switches)
              </p>
            </>
          )}
        </div>
      </aside>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        defaultTrack={activeTrack}
      />
    </>
  );
};

export default Sidebar;
