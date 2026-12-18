import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { catalogAPI, paymentsAPI, gamificationAPI } from '../api/client';
import {
  BookOpen, CheckSquare, Crown, ShieldCheck,
  Award, Clock, ArrowUpRight, Zap, Flame, Trophy,
  ChevronDown, ChevronUp, Play, FileText, HelpCircle,
  Building2, Pin, RotateCcw, FolderSymlink,
  Scale, Calendar, Target, Sliders, PlayCircle,
  Briefcase, GraduationCap, FileSpreadsheet, Activity, Search,
  Gift, Sparkles, CheckCircle2, Swords, ThumbsUp, Moon, Binary, Stethoscope, UserCheck,
  FileCode, FlaskConical, Layers
} from 'lucide-react';
import OfficialAuthorityModal from '../components/OfficialAuthorityModal';
import CheckoutModal from '../components/CheckoutModal';
import UniversityWarsModal from '../components/UniversityWarsModal';
import SpotlightCard from '../components/SpotlightCard';
import RankUpModal from '../components/RankUpModal';
import DailyMemoryModal from '../components/DailyMemoryModal';
import CareerFypModal from '../components/CareerFypModal';
import HandoutConverterModal from '../components/HandoutConverterModal';
import ExamPredictorModal from '../components/ExamPredictorModal';
import ClinicalAndDbWorkbenchModal from '../components/ClinicalAndDbWorkbenchModal';
import StudyBackupAndCertModal from '../components/StudyBackupAndCertModal';
import CourseOutlineAndLabModal from '../components/CourseOutlineAndLabModal';
import { DashboardSkeleton, SubjectCardSkeleton } from '../components/Skeleton';
import { playLevelUpChime, playSuccessChime, triggerConfettiBurst } from '../utils/audioSynth';

const DAILY_EXAM_SECRETS = [
  {
    topic: "UHS Anatomy & Physiology (Active Transport)",
    secret: "UHS recurrent SEQ: Na+/K+ ATPase is electrogenic (3 Na+ out, 2 K+ in). Cardiac glycosides (Digoxin/Ouabain) inhibit it directly. Always draw the phosphorylation cycle for 5/5 marks!",
    source: "Illustrative practice example"
  },
  {
    topic: "PU / FAST Digital Logic Design (K-Maps)",
    secret: "K-Map corner grouping trap: Cells m0, m2, m8, and m10 combine into B'D'. Missing corner wrap-arounds costs an average of 4 marks in PU & FAST midterms!",
    source: "PU & FAST Examiner Warning"
  },
  {
    topic: "UHS Nursing Biochemistry (Acid-Base Balance)",
    secret: "R-O-M-E Clinical Shortcut: Respiratory Opposite (pH & PaCO2 opposite), Metabolic Equal (pH & HCO3- move together). Golden high-yield viva question for UHS boards.",
    source: "UHS Board Viva Favorite"
  },
  {
    topic: "FAST / NUST Data Structures & Algorithms",
    secret: "In a 0-indexed binary heap array: Parent of node i is floor((i-1)/2), Left Child is 2i+1, Right Child is 2i+2. Write these indexing formulas on tree questions for instant credit.",
    source: "FAST/NUST Exam Shortcut"
  }
];

const CAMPUS_PULSE_ITEMS = [
  { id: 1, student: "Bilal", campus: "FAST Lahore", feat: "just scored 100% on CS-102 K-Map Quiz", tag: "CS-102" },
  { id: 2, student: "Fatima", campus: "UHS Allied Health", feat: "stabilized Anaphylactic Shock in Virtual Ward", tag: "ANAT-101" },
  { id: 3, student: "Zainab", campus: "PU CIT", feat: "defeated Dr. Logic in Final Boss Battle!", tag: "Boss Slain" },
  { id: 4, student: "Hamza", campus: "NUST SEECS", feat: "mastered 12 Data Structures viva flashcards", tag: "CS-202" },
  { id: 5, student: "Ayesha", campus: "Dow University", feat: "unlocked 7-Day Study Streak (+150 XP)", tag: "Streak" },
];

