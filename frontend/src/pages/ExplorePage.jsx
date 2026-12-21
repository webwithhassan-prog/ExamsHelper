import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { catalogAPI, studyAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen, Scale, FileSpreadsheet, Building2, Pin, FileText,
  HelpCircle, LayoutGrid, GitBranch, Search, CheckSquare,
  UserCheck, FlaskConical, Layers
} from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';
import OfficialAuthorityModal from '../components/OfficialAuthorityModal';
import CourseStudyPlan from '../components/CourseStudyPlan';
import SkillTreeRoadmap from '../components/SkillTreeRoadmap';
import SpotlightCard from '../components/SpotlightCard';
import CustomPaperBuilderModal from '../components/CustomPaperBuilderModal';
import SubjectCompendiumModal from '../components/SubjectCompendiumModal';
import CourseOutlineAndLabModal from '../components/CourseOutlineAndLabModal';
import { SubjectCardSkeleton } from '../components/Skeleton';
import { playSuccessChime } from '../utils/audioSynth';
import SyllabusNotice from '../components/SyllabusNotice';
import { savedSemester } from '../utils/syllabusChoice';

const BSN_PRESETS = [
  { id: 'UHS_BSN_COMPASS_2025', name: 'UHS COMPASS 2025', badge: '2025 scheme' },
];
const BSCS_PRESETS = [
  { id: 'PU_BSCS_SNAPSHOT_2026_11', name: 'PU published scheme — Nov 2026 snapshot', badge: 'Confirm batch' },
  { id: 'FAST_BSCS_TENTATIVE_2026_11', name: 'FAST published tentative plan', badge: 'Confirm campus / batch' },
];

