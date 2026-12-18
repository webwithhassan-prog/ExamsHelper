import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Sun, Moon, Shield, LogOut, Search, Flame, Zap, ShieldCheck, Calculator, Award, UserCheck
} from 'lucide-react';
import GlobalSearchModal from './GlobalSearchModal';
import UniversityWarsModal from './UniversityWarsModal';
import PocketToolsModal from './PocketToolsModal';
import StudyBackupAndCertModal from './StudyBackupAndCertModal';
import { gamificationAPI } from '../api/client';

export const Navbar = () => {
  const { user, activeTrack, switchTrack, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isWarsOpen, setIsWarsOpen] = useState(false);
  const [isPocketToolsOpen, setIsPocketToolsOpen] = useState(false);
  const [pocketToolsTab, setPocketToolsTab] = useState('kmap');
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [gamification, setGamification] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const openReport = () => setIsCertModalOpen(true);
    window.addEventListener('prepvault-open-study-report', openReport);
    return () => window.removeEventListener('prepvault-open-study-report', openReport);
  }, []);

  const fetchGamification = async () => {
    if (!user) return;
    try {
      const res = await gamificationAPI.getProfile();
      setGamification(res.data);
    } catch {
      // non-blocking
    }
  };

  useEffect(() => {
    if (user) {
      fetchGamification();
    }
  }, [user]);

  // Listen for Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Listen for prepvault-open-pocket-tools
  useEffect(() => {
    const handleOpenPocketTools = (e) => {
      if (e.detail?.initialTab) {
        setPocketToolsTab(e.detail.initialTab);
      }
      setIsPocketToolsOpen(true);
    };
    window.addEventListener('prepvault-open-pocket-tools', handleOpenPocketTools);
    return () => window.removeEventListener('prepvault-open-pocket-tools', handleOpenPocketTools);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const trackPills = [
    { label: 'BSN', code: 'BSN', trackId: 6, title: 'BS Nursing (UHS/PNC)' },
    { label: 'BS CS', code: 'BSCS', trackId: 7, title: 'BS Computer Science (FAST/PU/NUST)' },
    { label: 'MDCAT', code: 'ENTRY', trackId: 4, title: 'Medical Admission Test' },
    { label: 'Matric/FSc', code: 'FSC', trackId: 1, title: 'BISE Boards (9-12)' },
  ];

  const handleTrackClick = (t) => {
    switchTrack(t.code);
    navigate(`/explore?trackId=${t.trackId}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-surface-darkborder bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 min-h-16 sm:h-16 py-2 sm:py-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3">
          {/* Left: Brand Logo + Quick Track Switcher */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex flex-col shrink-0">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 whitespace-nowrap">
                  PrepVault <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-500 text-white font-mono font-bold">PK</span>
                </span>
                <span className="text-[10px] text-slate-500 font-medium tracking-wide whitespace-nowrap">
                  Pakistan Exam Portal
                </span>
              </div>
            </Link>

            <div className="hidden md:block w-px h-6 bg-slate-200 dark:bg-slate-800"></div>

            {/* Quick Track Switcher Pills */}
            <div className="hidden xl:flex items-center gap-1.5 whitespace-nowrap">
              {trackPills.map((t) => {
                const isSelected = activeTrack === t.code;
                return (
                  <button
                    key={t.code}
                    onClick={() => handleTrackClick(t)}
                    title={t.title}
                    className={`px-2 py-1 rounded-lg text-xs font-extrabold transition whitespace-nowrap ${
                      isSelected
                        ? t.code === 'BSN'
                          ? 'bg-bsn text-white shadow-xs'
                          : 'bg-brand-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center: Wide, Prominent Ctrl+K Global Search Bar (Responsive Laptop Widths) */}
          <div className="flex-1 min-w-0 max-w-xs xl:max-w-md mx-2 hidden md:block">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full h-9 min-w-0 flex items-center justify-between px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 transition shadow-xs text-xs whitespace-nowrap"
            >
              <div className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  Search subjects, past papers, K-maps...
                </span>
              </div>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 font-bold shrink-0 ml-1.5 shadow-2xs">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Right Controls: Streak, XP/Rank, Dark Toggle & Profile */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="md:hidden p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl shrink-0"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Interactive Pocket Tools Modal (CS & Clinical Solvers) */}
            <button
              onClick={() => {
                setPocketToolsTab('quick');
                setIsPocketToolsOpen(true);
              }}
              title="Open study calculators"
              aria-label="Pocket Solvers"
              className={`${user ? '' : 'hidden sm:block '}p-2 text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0`}
            >
              <Calculator className="w-4 h-4" />
            </button>

            {/* Personal study report & local notes backup (signed-in only) */}
            {user && <button
              onClick={() => setIsCertModalOpen(true)}
              title="Personal study report and local notes backup"
              aria-label="Study report & notes backup"
              className="p-2 text-slate-500 hover:text-amber-500 dark:text-slate-400 dark:hover:text-amber-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
            >
              <Award className="w-4 h-4" />
            </button>}

            {user ? (
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                {/* Streak Pill */}
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold whitespace-nowrap shrink-0">
                  <Flame className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0" />
                  <span>{gamification?.streak_days ?? 0}d</span>
                </div>

                {/* XP & Rank Pill (Opens University Wars Modal) */}
                <button
                  onClick={() => setIsWarsOpen(true)}
                  className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-brand-500/50 transition text-xs font-bold whitespace-nowrap shrink-0"
                  title="View University Wars Standings"
                >
                  <span className="text-brand-600 dark:text-brand-400 font-mono font-black flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 fill-current shrink-0" />
                    <span>{(gamification?.xp_points ?? 0).toLocaleString()} XP</span>
                  </span>
                  <span className="hidden xl:inline w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                  <span className="hidden xl:inline text-[11px] text-slate-700 dark:text-slate-300 font-semibold truncate max-w-[120px]">
                    {gamification?.rank_title || 'Hostel Survivor'}
                  </span>
                </button>

                {/* Admin Studio Quick Link for Admin */}
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition whitespace-nowrap shrink-0"
                    title="Open Admin Command Center"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="hidden sm:inline">Admin Studio</span>
                  </Link>
                )}

                {/* User Profile & Vault Badge */}
                <Link
                  to="/profile"
                  title="My Profile & Progress Vault"
                  className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-slate-200 dark:border-slate-800 whitespace-nowrap shrink-0 hover:opacity-85 transition"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                    {user.full_name?.charAt(0) || <UserCheck className="w-4 h-4" />}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[110px] whitespace-nowrap">
                      {user.full_name?.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-semibold truncate whitespace-nowrap flex items-center gap-0.5">
                      <UserCheck className="w-3 h-3" /> Profile &amp; Vault
                    </span>
                  </div>
                </Link>

                {/* Logout Icon */}
                <button
                  onClick={handleLogout}
                  title="Logout from device"
                  aria-label="Log out"
                  className="p-2 text-slate-400 hover:text-red-500 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition whitespace-nowrap"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-xs transition whitespace-nowrap"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* University Wars Modal */}
      <UniversityWarsModal
        isOpen={isWarsOpen}
        onClose={() => setIsWarsOpen(false)}
        onProfileUpdated={fetchGamification}
      />

      {/* CS & Clinical Pocket Solvers Modal */}
      <PocketToolsModal
        isOpen={isPocketToolsOpen}
        onClose={() => setIsPocketToolsOpen(false)}
        initialTab={pocketToolsTab}
      />

      {/* Verified Mastery Certificate & Cross-Device Backup Modal */}
      <StudyBackupAndCertModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        user={user}
        gamification={gamification}
        activeTrack={activeTrack}
      />
    </>
  );
};

export default Navbar;
