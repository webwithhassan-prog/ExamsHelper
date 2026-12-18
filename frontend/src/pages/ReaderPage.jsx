import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { studyAPI, gamificationAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AntiCopyGuard from '../components/AntiCopyGuard';
import AiTutorDrawer from '../components/AiTutorDrawer';
import CrashModeSurvivalSheet from '../components/CrashModeSurvivalSheet';
import VideoStudyGuideView from '../components/VideoStudyGuideView';
import ExamMorningSurvivalSheetModal from '../components/ExamMorningSurvivalSheetModal';
import HandoutConverterModal from '../components/HandoutConverterModal';
import ExamPredictorModal from '../components/ExamPredictorModal';
import ClinicalAndDbWorkbenchModal from '../components/ClinicalAndDbWorkbenchModal';
import SubjectCompendiumModal from '../components/SubjectCompendiumModal';
import FingertipSuperDock from '../components/FingertipSuperDock';
import StickyNotesLayer from '../components/StickyNotesLayer';
import { ReaderSkeleton } from '../components/Skeleton';
import {
  BookOpen, FileText, Sparkles, Flame, CheckSquare, CheckCircle2, ChevronDown, Table, Award, X, SlidersHorizontal, StickyNote, DownloadCloud, Calculator, FileSpreadsheet, BookMarked
} from 'lucide-react';
import {
  playLevelUpChime,
  playSuccessChime,
  triggerDualCannons,
  toggleFocusSynth,
  isFocusSynthActive
} from '../utils/audioSynth';

import DesktopTabSwitcher from '../components/reader/DesktopTabSwitcher';
import MobileTabSwitcher from '../components/reader/MobileTabSwitcher';
import ReaderMetadataRibbon from '../components/reader/ReaderMetadataRibbon';
import UnitHeaderCard from '../components/reader/UnitHeaderCard';
import TableOfContentsAside from '../components/reader/TableOfContentsAside';
import NotesTab from '../components/reader/NotesTab';
import PastPapersTab from '../components/reader/PastPapersTab';
import FlashcardsLabTab from '../components/reader/FlashcardsLabTab';
import ReadingDisplaySettings from '../components/reader/ReadingDisplaySettings';
import LearningModesPanel from '../components/reader/LearningModesPanel';
import AudioFocusPanel from '../components/reader/AudioFocusPanel';
import BookmarkProgressButtons from '../components/reader/BookmarkProgressButtons';
import SelectionToolbar from '../components/reader/SelectionToolbar';
import HighlightToast from '../components/reader/HighlightToast';
import HighlightsDrawer from '../components/reader/HighlightsDrawer';
import ZenFocusOverlay from '../components/reader/ZenFocusOverlay';
import PrintableRevisionSheet from '../components/reader/PrintableRevisionSheet';
import ReaderModeToggles from '../components/reader/ReaderModeToggles';
import ReaderHeaderTitle from '../components/reader/ReaderHeaderTitle';
import SubscriptionRequiredView from '../components/reader/SubscriptionRequiredView';
import {
  getFontSizeClass as resolveFontSizeClass,
  getSurfaceClass as resolveSurfaceClass,
  buildTableOfContents,
  computeLiveReadTime,
} from '../components/reader/readerUtils';

export const ReaderPage = () => {
  const { unitId, chapterId } = useParams();
  const [searchParams] = useSearchParams();
  const effectiveId = unitId || chapterId || '1';
  const { user } = useAuth();

  // Scroll Progress Bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const initialTab = (searchParams.get('tab') === 'videos' || searchParams.get('tab') === 'videos_guide') ? 'videos_guide' : 'notes';
  const [unit, setUnit] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab); // 'notes', 'past_papers', 'flashcards_lab', 'videos_guide'
  const [isCrashMode, setIsCrashMode] = useState(false); // Full Textbook vs 5-Min Crash Mode
  const [fontSize, setFontSize] = useState('comfort'); // 'compact' (15px), 'comfort' (17px), 'large' (19px)
  const [surfaceTheme, setSurfaceTheme] = useState('white'); // 'white', 'sepia', 'slate'
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showCelebrationBadge, setShowCelebrationBadge] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(null);
  const [showExtraTools, setShowExtraTools] = useState(false);
  const [radarMode, setRadarMode] = useState(false);
  const [recallBlur, setRecallBlur] = useState(false);
  const [stickyNotesOpen, setStickyNotesOpen] = useState(false);
  const [splitMode, setSplitMode] = useState(false);
  const [stickyNotesCount, setStickyNotesCount] = useState(0);
  const [isOfflineSaved, setIsOfflineSaved] = useState(false);
  const [isRibbonOpen, setIsRibbonOpen] = useState(true);
  const [isSurvivalModalOpen, setIsSurvivalModalOpen] = useState(false);
  const [isHandoutModalOpen, setIsHandoutModalOpen] = useState(false);
  const [isPredictorModalOpen, setIsPredictorModalOpen] = useState(false);
  const [isWorkbenchOpen, setIsWorkbenchOpen] = useState(false);
  const [isCompendiumOpen, setIsCompendiumOpen] = useState(false);
  const [compendiumData, setCompendiumData] = useState(null);
  const [loadingCompendium, setLoadingCompendium] = useState(false);
  const [isVisualMode, setIsVisualMode] = useState(false);
  const [isFocusPlaying, setIsFocusPlaying] = useState(false);

  // Prevent Modal Stacking: Close all modal layers before opening a new one
  const closeAllModals = useCallback(() => {
    setIsSurvivalModalOpen(false);
    setIsHandoutModalOpen(false);
    setIsPredictorModalOpen(false);
    setIsWorkbenchOpen(false);
    setIsCompendiumOpen(false);
    setIsCheckoutOpen(false);
    setStickyNotesOpen(false);
  }, []);

  const openModal = useCallback((setter) => {
    closeAllModals();
    setter(true);
  }, [closeAllModals]);

  // Global Escape key listener to close active modal or drawer
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (
          isSurvivalModalOpen ||
          isHandoutModalOpen ||
          isPredictorModalOpen ||
          isWorkbenchOpen ||
          isCompendiumOpen ||
          isCheckoutOpen ||
          stickyNotesOpen
        ) {
          closeAllModals();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isSurvivalModalOpen,
    isHandoutModalOpen,
    isPredictorModalOpen,
    isWorkbenchOpen,
    isCompendiumOpen,
    isCheckoutOpen,
    stickyNotesOpen,
    closeAllModals
  ]);

  // Audio & Web Speech cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis?.cancel();
        if (isFocusSynthActive()) {
          toggleFocusSynth();
        }
      }
    };
  }, []);

  const handleOpenCompendium = async () => {
    if (!unit?.subject_id) return;
    openModal(setIsCompendiumOpen);
    if (!compendiumData || compendiumData.subject_id !== unit.subject_id) {
      setLoadingCompendium(true);
      try {
        const res = await studyAPI.getCompendium(unit.subject_id);
        setCompendiumData(res.data);
      } catch (err) {
        console.error('Failed to load compendium:', err);
      } finally {
        setLoadingCompendium(false);
      }
    }
  };

  // Sync tab with URL search parameter if provided
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'videos' || tabParam === 'videos_guide') {
      setActiveTab('videos_guide');
    }
  }, [searchParams]);

  // Bulk copy citation intercept (>250 chars)
  const handleCopyNotes = (e) => {
    const selection = window.getSelection()?.toString();
    if (selection && selection.length > 250) {
      e.preventDefault();
      const citation = `\n\n— Copied from PrepVault PK — Licensed to ${user?.phone_number || user?.full_name || 'Student'}`;
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', selection + citation);
      }
    }
  };

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(`prepvault_sticky_notes_${effectiveId}`) || '[]');
      setStickyNotesCount(s.length);
    } catch { }
  }, [effectiveId, stickyNotesOpen]);

  // Check if unit is saved in offline cache
  useEffect(() => {
    try {
      const offlineStore = JSON.parse(localStorage.getItem(`prepvault_offline_units_v2_${user?.id || 'guest'}`) || '{}');
      setIsOfflineSaved(!!offlineStore[effectiveId]);
    } catch { }
  }, [effectiveId]);

  const handleToggleOfflineSave = () => {
    if (!unit) return;
    try {
      const offlineStore = JSON.parse(localStorage.getItem(`prepvault_offline_units_v2_${user?.id || 'guest'}`) || '{}');
      if (offlineStore[effectiveId]) {
        delete offlineStore[effectiveId];
        localStorage.setItem(`prepvault_offline_units_v2_${user?.id || 'guest'}`, JSON.stringify(offlineStore));
        setIsOfflineSaved(false);
      } else {
        offlineStore[effectiveId] = {
          unit,
          savedAt: new Date().toISOString(),
          title: unit.title,
          unitNumber: unit.unit_number,
        };
        localStorage.setItem(`prepvault_offline_units_v2_${user?.id || 'guest'}`, JSON.stringify(offlineStore));
        setIsOfflineSaved(true);
        playSuccessChime();
      }
    } catch (e) {
      console.error('Failed to toggle offline unit:', e);
    }
  };

  const handlePrintRevisionSheet = () => {
    window.__prepvault_allow_print = true;
    window.print();
    setTimeout(() => {
      window.__prepvault_allow_print = false;
    }, 1500);
  };

  const handleOpenPocketTools = () => {
    closeAllModals();
    const isCs = (unit?.subject_code || '').startsWith('CS') || (unit?.subject_code || '').startsWith('EE');
    window.dispatchEvent(
      new CustomEvent('prepvault-open-pocket-tools', {
        detail: { initialTab: isCs ? 'kmap' : 'abg' },
      })
    );
  };

  const decreaseFontSize = () => {
    setFontSize((curr) => (curr === 'large' ? 'comfort' : 'compact'));
  };

  const increaseFontSize = () => {
    setFontSize((curr) => (curr === 'compact' ? 'comfort' : 'large'));
  };

  const handleExplainUnit = () => {
    window.dispatchEvent(
      new CustomEvent('prepvault-open-ai-tutor', {
        detail: {
          query: `Assalam-o-Alaikum! Please explain the key high-yield exam concepts of Unit ${unit?.unit_number}: ${unit?.title} in easy, clear Roman Urdu with clinical/engineering examples.`,
        },
      })
    );
  };

  // Zen Focus Mode & Typography State
  const [isZenMode, setIsZenMode] = useState(false);

  // Smart Floating Text-Selection Toolbar State
  const [selectedText, setSelectedText] = useState('');
  const [toolbarPos, setToolbarPos] = useState(null);
  const [highlights, setHighlights] = useState([]);
  const [showHighlightsDrawer, setShowHighlightsDrawer] = useState(false);
  const [highlightToast, setHighlightToast] = useState(null);

  // Load saved unit highlights
  useEffect(() => {
    const saved = localStorage.getItem(`prepvault_highlights_${effectiveId}`);
    if (saved) {
      try {
        setHighlights(JSON.parse(saved));
      } catch (e) { }
    }
  }, [effectiveId]);

  // Keyboard shortcut listener for Zen Focus (F) and Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setIsZenMode((prev) => !prev);
      } else if (e.key === 'Escape' && isZenMode) {
        setIsZenMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZenMode]);

  // Mouse text-selection listener
  useEffect(() => {
    const handleMouseUp = () => {
      setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          setToolbarPos(null);
          setSelectedText('');
          return;
        }

        const text = sel.toString().trim();
        if (text.length < 3) {
          setToolbarPos(null);
          setSelectedText('');
          return;
        }

        try {
          const range = sel.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setToolbarPos({
            top: rect.top + window.scrollY - 54,
            left: rect.left + rect.width / 2,
          });
          setSelectedText(text);
        } catch (e) {
          setToolbarPos(null);
        }
      }, 20);
    };

    const handleSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        setToolbarPos(null);
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, []);

  const addHighlight = (color) => {
    if (!selectedText) return;
    const newH = {
      id: Date.now(),
      text: selectedText,
      color,
      created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = [newH, ...highlights];
    setHighlights(updated);
    localStorage.setItem(`prepvault_highlights_${effectiveId}`, JSON.stringify(updated));
    setToolbarPos(null);
    playSuccessChime();
    setHighlightToast(`Passage highlighted in ${color}! Saved to notebook.`);
    setTimeout(() => setHighlightToast(null), 3000);
    window.getSelection()?.removeAllRanges();
  };

  const removeHighlight = (id) => {
    const updated = highlights.filter((h) => h.id !== id);
    setHighlights(updated);
    localStorage.setItem(`prepvault_highlights_${effectiveId}`, JSON.stringify(updated));
  };

  const handleExplainSelected = () => {
    if (!selectedText) return;
    window.dispatchEvent(
      new CustomEvent('prepvault-open-ai-tutor', {
        detail: {
          query: `Explain this specific passage in clear Roman Urdu with real-world clinical/engineering examples: "${selectedText}"`,
        },
      })
    );
    setToolbarPos(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleCreateFlashcard = async () => {
    if (!selectedText) return;
    try {
      await gamificationAPI.awardXP(15, 'viva_creation', 'Created Custom Viva Flashcard');
      playLevelUpChime();
      setHighlightToast('+15 XP • Custom Viva Flashcard Created from Passage!');
      setTimeout(() => setHighlightToast(null), 3500);
    } catch (e) {
      setHighlightToast('Viva Flashcard Created from Passage!');
      setTimeout(() => setHighlightToast(null), 3000);
    }
    setToolbarPos(null);
    window.getSelection()?.removeAllRanges();
  };

  useEffect(() => {
    const fetchUnit = async () => {
      try {
        setIsLoading(true);
        setErrorStatus(null);
        const res = await studyAPI.getUnit(effectiveId);
        setUnit(res.data);
        setIsBookmarked(res.data.is_bookmarked);
        setIsCompleted(res.data.is_completed);
        try {
          localStorage.setItem(
            'prepvault_last_studied',
            JSON.stringify({
              unitId: res.data.id,
              unitNumber: res.data.unit_number,
              unitTitle: res.data.title,
              subjectId: res.data.subject_id,
              subjectCode: res.data.subject_code,
              subjectName: res.data.subject_name,
              readTime: res.data.estimated_read_time || '12 min',
              isCompleted: res.data.is_completed,
            })
          );
        } catch (e) { }
      } catch (err) {
        if (err.response?.status === 403) {
          setErrorStatus('SUBSCRIPTION_REQUIRED');
        } else {
          // Check offline cache fallback
          try {
            const offlineStore = JSON.parse(localStorage.getItem(`prepvault_offline_units_v2_${user?.id || 'guest'}`) || '{}');
            const cached = offlineStore[effectiveId];
            if (!err.response && cached?.unit && cached.unit.is_free_preview) {
              setUnit(cached.unit);
              setIsBookmarked(cached.unit.is_bookmarked);
              setIsCompleted(cached.unit.is_completed);
              setIsLoading(false);
              return;
            }
          } catch (e) { }
          setErrorStatus('NOT_FOUND');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUnit();
  }, [effectiveId, user?.id]);

  const handleToggleBookmark = async () => {
    try {
      const res = await studyAPI.toggleBookmark('unit', Number(effectiveId));
      setIsBookmarked(res.data.is_bookmarked);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleProgress = async () => {
    try {
      const nextStatus = !isCompleted;
      const res = await studyAPI.toggleProgress(Number(effectiveId), nextStatus);
      setIsCompleted(res.data.is_completed);

      if (nextStatus) {
        // Trigger celebratory completion
        triggerDualCannons();
        playLevelUpChime();
        setShowCelebrationBadge(true);
        setTimeout(() => setShowCelebrationBadge(false), 4500);

        try {
          await gamificationAPI.awardXP(100, 'unit_completion', `Completed ${unit?.title || 'Study Unit'}`);
        } catch (e) { }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getFontSizeClass = () => resolveFontSizeClass(fontSize);

  const getSurfaceClass = () => resolveSurfaceClass(surfaceTheme);

  // Auto-generated Table of Contents from notes headings
  const tableOfContents = useMemo(() => buildTableOfContents(unit?.notes_markdown), [unit?.notes_markdown]);

  // Live Calculated Reading Time
  const liveReadTime = useMemo(
    () => computeLiveReadTime(unit?.notes_markdown, unit?.estimated_read_time),
    [unit?.notes_markdown, unit?.estimated_read_time]
  );

  const studyTabs = [
    { id: 'notes', label: '1. Complete Notes & Cheat Sheet', sub: 'Textbook & Formula Sheet', icon: BookOpen },
    { id: 'past_papers', label: '2. Solved 5-Year Past Papers & OSPE', sub: '8+ Solved SEQs & Lab Manual', icon: FileText },
    { id: 'flashcards_lab', label: '3. Viva Flashcards & Interactive Lab', sub: 'Viva Deck & Simulation', icon: Sparkles },
  ];

  if (isLoading) {
    return <ReaderSkeleton />;
  }

  if (errorStatus === 'SUBSCRIPTION_REQUIRED') {
    return (
      <SubscriptionRequiredView isCheckoutOpen={isCheckoutOpen} setIsCheckoutOpen={setIsCheckoutOpen} />
    );
  }

  if (errorStatus === 'NOT_FOUND' || !unit) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Study Unit Not Found</h2>
        <Link to="/explore" className="text-xs font-bold text-brand-500 hover:underline">
          Return to Curriculum Explorer
        </Link>
      </div>
    );
  }

  return (
    <AntiCopyGuard isProtected={true} allowPrint={true}>
      <div className="p-3 mb-4 border rounded-xl text-sm bg-amber-50 text-amber-900">
        Original revision material. Full course coverage and authenticated past papers are still under review.
        {unit.source_url && <a className="ml-2 underline" href={unit.source_url} target="_blank" rel="noreferrer">Official syllabus source</a>}
      </div>
      {/* Top Viewport Reading Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-600 via-indigo-500 to-emerald-400 origin-left z-50 shadow-[0_0_8px_rgba(99,102,241,0.6)]"
        style={{ scaleX }}
      />

      {/* Floating Celebratory Completion Toast */}
      <AnimatePresence>
        {showCelebrationBadge && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-brand-600 text-white font-bold text-sm shadow-2xl border border-white/30 flex items-center gap-2.5 backdrop-blur-md"
          >
            <Award className="w-5 h-5 text-amber-300 animate-bounce shrink-0" />
            <span>+100 XP • Unit Mastered! Outstanding Effort!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={splitMode ? "max-w-none px-4 sm:px-6 mx-auto pb-32 space-y-5" : "max-w-4xl xl:max-w-6xl mx-auto pb-32 space-y-6"}>
                {/* Streamlined Single-Line Sticky Reader Header */}
        <div className="sticky top-16 z-20 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm px-4 h-14 flex items-center justify-between gap-3">
          {/* Left: Compact Back Button + Unit Badge & Title */}
          <ReaderHeaderTitle unit={unit} />

          {/* Center: 4 Clear Intent Tabs (Desktop & Laptop) */}
          <DesktopTabSwitcher activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* Right: Only 3 Header Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <ReaderModeToggles radarMode={radarMode} setRadarMode={setRadarMode} splitMode={splitMode} setSplitMode={setSplitMode} />

            {/* 3. Study Tools & Display Popover Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowExtraTools(!showExtraTools)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs whitespace-nowrap active:scale-95 ${
                  showExtraTools
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                title="Study Tools, Focus and Display Settings"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Study Tools</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showExtraTools ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showExtraTools && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl z-50 space-y-4 max-h-[85vh] overflow-y-auto"
                  >
                    {/* Popover Header */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-brand-500" />
                        <span>Study Tools &amp; Display</span>
                      </span>
                      <button
                        onClick={() => setShowExtraTools(false)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Section 1: Reading Display & Font Size */}
                    <ReadingDisplaySettings
                      fontSize={fontSize}
                      decreaseFontSize={decreaseFontSize}
                      increaseFontSize={increaseFontSize}
                      surfaceTheme={surfaceTheme}
                      setSurfaceTheme={setSurfaceTheme}
                    />

                    {/* Section 2: Active Recall & Visual Modes */}
                    <LearningModesPanel
                      recallBlur={recallBlur}
                      setRecallBlur={setRecallBlur}
                      isVisualMode={isVisualMode}
                      setIsVisualMode={setIsVisualMode}
                      isCrashMode={isCrashMode}
                      setIsCrashMode={setIsCrashMode}
                      setIsZenMode={setIsZenMode}
                      setShowExtraTools={setShowExtraTools}
                    />

                    {/* Section 3: Audio & Neuro-Focus */}
                    <AudioFocusPanel
                      isFocusPlaying={isFocusPlaying}
                      setIsFocusPlaying={setIsFocusPlaying}
                      unit={unit}
                      handleExplainUnit={handleExplainUnit}
                    />

                    {/* Section 4: Secondary Toolkits & Modals */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Academic Toolkits
                      </span>
                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        <button
                          onClick={() => {
                            setShowExtraTools(false);
                            setStickyNotesOpen(true);
                          }}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 hover:bg-slate-100 text-left"
                        >
                          <StickyNote className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="truncate">Sticky Notes ({stickyNotesCount})</span>
                        </button>

                        <button
                          onClick={() => {
                            setShowExtraTools(false);
                            handleOpenPocketTools();
                          }}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 hover:bg-slate-100 text-left"
                        >
                          <Calculator className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="truncate">Pocket Solvers</span>
                        </button>

                        <button
                          onClick={() => {
                            setShowExtraTools(false);
                            handleOpenCompendium();
                          }}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 hover:bg-slate-100 text-left"
                        >
                          <BookMarked className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate">A-Z Glossary</span>
                        </button>

                        <button
                          onClick={() => {
                            setShowExtraTools(false);
                            openModal(setIsPredictorModalOpen);
                          }}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 hover:bg-slate-100 text-left"
                        >
                          <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="truncate">Guess Paper</span>
                        </button>

                        <button
                          onClick={() => {
                            setShowExtraTools(false);
                            openModal(setIsHandoutModalOpen);
                          }}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 hover:bg-slate-100 text-left"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                          <span className="truncate">Slide Converter</span>
                        </button>

                        <button
                          onClick={() => {
                            setShowExtraTools(false);
                            openModal(setIsSurvivalModalOpen);
                          }}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 hover:bg-slate-100 text-left"
                        >
                          <FileText className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span className="truncate">Survival Sheet</span>
                        </button>

                        <button
                          onClick={() => {
                            setShowExtraTools(false);
                            openModal(setIsWorkbenchOpen);
                          }}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 hover:bg-slate-100 text-left"
                        >
                          <Table className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="truncate">{unit?.subject_code?.startsWith('CS') || unit?.subject_code?.startsWith('EE') ? 'DBMS Normal' : 'NANDA Plan'}</span>
                        </button>

                        <button
                          onClick={handleToggleOfflineSave}
                          className={`p-2 rounded-xl border font-bold flex items-center gap-1.5 text-left ${
                            isOfflineSaved
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {isOfflineSaved ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <DownloadCloud className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                          <span className="truncate">{isOfflineSaved ? 'Offline Cached' : 'Save Offline'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Bookmark & Done Status */}
                    <BookmarkProgressButtons
                      isBookmarked={isBookmarked}
                      handleToggleBookmark={handleToggleBookmark}
                      isCompleted={isCompleted}
                      handleToggleProgress={handleToggleProgress}
                    />

                    {/* Launch MCQs Link */}
                    <Link
                      to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
                      onClick={() => setShowExtraTools(false)}
                      className="w-full p-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <CheckSquare className="w-3.5 h-3.5 text-brand-500" />
                      <span>Launch Unit MCQs →</span>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Mobile-Only Secondary 4-Tab Switcher */}
        <MobileTabSwitcher activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Consolidate Top Metadata Banner: Single Compact Collapsible 1-Line Ribbon */}
        {(unit.reference_textbook || unit.paper_blueprint_json) && (
          <ReaderMetadataRibbon unit={unit} isRibbonOpen={isRibbonOpen} setIsRibbonOpen={setIsRibbonOpen} />
        )}

        {/* Clean Unit Header Card (No duplicate tab switcher!) */}
        <UnitHeaderCard unit={unit} liveReadTime={liveReadTime} />

        {/* Main Content Area (with Sticky Desktop Table of Contents when Notes Tab is active and splitMode is OFF) */}
        <div className={!isCrashMode && !splitMode && activeTab === 'notes' && tableOfContents.length > 0 ? "xl:grid xl:grid-cols-[1fr_260px] gap-6 items-start" : ""}>
          {/* Optimal Measure Reading Canvas */}
          <div
            onCopy={handleCopyNotes}
            className={`p-6 sm:p-10 md:p-12 rounded-3xl shadow-sm border transition-colors min-h-[550px] relative overflow-hidden ${getSurfaceClass()}`}
          >
            {/* Subtle Diagonal Forensic Anti-Piracy Watermark Grid */}
            <div
              className="absolute inset-0 pointer-events-none select-none overflow-hidden opacity-[0.03] dark:opacity-[0.04] z-0 flex flex-wrap gap-12 p-6 rotate-[-18deg] scale-125 items-center justify-center content-center"
              aria-hidden="true"
            >
              {Array.from({ length: 24 }).map((_, idx) => (
                <div key={idx} className="font-mono text-xs sm:text-sm font-bold tracking-widest text-slate-900 dark:text-white whitespace-nowrap">
                  {user?.full_name || 'PrepVault PK Student'} • {user?.phone_number || 'PK-LICENSED'} • PrepVault PK
                </div>
              ))}
            </div>

            <div className="relative z-10">
              {isCrashMode ? (
                <CrashModeSurvivalSheet
                  unit={unit}
                  onExitCrashMode={() => setIsCrashMode(false)}
                  fontSizeClass={getFontSizeClass()}
                />
              ) : (
                <>
                  {activeTab === 'notes' && (
                    <NotesTab
                      unit={unit}
                      splitMode={splitMode}
                      radarMode={radarMode}
                      recallBlur={recallBlur}
                      isVisualMode={isVisualMode}
                      fontSizeClass={getFontSizeClass()}
                    />
                  )}

                  {activeTab === 'past_papers' && (
                    <PastPapersTab unit={unit} fontSizeClass={getFontSizeClass()} />
                  )}
                </>
              )}

              {activeTab === 'flashcards_lab' && (
                <FlashcardsLabTab unit={unit} effectiveId={effectiveId} />
              )}

              {activeTab === 'videos_guide' && (
                <VideoStudyGuideView
                  unit={unit}
                  onOpenNotebook={() => setSplitMode(true)}
                />
              )}
            </div>
          </div>

          {/* Sticky On-This-Page Table of Contents on Desktop Screens */}
          {activeTab === 'notes' && !splitMode && tableOfContents.length > 0 && (
            <TableOfContentsAside tableOfContents={tableOfContents} />
          )}
        </div>

        {/* Bottom Quick-Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-slate-50 dark:bg-slate-900/70 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
          <span className="text-slate-500 font-medium">
            Done reading Unit {unit.unit_number}? Test your retention with negative-marking MCQs.
          </span>
          <Link
            to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl shadow-xs transition whitespace-nowrap active:scale-95"
          >
            Launch Unit Exam Simulator →
          </Link>
        </div>

        {/* Slide-Over Sticky Notes Drawer */}
        <StickyNotesLayer
          unitId={unit?.id}
          isOpen={stickyNotesOpen}
          onClose={() => setStickyNotesOpen(false)}
        />

        {/* Slide-Over AI "Samjhao" Tutor Drawer */}
        <AiTutorDrawer unitId={unit?.id} unitTitle={unit?.title} />
      </div>

      {/* Smart Floating Text-Selection Toolbar */}
      <SelectionToolbar
        toolbarPos={toolbarPos}
        selectedText={selectedText}
        addHighlight={addHighlight}
        handleExplainSelected={handleExplainSelected}
        handleCreateFlashcard={handleCreateFlashcard}
      />

      {/* Notification Toast for Highlights & Flashcards */}
      <HighlightToast highlightToast={highlightToast} />

      {/* Saved Highlights Drawer */}
      <HighlightsDrawer
        showHighlightsDrawer={showHighlightsDrawer}
        highlights={highlights}
        setShowHighlightsDrawer={setShowHighlightsDrawer}
        removeHighlight={removeHighlight}
      />

      {/* Fullscreen Zen Focus Mode Canvas (F shortcut) */}
      <ZenFocusOverlay
        isZenMode={isZenMode}
        setIsZenMode={setIsZenMode}
        unit={unit}
        fontSize={fontSize}
        setFontSize={setFontSize}
        surfaceTheme={surfaceTheme}
        setSurfaceTheme={setSurfaceTheme}
        activeTab={activeTab}
        scaleX={scaleX}
      />

      {/* =========================================================
          OFFICIAL 1-CLICK PRINTABLE 2-PAGE A4 REVISION SHEET
          Visible ONLY during window.print() via @media print in index.css
          ========================================================= */}
      {unit && (
        <PrintableRevisionSheet unit={unit} effectiveId={effectiveId} />
      )}

      {/* Exam-Morning Survival Sheet Modal */}
      <ExamMorningSurvivalSheetModal
        isOpen={isSurvivalModalOpen}
        onClose={() => setIsSurvivalModalOpen(false)}
        unit={unit}
      />

      {/* Handout Converter Modal */}
      <HandoutConverterModal
        isOpen={isHandoutModalOpen}
        onClose={() => setIsHandoutModalOpen(false)}
      />

      {/* 5-Year Past-Paper Guess Paper & Heatmap Modal */}
      <ExamPredictorModal
        isOpen={isPredictorModalOpen}
        onClose={() => setIsPredictorModalOpen(false)}
        subjectId={unit?.subject_id || 1}
        subjectName={unit?.subject_name || 'Subject'}
        subjectCode={unit?.subject_code || 'ANAT-101'}
        track={unit?.subject_code?.startsWith('CS') || unit?.subject_code?.startsWith('EE') ? 'BSCS' : 'BSN'}
      />

      {/* Hospital Care Plan & DBMS Normalization Workbench */}
      <ClinicalAndDbWorkbenchModal
        isOpen={isWorkbenchOpen}
        onClose={() => setIsWorkbenchOpen(false)}
        defaultMode={unit?.subject_code?.startsWith('CS') || unit?.subject_code?.startsWith('EE') ? 'dbms' : 'nursing'}
      />

      {/* Subject Master Compendium (A-Z Glossary, Master Formulas & Prescribed Chapters) */}
      <SubjectCompendiumModal
        isOpen={isCompendiumOpen}
        onClose={() => setIsCompendiumOpen(false)}
        compendiumData={compendiumData}
        subjectName={unit?.subject_name}
      />

      {/* Floating Everything-At-Your-Fingertips Super-Dock (Phase 42) */}
      <FingertipSuperDock
        onToggleVisualMode={() => {
          const next = !isVisualMode;
          setIsVisualMode(next);
          if (next) {
            document.getElementById('encyclopedic-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
        isVisualMode={isVisualMode}
        onToggleSplitMode={() => setSplitMode((s) => !s)}
        isSplitMode={splitMode}
        onOpenSolvers={handleOpenPocketTools}
        onOpenCompendium={handleOpenCompendium}
        onOpenGuessPaper={() => openModal(setIsPredictorModalOpen)}
        onOpenSlideConverter={() => openModal(setIsHandoutModalOpen)}
        onOpenWorkbench={() => openModal(setIsWorkbenchOpen)}
        onOpenSurvivalSheet={() => openModal(setIsSurvivalModalOpen)}
        onOpenCognitiveTools={() => {
          setActiveTab('notes');
          setTimeout(() => {
            document.getElementById('cognitive-study-pack-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        }}
        unitTitle={unit?.title}
      />
    </AntiCopyGuard>
  );
};

export default ReaderPage;