export const ExplorePage = () => {
  const { user, activeTrack } = useAuth();
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTrackId = searchParams.get('trackId') ? Number(searchParams.get('trackId')) : activeTrack === 'BSN' ? 6 : 7;
  const initialLevel = searchParams.get('level') || (searchParams.get('trackId') ? null : savedSemester()) || 'all';

  const [tracks, setTracks] = useState([]);
  const [presetRegistry, setPresetRegistry] = useState({ BSN: BSN_PRESETS, BSCS: BSCS_PRESETS });
  const [selectedTrackId, setSelectedTrackId] = useState(initialTrackId);
  const [selectedLevel, setSelectedLevel] = useState(initialLevel); // 'all' or 1..8
  const [subjects, setSubjects] = useState([]);
  const [studyPlanSubject, setStudyPlanSubject] = useState(null);
  const [exploreView, setExploreView] = useState('grid'); // 'grid' | 'tree'
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPaperModalOpen, setIsPaperModalOpen] = useState(false);
  const [isCompendiumOpen, setIsCompendiumOpen] = useState(false);
  const [, setCompendiumData] = useState(null);
  const [, setSelectedCompendiumSubject] = useState(null);
  const [isOutlineModalOpen, setIsOutlineModalOpen] = useState(false);
  const [outlineSubject, setOutlineSubject] = useState(null);
  const [courseTypeFilter, setCourseTypeFilter] = useState('ALL'); // 'ALL' | 'THEORY' | 'LAB'
  const [isLoading, setIsLoading] = useState(true);

  // Smart Sort & Filter States
  const [sortBy, setSortBy] = useState('exam_priority');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pinned Subjects
  const [pinnedSubjectIds, setPinnedSubjectIds] = useState(() => {
    try {
      const saved = localStorage.getItem('prepvault_pinned_subjects');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // University Preset
  const [universityPreset, setUniversityPreset] = useState(() => {
    if (searchParams.get('curriculum')) return searchParams.get('curriculum');
    const saved = localStorage.getItem('prepvault_university_preset');
    return saved || BSCS_PRESETS[0].id;
  });
  const [isAuthorityModalOpen, setIsAuthorityModalOpen] = useState(false);
  const availablePresets = presetRegistry[selectedTrackId === 6 ? 'BSN' : selectedTrackId === 7 ? 'BSCS' : `TRACK_${selectedTrackId}`] || [];
  const effectivePreset = availablePresets.some(p => p.id === universityPreset) ? universityPreset : (availablePresets[0]?.id || '');

  // Prevent Modal Stacking
  const closeAllModals = useCallback(() => {
    setIsCheckoutOpen(false);
    setIsAuthorityModalOpen(false);
    setIsPaperModalOpen(false);
    setIsCompendiumOpen(false);
    setIsOutlineModalOpen(false);
    setStudyPlanSubject(null);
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

  const handleOpenCompendiumForSubject = async (sub) => {
    setSelectedCompendiumSubject(sub);
    openModal(setIsCompendiumOpen);
    try {
      const res = await studyAPI.getCompendium(sub.id);
      setCompendiumData(res.data);
    } catch (err) {
      console.error('Failed to load compendium:', err);
    }
  };

  const togglePin = (subjectId) => {
    let updated;
    if (pinnedSubjectIds.includes(subjectId)) {
      updated = pinnedSubjectIds.filter((id) => id !== subjectId);
    } else {
      updated = [subjectId, ...pinnedSubjectIds];
      playSuccessChime();
    }
    setPinnedSubjectIds(updated);
    localStorage.setItem('prepvault_pinned_subjects', JSON.stringify(updated));
  };

  // Load Tracks on mount
  useEffect(() => {
    const initData = async () => {
      try {
        const trackRes = await catalogAPI.getTracks().catch(() => ({ data: [] }));
        const trackData = Array.isArray(trackRes?.data) ? trackRes.data : [];
        setTracks(trackData);
        const presetRes = await catalogAPI.getUniversityPresets();
        setPresetRegistry(presetRes.data);

        if (categorySlug) {
          if (categorySlug.toLowerCase() === 'bsn') {
            setSelectedTrackId(6);
          } else if (categorySlug.toLowerCase() === 'bscs') {
            setSelectedTrackId(7);
          }
        }
      } catch (err) {
        console.error('Failed to load explorer tracks:', err);
      }
    };
    initData();
  }, [categorySlug]);

  // Load ALL Subjects for selected track so semesterCounts is always complete (never 0)
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setIsLoading(true);
        const params = {
          track_id: selectedTrackId,
        };
        if (effectivePreset) params.university_preset = effectivePreset;
        const res = await catalogAPI.getSubjects(params);
        setSubjects(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        console.error('Error fetching subjects:', err);
        setSubjects([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubjects();
  }, [selectedTrackId, effectivePreset]);

  // Dynamic Semester Counts computed across ALL subjects of the track
  const semesterCounts = useMemo(() => {
    const counts = { all: subjects.length };
    for (let i = 1; i <= 8; i++) counts[i] = 0;
    subjects.forEach((s) => {
      const sem = s.level_number || 1;
      if (counts[sem] !== undefined) counts[sem]++;
    });
    return counts;
  }, [subjects]);

  // Dynamic Course Type Counts (All / Theory / Dedicated Labs)
  const courseTypeCounts = useMemo(() => {
    let theory = 0;
    let labs = 0;
    subjects.forEach((s) => {
      if (s.is_lab || s.code?.endsWith('L')) {
        labs++;
      } else {
        theory++;
      }
    });
    return { all: subjects.length, theory, labs };
  }, [subjects]);

  const handleSelectTrack = (trackId) => {
    setSelectedTrackId(trackId);
    if (trackId === 6 || trackId === 7) setUniversityPreset((trackId === 6 ? BSN_PRESETS : BSCS_PRESETS)[0].id);
    setSelectedLevel('all');
    setSearchParams({ trackId: trackId.toString(), level: 'all' });
  };

  const handleSelectLevel = (lvl) => {
    setSelectedLevel(lvl);
    setSearchParams({ trackId: selectedTrackId.toString(), level: lvl.toString() });
  };

  // Filter and Sort Subjects
  const filteredAndSortedSubjects = useMemo(() => {
    let list = [...subjects];

    // 1. Filter by Semester / Level
    if (selectedLevel !== 'all') {
      const lvlNum = Number(selectedLevel);
      list = list.filter((s) => (s.level_number || 1) === lvlNum);
    }

    // 2. Filter by Course Type (All / Theory / Labs)
    if (courseTypeFilter === 'THEORY') {
      list = list.filter((s) => !s.is_lab && !s.code?.endsWith('L'));
    } else if (courseTypeFilter === 'LAB') {
      list = list.filter((s) => s.is_lab || s.code?.endsWith('L'));
    }

    // 3. Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.code?.toLowerCase().includes(q) ||
          (s.reference_textbook && s.reference_textbook.toLowerCase().includes(q)) ||
          (s.description && s.description.toLowerCase().includes(q))
      );
    }

    // 4. Filter by Status Pill
    if (filterStatus === 'pinned') {
      list = list.filter((s) => pinnedSubjectIds.includes(s.id));
    } else if (filterStatus === 'major') {
      list = list.filter((s) => (s.credit_hours || 0) >= 3);
    }

    // 4. Sort: Pinned first, then by selected option
    list.sort((a, b) => {
      const isPinnedA = pinnedSubjectIds.includes(a.id);
      const isPinnedB = pinnedSubjectIds.includes(b.id);
      if (isPinnedA !== isPinnedB) {
        return isPinnedA ? -1 : 1;
      }

      switch (sortBy) {
        case 'exam_priority':
          if ((b.is_high_demand || 0) !== (a.is_high_demand || 0)) {
            return (b.is_high_demand ? 1 : 0) - (a.is_high_demand ? 1 : 0);
          }
          return (b.credit_hours || 0) - (a.credit_hours || 0);
        case 'credit_hours':
          return (b.credit_hours || 0) - (a.credit_hours || 0);
        case 'name_asc':
          return (a.code || a.name || '').localeCompare(b.code || b.name || '');
        default:
          return (a.level_number || 1) - (b.level_number || 1);
      }
    });

    return list;
  }, [subjects, selectedLevel, searchQuery, filterStatus, sortBy, pinnedSubjectIds, courseTypeFilter]);

  const activeTrackTitle = useMemo(() => {
    if (selectedTrackId === 7) return 'BS Computer Science';
    if (selectedTrackId === 6) return 'BS Nursing Generic';
    if (selectedTrackId === 4) return 'MDCAT Medical Entry Test';
    if (selectedTrackId === 5) return 'NUST NET Engineering';
    return 'Higher Secondary / College';
  }, [selectedTrackId]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 px-4 sm:px-6">
      {/* Slim 1-Line Student Welcome & Profile Link */}
      <div className="p-3.5 px-5 rounded-2xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shadow-sm border border-slate-800">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-bold text-slate-200">
            Assalam-o-Alaikum, {user?.full_name?.split(' ')[0] || 'Student'}!
          </span>
          <span className="text-slate-600 hidden sm:inline">•</span>
          <span className="text-indigo-300 font-medium hidden sm:inline">
            Active Study Area: <strong className="text-white">{activeTrackTitle}</strong>
          </span>
          <span className="text-slate-600 hidden md:inline">•</span>
          <span className="text-emerald-400 font-mono hidden md:inline">
            {subjects.length} Authentic Courses Available
          </span>
        </div>

        <Link
          to="/profile"
          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs shrink-0"
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>My Profile &amp; Progress Vault &rarr;</span>
        </Link>
      </div>

      <SyllabusNotice trackId={selectedTrackId} />

      {/* Clean 2-Step Wrapping Curriculum Selector Card (ZERO HORIZONTAL SCROLLBARS) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        {/* Step 1: Program Selector Pills (Wrapping Flex) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider mr-1">
            Program:
          </span>
          {[
            { id: 7, label: 'BS Computer Science', badge: 'PU FCIT & HEC' },
            { id: 6, label: 'BS Nursing Generic', badge: 'PNC & UHS' },
            { id: 4, label: 'MDCAT Medical Entry Test', badge: 'PMDC Syllabus' },
            { id: 5, label: 'NUST NET Engineering', badge: 'NET' },
            { id: 1, label: 'FBISE HSSC Medical', badge: '2024 scheme' },
            { id: 2, label: 'FBISE HSSC Engineering / CS', badge: '2024 scheme' },
            { id: 3, label: 'FBISE SSC Science', badge: '2024 scheme' },
            { id: 8, label: 'PNC Nursing Foundations', badge: 'Supplementary' },
          ].map((item) => {
            const isSelected = selectedTrackId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTrack(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-2xs ${isSelected
                  ? item.id === 6
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-500/30'
                    : 'bg-indigo-600 text-white ring-2 ring-indigo-500/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-800'
                  }`}
              >
                <span>{item.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Step 2: University Scheme + Semester Filter Grid (Wrapping Flex) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          {/* Semester Filter Grid (Sem 1 to 8, Each Showing Exact (6) Courses) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => handleSelectLevel('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${selectedLevel === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              All Semesters ({semesterCounts.all})
            </button>

            {(selectedTrackId === 6 || selectedTrackId === 7 ? [1, 2, 3, 4, 5, 6, 7, 8] : selectedTrackId <= 3 ? [1, 2] : [1]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => handleSelectLevel(lvl)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition ${Number(selectedLevel) === lvl
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
              >
                {selectedTrackId <= 3 ? 'Part' : selectedTrackId <= 5 ? 'Stage' : 'Sem'} {lvl} ({semesterCounts[lvl] || 0})
              </button>
            ))}
          </div>

          {/* Scheme Selector Dropdown & Authority Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {availablePresets.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">
                  Scheme:
                </span>
                <select
                  value={effectivePreset}
                  onChange={(e) => {
                    setUniversityPreset(e.target.value);
                    localStorage.setItem('prepvault_university_preset', e.target.value);
                  }}
                  className="text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  {availablePresets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.badge})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={() => openModal(setIsAuthorityModalOpen)}
              className="px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
            >
              <Scale className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>Syllabus &amp; TOS</span>
            </button>

            <button
              onClick={() => openModal(setIsPaperModalOpen)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>Paper Generator</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Sub-Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search course code (DC-121L, CC-111, FON-101) or title..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {/* Course Type Filter: All / Theory / Practical Labs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              onClick={() => setCourseTypeFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${courseTypeFilter === 'ALL'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
            >
              <Layers className="w-3 h-3" />
              All ({courseTypeCounts.all})
            </button>
            <button
              onClick={() => setCourseTypeFilter('THEORY')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${courseTypeFilter === 'THEORY'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs'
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

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterStatus(filterStatus === 'pinned' ? 'all' : 'pinned')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${filterStatus === 'pinned'
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                }`}
            >
              <Pin className="w-3 h-3" />
              <span>Pinned ({pinnedSubjectIds.length})</span>
            </button>

            <button
              onClick={() => setExploreView(exploreView === 'grid' ? 'tree' : 'grid')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 flex items-center gap-1.5 transition"
            >
              {exploreView === 'grid' ? <GitBranch className="w-3 h-3" /> : <LayoutGrid className="w-3 h-3" />}
              <span>{exploreView === 'grid' ? 'Skill Tree' : 'Card Grid'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Subjects Catalog (Above the Fold) */}
      {exploreView === 'tree' ? (
        <SkillTreeRoadmap subjects={filteredAndSortedSubjects} activeTrack={selectedTrackId === 6 ? 'BSN' : 'BSCS'} />
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SubjectCardSkeleton key={n} />
          ))}
        </div>
      ) : filteredAndSortedSubjects.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No published subjects available for this selection.
          </h3>
          <p className="text-xs text-slate-500">
            Try another filter. Unverified curricula remain unavailable while their sources and material are reviewed.
          </p>
          <button
            onClick={() => {
              setSelectedLevel('all');
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition"
          >
            Show All Subjects
          </button>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAndSortedSubjects.map((sub) => {
              const safeUnits = Array.isArray(sub?.units) ? sub.units : [];
              const hasUnits = safeUnits.length > 0;
              const progressPercent = hasUnits ? Math.round(safeUnits.filter(u => u.is_completed).length / safeUnits.length * 100) : 0;
              const firstUnitId = hasUnits ? safeUnits[0].id : null;
              const isPinned = pinnedSubjectIds.includes(sub.id);
              const effectiveSem = sub.level_number || 1;

              return (
                <SpotlightCard
                  key={sub.id}
                  layout
                  className={`relative overflow-hidden bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group card-interactive h-full ${isPinned
                    ? 'border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'border-slate-200/90 dark:border-slate-800'
                    }`}
                >
                  <div className="space-y-3">
                    {/* Header: Code + Semester Badge + Cr Hrs + Pin */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {sub.code}
                        </span>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
                          {selectedTrackId <= 3 ? 'Part' : selectedTrackId <= 5 ? 'Stage' : 'Sem'} {effectiveSem}
                        </span>
                        {(sub.is_lab || sub.code?.endsWith('L')) && (
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/50 dark:border-rose-800/50 flex items-center gap-1">
                            <FlaskConical className="w-2.5 h-2.5" />
                            Lab
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400 font-mono">
                          {sub.credit_hours > 0 ? `${sub.credit_hours} Cr Hrs` : '—'}
                        </span>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            togglePin(sub.id);
                          }}
                          className={`p-1 rounded-lg border transition ${isPinned
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-950 dark:border-indigo-800 dark:text-indigo-300'
                            : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          title={isPinned ? 'Unpin course' : 'Pin course'}
                        >
                          <Pin className={`w-3.5 h-3.5 transition-transform ${isPinned ? 'rotate-45' : ''}`} />
                        </button>
                      </div>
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
                        <div className="flex items-center gap-1.5 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-1 truncate">
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate" title={sub.reference_textbook}>
                            {sub.reference_textbook}
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                        {sub.description || 'Source-linked syllabus. Material availability is shown below.'}
                      </p>
                    </div>

                    {/* Units & MCQs Metric Pills */}
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 font-mono text-[10px] bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                          <FileText className="w-3 h-3 text-indigo-500 shrink-0" />
                          {safeUnits.length} Units
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[10px] bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                          <HelpCircle className="w-3 h-3 text-indigo-500 shrink-0" />
                          {sub.mcq_count ?? 0} MCQs
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        {progressPercent}%
                      </span>
                    </div>

                    {/* Progress Line */}
                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 bg-indigo-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Strictly 2 Clean Action Buttons */}
                  {/* Action Buttons */}
                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {hasUnits ? (
                        <>
                          <Link
                            to={`/study/${sub.id}/unit/${firstUnitId}`}
                            className="flex-1 py-2.5 px-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-indigo-600 dark:hover:bg-indigo-500 dark:hover:text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95 shadow-xs"
                          >
                            <BookOpen className="w-3.5 h-3.5 shrink-0" />
                            <span>Open Course &amp; Notes &rarr;</span>
                          </Link>

                          <Link
                            to={`/simulator?subjectId=${sub.id}`}
                            className="py-2.5 px-3.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-indigo-600 rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95 shrink-0"
                            title="Practice MCQs"
                          >
                            <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                            <span>MCQs</span>
                          </Link>
                        </>
                      ) : (
                        <div className="w-full py-2 bg-slate-50 dark:bg-slate-800 text-slate-400 text-xs text-center rounded-xl font-medium">
                          Study material awaiting review
                        </div>
                      )}
                    </div>

                    {hasUnits && (
                      <details className="text-sm">
                        <summary className="min-h-11 flex items-center cursor-pointer font-semibold text-slate-700 dark:text-slate-300">See all units</summary>
                        <ul className="space-y-1">
                          {safeUnits.map(u => (
                            <li key={u.id}>
                              <Link to={`/study/${sub.id}/unit/${u.id}`} className="min-h-11 flex items-center justify-between gap-3 text-slate-700 dark:text-slate-300 hover:text-indigo-600">
                                <span>{u.unit_number}. {u.title}</span>
                                <span className={`shrink-0 text-xs font-bold ${u.is_free_preview ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>{u.is_free_preview ? 'Free' : 'Pass'}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}

                    <button onClick={() => { closeAllModals(); setStudyPlanSubject(sub); }} className="w-full rounded-xl border border-indigo-200 py-2 text-sm font-semibold text-indigo-600 dark:text-indigo-300">Study plan, textbooks &amp; official assessments</button>
                    <p className="text-xs text-slate-500">{sub.curriculum_version}</p>
                    <p className="text-xs text-amber-700 dark:text-amber-300">{sub.coverage_note}</p>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </AnimatePresence>
      )}

      {/* Official Syllabus & Authority Modal */}
      {studyPlanSubject && <CourseStudyPlan subject={studyPlanSubject} onClose={() => setStudyPlanSubject(null)} />}
      <OfficialAuthorityModal
        isOpen={isAuthorityModalOpen}
        onClose={() => setIsAuthorityModalOpen(false)}
        activeTrack={selectedTrackId === 6 ? 'BSN' : 'BSCS'}
        currentPreset={universityPreset}
      />

      {/* Custom Paper Builder Modal */}
      <CustomPaperBuilderModal
        isOpen={isPaperModalOpen}
        onClose={() => setIsPaperModalOpen(false)}
        subjects={subjects}
      />

      {/* Subject Compendium Modal */}
      <SubjectCompendiumModal
        isOpen={isCompendiumOpen}
        onClose={() => setIsCompendiumOpen(false)}
      />

      {/* Course Outline & Practical Lab Manual Modal */}
      <CourseOutlineAndLabModal
        isOpen={isOutlineModalOpen}
        onClose={() => setIsOutlineModalOpen(false)}
        subjectId={outlineSubject?.id}
        subjectCode={outlineSubject?.code}
        subjectName={outlineSubject?.name}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        activeTrack={selectedTrackId === 6 ? 'BSN' : 'BSCS'}
      />
    </div>
  );
};

export default ExplorePage;