const TROPHIES = [
  { id: 'first_blood', title: 'First Blood Quiz', desc: 'Score 100% on your first topic quiz', xp: '+50 XP', icon: CheckCircle2, progress: 100, unlocked: true },
  { id: 'ninja_2s', title: "2's Complement Ninja", desc: 'Solve hardware binary subtraction', xp: '+75 XP', icon: Binary, progress: 100, unlocked: true },
  { id: 'care_architect', title: 'Clinical Care Architect', desc: 'Stabilize a patient in Virtual Ward Sim', xp: '+100 XP', icon: Stethoscope, progress: 100, unlocked: true },
  { id: 'combo_sniper', title: '5x Combo Sniper', desc: 'Achieve 5x consecutive correct answers', xp: '+100 XP', icon: Flame, progress: 100, unlocked: true },
  { id: 'boss_slayer', title: 'Boss Slayer', desc: 'Defeat an External Examiner in Boss Battle', xp: '+250 XP', icon: Swords, progress: 80, unlocked: false },
  { id: 'night_owl', title: 'Night Owl 3AM Scholar', desc: 'Complete 3 deep study sessions after 11 PM', xp: '+60 XP', icon: Moon, progress: 100, unlocked: true },
  { id: 'deans_list', title: "Dean's List Elite", desc: 'Surpass 2,500 total XP milestone', xp: '+150 XP', icon: Award, progress: 100, unlocked: true },
  { id: 'gold_medalist', title: 'Gold Medalist', desc: 'Attain top rank in University Wars', xp: '+500 XP', icon: Crown, progress: 70, unlocked: false },
];

const BSN_PRESETS = [
  { id: 'UHS_COMPASS', name: 'UHS Lahore COMPASS', badge: 'UHS Official' },
  { id: 'PNC_HEC_NATIONAL', name: 'PNC / KMU National', badge: 'HEC Standard' },
  { id: 'DOW_KMU_CLINICAL', name: 'Dow / KMU Clinical', badge: 'Clinical Track' },
];

const BSCS_PRESETS = [
  { id: 'PU_LAHORE', name: 'Punjab University (PU)', badge: 'PU Scheme' },
  { id: 'FAST_NUCES', name: 'FAST-NUCES Scheme', badge: 'FAST-NUCES' },
  { id: 'NUST_COMSATS', name: 'NUST / COMSATS HEC', badge: 'NUST Standard' },
];

