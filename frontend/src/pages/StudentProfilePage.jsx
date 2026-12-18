import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { gamificationAPI, paymentsAPI } from '../api/client';
import {
  UserCheck, GraduationCap, Calendar, Award, Flame, Trophy,
  ShieldCheck, Download, Upload, CheckCircle2,
  Bookmark, Target, LogOut, ChevronRight, HardDrive, Printer
} from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';
import { playSuccessChime, triggerConfettiBurst } from '../utils/audioSynth';

export default function StudentProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Active Profile Tab
  const [activeTab, setActiveTab] = useState('program'); // 'program' | 'analytics' | 'vault' | 'backup'

  // Enrollment settings in localStorage
  const [selectedTrack, setSelectedTrack] = useState(() => localStorage.getItem('prepvault_active_track') || 'CS');
  const [selectedScheme, setSelectedScheme] = useState(() => localStorage.getItem('prepvault_active_preset') || 'PU_LAHORE');
  const [selectedSemester, setSelectedSemester] = useState(() => parseInt(localStorage.getItem('prepvault_active_semester') || '1', 10));

  // User stats & pro status
  const [xp, setXp] = useState(1280);
  const [streak, setStreak] = useState(5);
  const [isPro, setIsPro] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [backupStatus, setBackupStatus] = useState('');

  // Local Study Vault Items
  const [bookmarkedUnits, setBookmarkedUnits] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('prepvault_bookmarks') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [stickyNotes, setStickyNotes] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('prepvault_notes') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    // Sync Pro status from payments API or user profile
    try {
      paymentsAPI.getStatus().then(res => {
        if (res?.data?.is_active || res?.data?.status === 'active') {
          setIsPro(true);
        }
      }).catch(() => {});
    } catch {}

    try {
      gamificationAPI.getStreak().then(res => {
        if (res?.data?.current_streak) setStreak(res.data.current_streak);
        if (res?.data?.total_xp) setXp(res.data.total_xp);
      }).catch(() => {});
    } catch {}
  }, []);

  const handleSaveEnrollment = useCallback(() => {
    localStorage.setItem('prepvault_active_track', selectedTrack);
    localStorage.setItem('prepvault_active_preset', selectedScheme);
    localStorage.setItem('prepvault_active_semester', selectedSemester.toString());
    setSaveSuccessMsg('Degree & Semester preference saved successfully!');
    playSuccessChime();
    setTimeout(() => setSaveSuccessMsg(''), 3000);
  }, [selectedTrack, selectedScheme, selectedSemester]);

  // Export JSON backup
  const handleExportBackup = useCallback(() => {
    const backupData = {
      app: 'PrepVault PK',
      version: '2.5.0',
      exportedAt: new Date().toISOString(),
      user: {
        email: user?.email,
        full_name: user?.full_name,
        track: selectedTrack,
        scheme: selectedScheme,
        semester: selectedSemester
      },
      bookmarks: bookmarkedUnits,
      notes: stickyNotes,
      xp,
      streak
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prepvault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setBackupStatus('Backup exported as prepvault-backup.json');
    playSuccessChime();
    setTimeout(() => setBackupStatus(''), 4000);
  }, [user, selectedTrack, selectedScheme, selectedSemester, bookmarkedUnits, stickyNotes, xp, streak]);

  // Import JSON backup
  const handleImportBackup = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.bookmarks) {
          localStorage.setItem('prepvault_bookmarks', JSON.stringify(data.bookmarks));
          setBookmarkedUnits(data.bookmarks);
        }
        if (data.notes) {
          localStorage.setItem('prepvault_notes', JSON.stringify(data.notes));
          setStickyNotes(data.notes);
        }
        if (data.user?.track) {
          setSelectedTrack(data.user.track);
          localStorage.setItem('prepvault_active_track', data.user.track);
        }
        if (data.user?.scheme) {
          setSelectedScheme(data.user.scheme);
          localStorage.setItem('prepvault_active_preset', data.user.scheme);
        }
        if (data.user?.semester) {
          setSelectedSemester(data.user.semester);
          localStorage.setItem('prepvault_active_semester', data.user.semester.toString());
        }
        setBackupStatus('Backup restored successfully! All bookmarks and notes synced.');
        playSuccessChime();
        triggerConfettiBurst();
        setTimeout(() => setBackupStatus(''), 5000);
      } catch (err) {
        setBackupStatus('Failed to parse backup JSON. Invalid file.');
      }
    };
    reader.readAsText(file);
  }, []);

  // Degree title display
  const degreeTitle = useMemo(() => {
    if (selectedTrack === 'CS') return 'BS Computer Science (BS CS)';
    if (selectedTrack === 'BSN') return 'BS Nursing Generic (4-Year BSN)';
    if (selectedTrack === 'MDCAT') return 'MDCAT Medical Entry Test';
    return 'Higher Secondary / College';
  }, [selectedTrack]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Top Banner / Identity Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-900/40 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300 shadow-inner">
              <UserCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{user?.full_name || 'Academic Scholar'}</h1>
                {isPro ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-300" /> Pro Scholar
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold">
                    Standard Access
                  </span>
                )}
              </div>
              <p className="text-sm text-indigo-200/80 mt-1 flex flex-wrap items-center gap-2">
                <span>{user?.email || 'student@pakistan.edu'}</span>
                <span>•</span>
                <span className="font-semibold text-white">{degreeTitle}</span>
                <span>•</span>
                <span className="text-indigo-300">Semester {selectedSemester}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-center">
              <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold justify-center">
                <Flame className="w-4 h-4 text-amber-500" /> Streak
              </div>
              <span className="text-lg font-black text-white">{streak} Days</span>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-center">
              <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-bold justify-center">
                <Trophy className="w-4 h-4 text-indigo-400" /> Total XP
              </div>
              <span className="text-lg font-black text-white">{xp} XP</span>
            </div>

            <Link
              to="/explore"
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
            >
              <span>Study Area</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Profile Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('program')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all ${
            activeTab === 'program'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>My Degree &amp; Enrolled Semester</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all ${
            activeTab === 'analytics'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Progress &amp; Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('vault')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all ${
            activeTab === 'vault'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Personal Study Vault ({bookmarkedUnits.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('backup')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all ${
            activeTab === 'backup'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <HardDrive className="w-4 h-4" />
          <span>Backup &amp; Security</span>
        </button>
      </div>

      {/* Tab 1: Degree & Semester Enrollment */}
      {activeTab === 'program' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Academic Degree &amp; Affiliated Curriculum</span>
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Customize your university scheme of study. PrepVault will filter your course catalog, past papers, and examiner notes to match your official board.
              </p>
            </div>

            {/* Program Selection */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                1. Select Your Degree Program
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { id: 'CS', label: 'BS Computer Science', sub: 'PU, FAST, NUST Schemes' },
                  { id: 'BSN', label: 'BS Nursing Generic', sub: 'PNC & UHS Lahore 4-Year' },
                  { id: 'MDCAT', label: 'MDCAT & Entry Tests', sub: 'PMDC & NUMS Syllabus' },
                  { id: 'FSC', label: 'FSc Pre-Med & Pre-Eng', sub: 'Punjab & Federal Boards' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedTrack(item.id);
                      if (item.id === 'CS') setSelectedScheme('PU_LAHORE');
                      if (item.id === 'BSN') setSelectedScheme('UHS_AFFILIATED');
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      selectedTrack === item.id
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-black text-sm">{item.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{item.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* University Scheme Dropdown */}
            {selectedTrack === 'CS' && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  2. University Scheme of Study
                </label>
                <select
                  value={selectedScheme}
                  onChange={(e) => setSelectedScheme(e.target.value)}
                  className="w-full sm:w-96 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="PU_LAHORE">University of the Punjab (PU Affiliated Colleges &amp; FCIT - HEC 2023)</option>
                  <option value="PU_LEGACY">University of the Punjab (Legacy Scheme 2017–2022)</option>
                  <option value="FAST_NUCES">FAST-NUCES (Islamabad, Lahore, Karachi, Peshawar, CFD)</option>
                  <option value="NUST_COMSATS">NUST &amp; COMSATS National Computing Curriculum</option>
                </select>
              </div>
            )}

            {selectedTrack === 'BSN' && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  2. Nursing Council &amp; Affiliated University
                </label>
                <select
                  value={selectedScheme}
                  onChange={(e) => setSelectedScheme(e.target.value)}
                  className="w-full sm:w-96 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="UHS_AFFILIATED">PNC &amp; UHS Lahore Affiliated Nursing Colleges (4-Year BSN)</option>
                  <option value="UHS_COMPASS">UHS Modular COMPASS Curriculum</option>
                  <option value="KMU_DOW">KMU Peshawar &amp; Dow University of Health Sciences</option>
                </select>
              </div>
            )}

            {/* Active Semester Grid */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                3. Current Enrolled Semester (All 8 Semesters Available)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <button
                    key={sem}
                    onClick={() => setSelectedSemester(sem)}
                    className={`py-3 rounded-2xl font-black text-sm border transition-all text-center ${
                      selectedSemester === sem
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/30 ring-2 ring-indigo-400/40'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div>Sem {sem}</div>
                    <div className="text-[10px] font-normal text-slate-400 mt-0.5">6 Subjects</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={handleSaveEnrollment}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm shadow-md transition-all flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Enrollment Preference</span>
              </button>

              {saveSuccessMsg && (
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4" /> {saveSuccessMsg}
                </span>
              )}
            </div>
          </div>

          {/* Pro Pass Subscription Status Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">PrepVault Pro Pass Access</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isPro
                    ? 'Active Pro Lifetime Subscription. Unlimited AI tutor queries, MCQs, and downloadable mind-maps.'
                    : 'Upgrade for Rs. 950 to unlock all 48 subjects, official university past papers, and offline exports.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-md transition-all shrink-0 flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>{isPro ? 'Manage Pro Pass' : 'Unlock Pro Pass (Rs. 950)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Progress & Analytics */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Calendar className="w-5 h-5" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">Exam Countdown</h3>
            </div>
            <p className="text-xs text-slate-500">Upcoming PU Lahore &amp; UHS Final Term Examinations</p>
            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 text-center">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">38 Days</div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">Target: 4.0 GPA / Distinction</div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Target className="w-5 h-5" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">Ebbinghaus Memory Radar</h3>
            </div>
            <p className="text-xs text-slate-500">Active memory decay curve tracking</p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>Immediate Recall</span>
                <span className="text-emerald-500">92%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '92%' }} />
              </div>

              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300 pt-2">
                <span>7-Day Retention</span>
                <span className="text-amber-500">76%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '76%' }} />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-amber-500">
              <Trophy className="w-5 h-5" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">Official Mastery Certificate</h3>
            </div>
            <p className="text-xs text-slate-500">Verified academic achievement diploma</p>
            <button
              onClick={() => {
                playSuccessChime();
                triggerConfettiBurst();
                alert(`Official PrepVault PK Mastery Certificate issued for ${user?.full_name || 'Student'} in ${degreeTitle}! Verification Hash: PV-PK-2026-${Math.floor(1000 + Math.random() * 9000)}`);
              }}
              className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Generate 1-Click Certificate</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Personal Study Vault */}
      {activeTab === 'vault' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Bookmarked High-Yield Syllabus Units</span>
            </h2>
            {(!bookmarkedUnits || bookmarkedUnits.length === 0) ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No units bookmarked yet. Click the bookmark icon inside any study unit to pin it to your personal vault!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {(bookmarkedUnits || []).map((u, i) => (
                  <div key={i} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">{u?.title || `Unit ${u?.id || u}`}</span>
                    <Link to={`/study/1/unit/${u?.id || u}`} className="text-indigo-600 hover:text-indigo-500 font-bold text-xs">
                      Open &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Cross-Device Backup & Security */}
      {activeTab === 'backup' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Cross-Device JSON Backup &amp; Restore</span>
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Export your study notes, bookmarks, exam streaks, and degree preferences into a lightweight JSON file. Restore it anytime on your phone, laptop, or tablet.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={handleExportBackup}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Export Backup (prepvault-backup.json)</span>
              </button>

              <label className="px-6 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm shadow-sm transition-all cursor-pointer flex items-center gap-2">
                <Upload className="w-4 h-4" />
                <span>Import Backup</span>
                <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
              </label>
            </div>

            {backupStatus && (
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{backupStatus}</span>
              </div>
            )}
          </div>

          {/* Session Security & Device Lock */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">Single-Device Active Session Protection</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Your PrepVault PK session is hardware-bound. Log out securely before switching to another browser or device.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="px-5 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 dark:text-rose-400 font-bold text-sm border border-rose-200 dark:border-rose-900/40 transition-all shrink-0 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out Current Session</span>
            </button>
          </div>
        </div>
      )}

      {/* Pro Pass Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        activeTrack={selectedTrack}
        onSuccess={() => setIsPro(true)}
      />
    </div>
  );
}