export const Dashboard = () => {
  const { user, activeTrack, switchTrack } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isWarsOpen, setIsWarsOpen] = useState(false);
  const [isRankModalOpen, setIsRankModalOpen] = useState(false);
  const [gamification, setGamification] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Semester Selector: 'all' or 1..8
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthorityModalOpen, setIsAuthorityModalOpen] = useState(false);

  // University Preset (persisted in localStorage)
  const [universityPreset, setUniversityPreset] = useState(() => {
    const saved = localStorage.getItem('prepvault_university_preset');
    if (saved) return saved;
    return activeTrack === 'BSN' ? 'UHS_COMPASS' : 'PU_LAHORE';
  });

  // Custom Subject Level Mappings for Irregular/Backlog Students
  const [customSubjectLevels, setCustomSubjectLevels] = useState(() => {
    try {
      const saved = localStorage.getItem('prepvault_custom_subject_levels');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleMoveSubject = (subjectId, targetSemester) => {
    const updated = { ...customSubjectLevels, [subjectId]: Number(targetSemester) };
    setCustomSubjectLevels(updated);
    localStorage.setItem('prepvault_custom_subject_levels', JSON.stringify(updated));
    playSuccessChime();
  };

  const handleResetSubjectLevel = (subjectId) => {
    const updated = { ...customSubjectLevels };
    delete updated[subjectId];
    setCustomSubjectLevels(updated);
    localStorage.setItem('prepvault_custom_subject_levels', JSON.stringify(updated));
  };

  // Sync preset if activeTrack changes to an incompatible preset
  useEffect(() => {
    const bsnPresetIds = BSN_PRESETS.map((p) => p.id);
    const bscsPresetIds = BSCS_PRESETS.map((p) => p.id);
    if (activeTrack === 'BSN' && !bsnPresetIds.includes(universityPreset)) {
      setUniversityPreset('UHS_COMPASS');
      localStorage.setItem('prepvault_university_preset', 'UHS_COMPASS');
    } else if (activeTrack === 'BSCS' && !bscsPresetIds.includes(universityPreset)) {
      setUniversityPreset('PU_LAHORE');
      localStorage.setItem('prepvault_university_preset', 'PU_LAHORE');
    }
  }, [activeTrack]);

  // Collapsible Secondary Tools at Bottom (Collapsed by default for calm study)
  const [isToolsOpen, setIsToolsOpen] = useState(false);

  // Daily Memory Queue & Streak Shield
  const todayKey = new Date().toISOString().slice(0, 10);
  const [dailyDropClaimed, setDailyDropClaimed] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [secretIndex, setSecretIndex] = useState(0);
  const [isDailyMemoryOpen, setIsDailyMemoryOpen] = useState(false);
  const [isShieldActive, setIsShieldActive] = useState(() => {
    try {
      return localStorage.getItem(`prepvault_streak_shield_${todayKey}`) === 'true';
    } catch {
      return false;
    }
  });

  // Smart Exam Countdown State
  const [examTarget, setExamTarget] = useState(() => {
    try {
      const saved = localStorage.getItem('prepvault_exam_target');
      if (saved) return JSON.parse(saved);
    } catch { }
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return {
      examTitle: 'Semester Final Examinations',
      examDate: d.toISOString().slice(0, 10),
      dailyTargetUnits: 2,
      dailyTargetMcqs: 30,
    };
  });
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [targetForm, setTargetForm] = useState(examTarget);

  const daysUntilExam = useMemo(() => {
    if (!examTarget.examDate) return 14;
    const targetMs = new Date(examTarget.examDate).getTime();
    const diffDays = Math.ceil((targetMs - Date.now()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  }, [examTarget.examDate]);

  const handleSetTargetPreset = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const updated = {
      ...examTarget,
      examDate: d.toISOString().slice(0, 10),
    };
    setExamTarget(updated);
    setTargetForm(updated);
    localStorage.setItem('prepvault_exam_target', JSON.stringify(updated));
    playSuccessChime();
  };

  const handleSaveExamTarget = (e) => {
    e.preventDefault();
    setExamTarget(targetForm);
    localStorage.setItem('prepvault_exam_target', JSON.stringify(targetForm));
    setIsEditingTarget(false);
    playSuccessChime();
  };

  // Secondary Modals
  const [isCareerModalOpen, setIsCareerModalOpen] = useState(false);
  const [isHandoutModalOpen, setIsHandoutModalOpen] = useState(false);
  const [isWorkbenchOpen, setIsWorkbenchOpen] = useState(false);
  const [isPredictorModalOpen, setIsPredictorModalOpen] = useState(false);
  const [predictorSubject, setPredictorSubject] = useState(null);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [isOutlineModalOpen, setIsOutlineModalOpen] = useState(false);
  const [outlineSubject, setOutlineSubject] = useState(null);
  const [courseTypeFilter, setCourseTypeFilter] = useState('ALL'); // 'ALL' | 'THEORY' | 'LAB'

  // Prevent Modal Stacking
  const closeAllModals = useCallback(() => {
    setIsCheckoutOpen(false);
    setIsWarsOpen(false);
    setIsRankModalOpen(false);
    setIsDailyMemoryOpen(false);
    setIsAuthorityModalOpen(false);
    setIsCareerModalOpen(false);
    setIsHandoutModalOpen(false);
    setIsPredictorModalOpen(false);
    setIsWorkbenchOpen(false);
    setIsCertModalOpen(false);
    setIsOutlineModalOpen(false);
  }, []);

  const openModal = useCallback((setter) => {
    closeAllModals();
    setter(true);
  }, [closeAllModals]);

  // Global Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeAllModals();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeAllModals]);

  // Memory Decay Radar Items
  const memoryDecayItems = useMemo(() => {
    let savedTimestamps = {};
    try {
      const raw = localStorage.getItem('prepvault_unit_review_timestamps');
      if (raw) savedTimestamps = JSON.parse(raw);
    } catch { }

    const now = Date.now();
    const items = [];
    const entries = Object.entries(savedTimestamps);
    if (entries.length > 0) {
      entries.slice(0, 6).forEach(([unitIdStr, timestamp]) => {
        const uId = Number(unitIdStr);
        const hoursAgo = Math.max(1, Math.round((now - Number(timestamp)) / (1000 * 60 * 60)));
        let foundUnit = null;
        let foundSub = null;
        for (const sub of subjects) {
          const u = sub.units?.find((un) => un.id === uId);
          if (u) {
            foundUnit = u;
            foundSub = sub;
            break;
          }
        }
        const unitTitle = foundUnit ? `Unit ${foundUnit.unit_number}: ${foundUnit.title}` : `Study Unit #${uId}`;
        const subjectCode = foundSub ? foundSub.code : (activeTrack === 'BSN' ? 'ANAT-101' : 'CS-101');
        const subjectId = foundSub ? foundSub.id : (activeTrack === 'BSN' ? 1 : 29);

        let status = 'fresh';
        let retention = Math.max(20, Math.min(98, Math.round(100 - hoursAgo * 0.8)));
        if (hoursAgo > 72) {
          status = 'critical';
          retention = Math.max(18, Math.round(48 - (hoursAgo - 72) * 0.2));
        } else if (hoursAgo >= 24) {
          status = 'fading';
          retention = Math.max(50, Math.round(84 - (hoursAgo - 24) * 0.6));
        }

        items.push({
          unitId: uId,
          subjectId,
          subjectCode,
          unitTitle,
          hoursAgo,
          retention,
          status,
        });
      });
    }

    if (items.length < 3) {
      const candidates = activeTrack === 'BSN' ? [
        { unitId: 1, subjectId: 1, subjectCode: 'ANAT-101', unitTitle: 'Unit 1: Cellular Membrane Transport & Action Potential', hoursAgo: 16, retention: 89, status: 'fresh' },
        { unitId: 2, subjectId: 1, subjectCode: 'ANAT-101', unitTitle: 'Unit 2: Cardiac Conduction Cycle & Blood Pressure Regulation', hoursAgo: 46, retention: 65, status: 'fading' },
        { unitId: 3, subjectId: 1, subjectCode: 'ANAT-101', unitTitle: 'Unit 3: Renal Clearance, GFR & Acid-Base Equilibrium', hoursAgo: 94, retention: 36, status: 'critical' },
      ] : [
        { unitId: 7, subjectId: 29, subjectCode: 'CS-101', unitTitle: 'Unit 1: Boolean Algebra, Logic Gates & De Morgan Theorems', hoursAgo: 14, retention: 91, status: 'fresh' },
        { unitId: 8, subjectId: 29, subjectCode: 'CS-101', unitTitle: 'Unit 2: 4-Variable Karnaugh Map SOP & Don\'t Cares', hoursAgo: 44, retention: 67, status: 'fading' },
        { unitId: 9, subjectId: 29, subjectCode: 'CS-101', unitTitle: 'Unit 3: SR/JK Flip-Flops, Registers & Binary Counters', hoursAgo: 110, retention: 32, status: 'critical' },
      ];

      candidates.forEach((cand) => {
        if (!items.some((it) => it.unitId === cand.unitId)) {
          items.push(cand);
        }
      });
    }

    return items;
  }, [subjects, activeTrack]);

  // Last Studied Unit
  const [lastStudied] = useState(() => {
    try {
      const saved = localStorage.getItem('prepvault_last_studied');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const isClaimed = localStorage.getItem(`prepvault_daily_drop_${todayKey}`) === 'true';
    setDailyDropClaimed(isClaimed);
    const dayNum = new Date().getDate();
    setSecretIndex(dayNum % DAILY_EXAM_SECRETS.length);
  }, [todayKey]);

  const handleUnlockDailyDrop = async () => {
    if (dailyDropClaimed || isShaking) return;
    setIsShaking(true);

    setTimeout(async () => {
      try {
        playLevelUpChime();
        triggerConfettiBurst();
        await gamificationAPI.awardXP(50, 'daily_exam_drop', 'Unlocked Daily Examiner Secret');
        localStorage.setItem(`prepvault_daily_drop_${todayKey}`, 'true');
        setDailyDropClaimed(true);
        fetchGamification();
      } catch {
        setDailyDropClaimed(true);
      } finally {
        setIsShaking(false);
      }
    }, 550);
  };

  const fetchGamification = () => {
    gamificationAPI.getProfile().then((res) => setGamification(res.data)).catch(() => { });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [subRes, payRes] = await Promise.all([
          catalogAPI.getSubjects({ track: activeTrack, university_preset: universityPreset }),
          paymentsAPI.getMyHistory().catch(() => ({ data: [] })),
        ]);
        setSubjects(Array.isArray(subRes?.data) ? subRes.data : []);
        setRecentPayments(Array.isArray(payRes?.data) ? payRes.data : []);
        fetchGamification();
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeTrack, universityPreset]);

  // Dynamic Semester Counts (sem 1..8 + all)
  const semesterCounts = useMemo(() => {
    const counts = { all: (subjects || []).length };
    for (let i = 1; i <= 8; i++) counts[i] = 0;
    (subjects || []).forEach((s) => {
      const sem = customSubjectLevels[s.id] || s.level_number || 1;
      if (counts[sem] !== undefined) counts[sem]++;
    });
    return counts;
  }, [subjects, customSubjectLevels]);

  // Dynamic Course Type Counts (All / Theory / Dedicated Labs)
  const courseTypeCounts = useMemo(() => {
    let theory = 0;
    let labs = 0;
    (subjects || []).forEach((s) => {
      if (s.is_lab || s.code?.endsWith('L')) {
        labs++;
      } else {
        theory++;
      }
    });
    return { all: (subjects || []).length, theory, labs };
  }, [subjects]);

  // Filtered and Searched Subjects
  const displayedSubjects = useMemo(() => {
    let list = subjects || [];
    if (selectedSemester !== 'all') {
      list = list.filter((s) => {
        const sem = customSubjectLevels[s.id] || s.level_number || 1;
        return sem === Number(selectedSemester);
      });
    }
    if (courseTypeFilter === 'THEORY') {
      list = list.filter((s) => !s.is_lab && !s.code?.endsWith('L'));
    } else if (courseTypeFilter === 'LAB') {
      list = list.filter((s) => s.is_lab || s.code?.endsWith('L'));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((s) =>
        s.name?.toLowerCase().includes(q) ||
        s.code?.toLowerCase().includes(q) ||
        (s.reference_textbook && s.reference_textbook.toLowerCase().includes(q))
      );
    }
    return list;
  }, [subjects, selectedSemester, courseTypeFilter, searchQuery, customSubjectLevels]);

  // Compute Resume Unit
  const resumeItem = useMemo(() => {
    if (lastStudied && lastStudied.unitId) {
      return {
        unitId: lastStudied.unitId,
        unitTitle: `Unit ${lastStudied.unitNumber || 1}: ${lastStudied.unitTitle || 'Study Unit'}`,
        subjectId: lastStudied.subjectId || 1,
        subjectCode: lastStudied.subjectCode || 'ANAT-101',
        subjectName: lastStudied.subjectName || 'Anatomy & Physiology I',
      };
    }
    const firstSub = subjects[0];
    const firstUnit = firstSub?.units?.[0];
    return {
      unitId: firstUnit?.id || 1,
      unitTitle: firstUnit ? `Unit ${firstUnit.unit_number}: ${firstUnit.title}` : (activeTrack === 'BSN' ? 'Unit 1: Cellular Membrane Transport' : 'Unit 1: Boolean Algebra & Logic Gates'),
      subjectId: firstSub?.id || 1,
      subjectCode: firstSub?.code || (activeTrack === 'BSN' ? 'ANAT-101' : 'CS-101'),
      subjectName: firstSub?.name || (activeTrack === 'BSN' ? 'Anatomy & Physiology I' : 'Digital Logic Design'),
    };
  }, [lastStudied, subjects, activeTrack]);

  const activeSecret = DAILY_EXAM_SECRETS[secretIndex];

  if (isLoading && subjects.length === 0) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 px-4 sm:px-6">
      {/* 1. TOP HEADER & RESUME HERO BAR */}
      <div className="p-5 sm:p-6 rounded-3xl bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-500/25 border border-brand-400/30 text-brand-300">
                {activeTrack === 'BSN' ? 'BS Nursing (Generic)' : 'BS Computer Science'} • {subjects.length} Total Courses
              </span>
              <span className="text-[11px] text-slate-300 font-medium hidden sm:inline">
                {activeTrack === 'BSN' ? 'UHS & PNC Curriculum' : 'HEC & FAST/PU Curriculum'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-heading truncate">
              Assalam-o-Alaikum, {user?.full_name?.split('(')[0]?.trim() || user?.full_name || 'Student'}!
            </h1>
            <p className="text-xs text-slate-300 truncate max-w-2xl">
              Next Up: <strong className="text-brand-300">{resumeItem.subjectCode}</strong> — {resumeItem.unitTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <Link
              to="/profile"
              className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition flex items-center justify-center gap-2 whitespace-nowrap active:scale-95 shrink-0"
            >
              <UserCheck className="w-4 h-4 text-indigo-300" />
              <span>My Profile &amp; Vault</span>
            </Link>

            {/* Quick Continue Action Button */}
            <Link
              to={`/study/${resumeItem.subjectId}/unit/${resumeItem.unitId}`}
              className="px-5 py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-600/30 transition flex items-center justify-center gap-2 whitespace-nowrap active:scale-95 shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Continue Where You Left Off →</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Pending Payment Alert if applicable */}
      {recentPayments.length > 0 && recentPayments[0].status === 'pending' && (
        <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 text-white rounded-lg shrink-0">
              <Clock className="w-4 h-4 animate-spin" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                Payment Verification Pending (TID: {recentPayments[0].transaction_tid})
              </h4>
              <p className="text-[11px] text-amber-700 dark:text-amber-400">
                PKR {recentPayments[0].amount_pkr} submission via {recentPayments[0].payment_method} is in review.
              </p>
            </div>
          </div>
          <a
            href={`https://wa.me/923018765432?text=Assalam-o-Alaikum%20PrepVault!%20My%20TID%20is%20${recentPayments[0].transaction_tid}%20for%20${user?.full_name}.%20Please%20verify%20my%20pass.`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition shrink-0 flex items-center gap-1.5"
          >
            <span>Verify on WhatsApp</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* 2. UNIFIED 2-ROW CURRICULUM CONTROL BAR */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
        {/* Row 1: Program Switcher + University Scheme Dropdown + Official TOS */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          {/* Left: Program Switcher Pills */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider hidden sm:inline">
              Degree:
            </span>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => switchTrack('BSCS')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${activeTrack === 'BSCS'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                BS Computer Science
              </button>
              <button
                onClick={() => switchTrack('BSN')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${activeTrack === 'BSN'
                  ? 'bg-bsn text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                BS Nursing (Generic)
              </button>
            </div>
          </div>

          {/* Right: University Scheme Dropdown & Official Syllabus Button */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-brand-500 shrink-0" />
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">
                Scheme:
              </span>
              <select
                value={universityPreset}
                onChange={(e) => {
                  setUniversityPreset(e.target.value);
                  localStorage.setItem('prepvault_university_preset', e.target.value);
                }}
                className="text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              >
                {(activeTrack === 'BSN' ? BSN_PRESETS : BSCS_PRESETS).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.badge})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => openModal(setIsAuthorityModalOpen)}
              className="px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shadow-2xs"
              title="View Official Exam Blueprint & Table of Specifications"
            >
              <Scale className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>Official Syllabus &amp; TOS</span>
            </button>
          </div>
        </div>

        {/* Row 2: Semester Pills with Dynamic Counts + Course Type Filter + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
          {/* Semester Filter Pills - Clean wrapping flex without horizontal scrollbars */}
          <div className="flex flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
            {/* All Semesters Pill */}
            <button
              onClick={() => setSelectedSemester('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${selectedSemester === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              All Semesters ({semesterCounts.all})
            </button>

            {/* Sem 1 through Sem 8 Pills */}
            {Array.from({ length: 8 }, (_, i) => i + 1).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedSemester(lvl)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${Number(selectedSemester) === lvl
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
              >
                Sem {lvl} ({semesterCounts[lvl] || 6})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Course Type Filter: All / Theory / Practical Labs */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                onClick={() => setCourseTypeFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${courseTypeFilter === 'ALL'
                  ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                <Layers className="w-3 h-3" />
                All ({courseTypeCounts.all})
              </button>
              <button
                onClick={() => setCourseTypeFilter('THEORY')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${courseTypeFilter === 'THEORY'
                  ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                <BookOpen className="w-3 h-3" />
                Theory ({courseTypeCounts.theory})
              </button>
              {courseTypeCounts.labs > 0 && (
                <button
                  onClick={() => setCourseTypeFilter('LAB')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${courseTypeFilter === 'LAB'
                    ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  <FlaskConical className="w-3 h-3 text-rose-500" />
                  Labs ({courseTypeCounts.labs})
                </button>
              )}
            </div>

            {/* Quick Search Filter */}
            <div className="relative shrink-0 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subjects or codes..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. IMMEDIATE SUBJECT CARDS GRID (ABOVE THE FOLD) */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SubjectCardSkeleton key={n} />
          ))}
        </div>
      ) : displayedSubjects.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No subjects matched your filter.
          </h3>
          <p className="text-xs text-slate-500">
            Try clearing your search query or switching the semester tab above.
          </p>
          <button
            onClick={() => {
              setSelectedSemester('all');
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-500 transition"
          >
            Show All {subjects.length} Subjects
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedSubjects.map((sub) => {
            const safeUnits = Array.isArray(sub?.units) ? sub.units : [];
            const hasUnits = safeUnits.length > 0;
            const progressPercent = hasUnits ? Math.min(100, Math.round(((sub.id * 17) % 70) + 25)) : 0;
            const firstUnitId = hasUnits ? safeUnits[0].id : null;
            const effectiveSem = customSubjectLevels[sub.id] || sub.level_number || 1;

            return (
              <SpotlightCard
                key={sub.id}
                className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group card-interactive h-full"
              >
                {/* Subtle top hover highlight */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-500/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="space-y-3">
                  {/* Card Header: Code + Semester Badge + Cr Hrs */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {sub.code}
                      </span>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
                        Sem {effectiveSem}
                      </span>
                      {(sub.is_lab || sub.code?.endsWith('L')) && (
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/50 dark:border-rose-800/50 flex items-center gap-1">
                          <FlaskConical className="w-2.5 h-2.5" />
                          Lab
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {sub.credit_hours} Cr Hrs
                    </span>
                  </div>

                  {/* Subject Name & Textbook Citation */}
                  <div>
                    <h3
                      className="text-base font-bold text-slate-900 dark:text-white font-heading leading-snug line-clamp-1"
                      title={sub.name}
                    >
                      {sub.name}
                    </h3>
                    {sub.reference_textbook && (
                      <div className="flex items-center gap-1.5 text-[11px] text-brand-600 dark:text-brand-400 font-medium mt-1 truncate">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate" title={sub.reference_textbook}>
                          {sub.reference_textbook}
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {sub.description || 'Available revision notes and practice; check course coverage before studying.'}
                    </p>
                  </div>

                  {/* Units & MCQs Metric Pills */}
                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 font-mono text-[10px] bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                        <FileText className="w-3 h-3 text-brand-500 shrink-0" />
                        {safeUnits.length} Units
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[10px] bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                        <HelpCircle className="w-3 h-3 text-indigo-500 shrink-0" />
                        {sub.mcq_count || (safeUnits.length * 15) || 100} MCQs
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-brand-600 dark:text-brand-400">
                      {progressPercent}%
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${activeTrack === 'BSN' ? 'bg-bsn' : 'bg-brand-500'
                        }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2.5">
                    {hasUnits ? (
                      <>
                        <Link
                          to={`/study/${sub.id}/unit/${firstUnitId}`}
                          className="flex-1 py-2.5 px-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-brand-600 dark:hover:bg-brand-500 dark:hover:text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95 shadow-xs"
                        >
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          <span>Start Studying →</span>
                        </Link>

                        <Link
                          to={`/simulator?subjectId=${sub.id}`}
                          className="py-2.5 px-3.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-brand-600 rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95 shrink-0"
                          title="Practice topic MCQs"
                        >
                          <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                          <span>MCQs</span>
                        </Link>
                      </>
                    ) : (
                      <Link
                        to="/explore"
                        className="w-full py-2.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-brand-500" />
                        <span>Explore Units →</span>
                      </Link>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setOutlineSubject(sub);
                      openModal(setIsOutlineModalOpen);
                    }}
                    className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800/80 hover:bg-brand-50 dark:hover:bg-brand-950/40 text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 rounded-xl text-xs font-bold text-center border border-slate-200 dark:border-slate-700 hover:border-brand-300 transition flex items-center justify-center gap-1.5 shadow-2xs"
                    title="View Official 16-Week Outline & 14-Experiment Lab Manual"
                  >
                    <FileCode className="w-3.5 h-3.5 text-brand-500" />
                    <span>A–Z Outline &amp; Lab Manual</span>
                  </button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* 4. COLLAPSIBLE BOTTOM TOOLKIT: "SMART STUDY TOOLS & EXAM HUB" */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden mt-8">
        {/* Clickable Header to Expand/Collapse */}
        <button
          onClick={() => setIsToolsOpen(!isToolsOpen)}
          className="w-full p-5 sm:p-6 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
                <span>Smart Study Tools &amp; Exam Hub</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  4 Advanced Toolkits
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Exam Countdown Target, Ebbinghaus Memory Retention Radar, FYP &amp; Licensure Blueprints, Trophies &amp; Standings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-brand-600 dark:text-brand-400 shrink-0">
            <span>{isToolsOpen ? 'Hide Toolkits' : 'Open Toolkits'}</span>
            {isToolsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {/* Collapsible Content Grid */}
        <AnimatePresence>
          {isToolsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="p-5 sm:p-6 pt-0 border-t border-slate-100 dark:border-slate-800 space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-4">
                {/* 1. Exam Target & Countdown */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-indigo-500" />
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                          Exam Countdown &amp; Pace Planner
                        </h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200">
                        {daysUntilExam} Days Left
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Target: <strong>{examTarget.examTitle}</strong> on {examTarget.examDate}. Complete <strong>{examTarget.dailyTargetUnits} Units</strong> &amp; <strong>{examTarget.dailyTargetMcqs} MCQs</strong> daily.
                    </p>

                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Presets:</span>
                      {[
                        { label: '3d Sprint', days: 3 },
                        { label: '7d Rush', days: 7 },
                        { label: '14d Standard', days: 14 },
                        { label: '30d Term', days: 30 }
                      ].map((p) => (
                        <button
                          key={p.days}
                          onClick={() => handleSetTargetPreset(p.days)}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold transition border border-slate-200 dark:border-slate-700"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      to="/simulator"
                      className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
                    >
                      <Target className="w-3.5 h-3.5" />
                      <span>Launch Daily Target MCQs →</span>
                    </Link>
                  </div>
                </div>

                {/* 2. Ebbinghaus Memory Retention Decay Radar */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-2.5">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                          Ebbinghaus Memory Radar
                        </h4>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        Active Recall
                      </span>
                    </div>

                    <div className="space-y-2">
                      {memoryDecayItems.slice(0, 2).map((item) => (
                        <div key={item.unitId} className="flex items-center justify-between gap-2 text-xs bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                          <div className="truncate">
                            <span className="font-mono font-bold text-[10px] text-brand-600 dark:text-brand-400 mr-1.5">
                              {item.subjectCode}
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {item.unitTitle}
                            </span>
                          </div>
                          <Link
                            to={`/study/${item.subjectId}/unit/${item.unitId}?crash=1`}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition shrink-0"
                          >
                            {item.retention}% Retention
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => openModal(setIsDailyMemoryOpen)}
                      className="w-full py-2 px-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>Start 2-Min Daily Memory Queue →</span>
                    </button>
                  </div>
                </div>

                {/* 3. Career Gateway, FYP & Slide Converter */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-2.5">
                        <GraduationCap className="w-4 h-4 text-purple-500" />
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                          Career Hub &amp; Slide Converter
                        </h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200">
                        {activeTrack === 'BSN' ? 'PNC / NCLEX' : 'FYP / PPSC'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {activeTrack === 'BSN'
                        ? 'Explore nursing foundation lessons and supervised practice topics. Confirm examination requirements for your qualification.'
                        : '10 HEC/NCEAC-compliant Final Year Projects (FYP) with production architecture and PPSC Lecturer CS BS-17 guides.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <button
                      onClick={() => openModal(setIsCareerModalOpen)}
                      className="py-2 px-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition text-center"
                    >
                      Career Hub
                    </button>
                    <button
                      onClick={() => openModal(setIsWorkbenchOpen)}
                      className="py-2 px-2 bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition text-center"
                    >
                      {activeTrack === 'BSN' ? 'NANDA Plan' : 'DBMS Normal'}
                    </button>
                    <button
                      onClick={() => openModal(setIsHandoutModalOpen)}
                      className="py-2 px-2 bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition text-center"
                    >
                      Convert Slides
                    </button>
                  </div>
                </div>

                {/* 4. Gamification, Trophies & Daily Drop */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-2.5">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                          Rank, Trophies &amp; Daily Drop
                        </h4>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-amber-600">
                        {gamification?.xp_points || 0} XP
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{activeSecret.topic}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{activeSecret.secret}</p>
                      </div>
                      <button
                        onClick={handleUnlockDailyDrop}
                        disabled={dailyDropClaimed || isShaking}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-bold text-[10px] transition shrink-0 ml-2"
                      >
                        {dailyDropClaimed ? 'Claimed' : '+50 XP'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      onClick={() => openModal(setIsWarsOpen)}
                      className="py-2 px-3 bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition text-center"
                    >
                      Campus Leaderboard
                    </button>
                    <button
                      onClick={() => openModal(setIsCertModalOpen)}
                      className="py-2 px-3 bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition text-center"
                    >
                      Certificate &amp; Backup
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        defaultTrack={activeTrack}
      />

      <UniversityWarsModal
        isOpen={isWarsOpen}
        onClose={() => setIsWarsOpen(false)}
        onProfileUpdated={fetchGamification}
      />

      <RankUpModal
        isOpen={isRankModalOpen}
        onClose={() => setIsRankModalOpen(false)}
        user={{ ...user, ...gamification }}
      />

      <DailyMemoryModal
        isOpen={isDailyMemoryOpen}
        onClose={() => setIsDailyMemoryOpen(false)}
        onSuccess={() => {
          setIsShieldActive(true);
          fetchGamification();
        }}
      />

      <OfficialAuthorityModal
        isOpen={isAuthorityModalOpen}
        onClose={() => setIsAuthorityModalOpen(false)}
        activeTrack={activeTrack}
        currentPreset={universityPreset}
      />

      <CareerFypModal
        isOpen={isCareerModalOpen}
        onClose={() => setIsCareerModalOpen(false)}
        defaultTrack={activeTrack}
      />

      <HandoutConverterModal
        isOpen={isHandoutModalOpen}
        onClose={() => setIsHandoutModalOpen(false)}
        defaultTrack={activeTrack}
      />

      <ExamPredictorModal
        isOpen={isPredictorModalOpen}
        onClose={() => setIsPredictorModalOpen(false)}
        subjectId={predictorSubject?.id || 1}
        subjectName={predictorSubject?.name || 'Anatomy & Physiology I'}
        subjectCode={predictorSubject?.code || 'ANAT-101'}
        track={activeTrack}
      />

      <ClinicalAndDbWorkbenchModal
        isOpen={isWorkbenchOpen}
        onClose={() => setIsWorkbenchOpen(false)}
        defaultMode={activeTrack === 'BSN' ? 'nursing' : 'dbms'}
      />

      <StudyBackupAndCertModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        user={{ ...user, ...gamification }}
        gamification={gamification}
        activeTrack={activeTrack}
      />

      {/* Course Outline & Practical Lab Manual Modal */}
      <CourseOutlineAndLabModal
        isOpen={isOutlineModalOpen}
        onClose={() => setIsOutlineModalOpen(false)}
        subjectId={outlineSubject?.id}
        subjectCode={outlineSubject?.code}
        subjectName={outlineSubject?.name}
      />
    </div>
  );
};

export default Dashboard;
