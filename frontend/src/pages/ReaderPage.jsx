import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { studyAPI, gamificationAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AntiCopyGuard from '../components/AntiCopyGuard';
import CheckoutModal from '../components/CheckoutModal';
import AiTutorDrawer from '../components/AiTutorDrawer';
import InteractiveLabTab from '../components/InteractiveLabTab';
import InteractiveDomainSim from '../components/InteractiveDomainSim';
import VisualDiagramQuiz from '../components/VisualDiagramQuiz';
import ClinicalCodeVisualizer from '../components/ClinicalCodeVisualizer';
import MechanismStepper from '../components/MechanismStepper';
import InlineCheckpoint from '../components/InlineCheckpoint';
import ExternalVivaAccordion from '../components/ExternalVivaAccordion';
import CrashModeSurvivalSheet from '../components/CrashModeSurvivalSheet';
import AudioRevisionPlayer from '../components/AudioRevisionPlayer';
import VideoStudyGuideView from '../components/VideoStudyGuideView';
import ExamMorningSurvivalSheetModal from '../components/ExamMorningSurvivalSheetModal';
import HandoutConverterModal from '../components/HandoutConverterModal';
import ExamPredictorModal from '../components/ExamPredictorModal';
import ClinicalAndDbWorkbenchModal from '../components/ClinicalAndDbWorkbenchModal';
import SubjectCompendiumModal from '../components/SubjectCompendiumModal';
import EncyclopedicUnitPanels from '../components/EncyclopedicUnitPanels';
import VisualConceptGraphs from '../components/VisualConceptGraphs';
import FingertipSuperDock from '../components/FingertipSuperDock';
import CognitiveStudyTools from '../components/CognitiveStudyTools';
import { ReaderSkeleton } from '../components/Skeleton';
import {
  BookOpen, FileText, Sparkles, Flame, Clock, ArrowLeft, Activity,
  CheckSquare, Crown, Star, CheckCircle2, RotateCcw,
  ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Table, Type, Palette, Award, FlaskConical,
  Scale, Maximize2, Minimize2, Highlighter, Plus, X, SlidersHorizontal,
  ListTree, Zap, Headphones, Volume2, ArrowRight,
  Eye, EyeOff, MessageSquare, Columns, PenTool, Trash2, StickyNote,
  DownloadCloud, Printer, Calculator, PlayCircle, ListVideo, FileSpreadsheet, BookMarked,
  LineChart, Brain, Filter, Layers
} from 'lucide-react';
import StickyNotesLayer from '../components/StickyNotesLayer';
import BlankStudyNotebook from '../components/BlankStudyNotebook';
import {
  playLevelUpChime,
  playSuccessChime,
  playCardFlipSound,
  triggerDualCannons,
  toggleFocusSynth,
  isFocusSynthActive
} from '../utils/audioSynth';

import MarkdownViewer from '../components/StudyMarkdown';

/**
 * 5 Must-Know Key Points Executive Box (top of every unit, Collapsible)
 */
const UnitExecutiveSummaryCard = ({ summary }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  if (!summary) return null;
  return (
    <div className="mb-6 rounded-2xl border border-brand-200/90 dark:border-brand-900/60 bg-brand-50/50 dark:bg-brand-950/20 overflow-hidden shadow-xs transition-all">
      {/* Clickable Header Bar */}
      <div
        className="p-3.5 sm:p-4 flex items-center justify-between cursor-pointer select-none bg-brand-100/60 dark:bg-brand-900/30 hover:bg-brand-100/90 dark:hover:bg-brand-900/40 transition-colors"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <div className="flex items-center gap-2.5">
          <Flame className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
            5 Must-Know Key Points &amp; Executive Summary
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-200/70 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 font-bold">
            High Yield
          </span>
        </div>
        <button
          type="button"
          className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white flex items-center gap-1 transition-colors"
        >
          <span>{isCollapsed ? 'Show Summary' : 'Hide Summary'}</span>
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Collapsible Content */}
      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-4 border-t border-brand-100 dark:border-brand-900/40">
          {/* 5 Key Points */}
          {summary.key_points && summary.key_points.length > 0 && (
            <div>
              <ol className="space-y-2">
                {summary.key_points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-snug">
                    <span className="shrink-0 w-5 h-5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-black flex items-center justify-center mt-0.5 font-mono">
                      {idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Memory Mnemonic */}
          {summary.mnemonic && (
            <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex gap-3 items-start">
              <Sparkles className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-black text-teal-800 dark:text-teal-300 uppercase tracking-wide">
                  {summary.mnemonic_title || 'Memory Mnemonic'}:
                </span>
                <span className="ml-2 text-xs font-bold text-teal-900 dark:text-teal-100 font-mono">
                  {summary.mnemonic}
                </span>
                {summary.mnemonic_explanation && (
                  <p className="mt-1 text-xs text-teal-700 dark:text-teal-300 leading-relaxed">
                    {summary.mnemonic_explanation}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Core Formula / Rule */}
          {summary.core_rule_formula && (
            <div className="p-3 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 text-xs font-mono text-emerald-300 flex items-start gap-2 shadow-2xs">
              <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{summary.core_rule_formula}</span>
            </div>
          )}

          {/* Pathway Flow */}
          {summary.pathway_flow && summary.pathway_flow.length > 0 && (
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-2 font-mono">
                Step-by-Step Flow:
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {summary.pathway_flow.map((step, si) => (
                  <React.Fragment key={si}>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-brand-200 dark:border-brand-800 text-brand-800 dark:text-brand-200 text-xs font-semibold shadow-2xs">
                      {step}
                    </span>
                    {si < summary.pathway_flow.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-brand-400 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Leitner 5-Box Spaced-Repetition Interactive Viva Flashcard Deck
 * Boxes:
 * Box 1: New / Again (<10m)
 * Box 2: Learning (1d)
 * Box 3: Reviewing (3d)
 * Box 4: Strong (7d)
 * Box 5: Mastered Vault (14d+)
 */
const InteractiveFlashcardDeck = ({ flashcards, unitId }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'due' | 'hard' | 'mastered'
  const [activePos, setActivePos] = useState(0);

  const storageKey = `prepvault_leitner_boxes_${unitId || 'default'}`;
  const [leitnerBoxes, setLeitnerBoxes] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`prepvault_leitner_boxes_${unitId || 'default'}`);
      setLeitnerBoxes(saved ? JSON.parse(saved) : {});
      setActivePos(0);
      setIsFlipped(false);
    } catch {
      setLeitnerBoxes({});
    }
  }, [unitId]);

  const safeFlashcards = flashcards || [];
  const getCardBox = (idx) => leitnerBoxes[idx] || 1;

  // Filter cards based on filterMode
  const filteredIndices = useMemo(() => {
    return safeFlashcards
      .map((_, idx) => idx)
      .filter((idx) => {
        const box = getCardBox(idx);
        if (filterMode === 'due') return box <= 3;
        if (filterMode === 'hard') return box <= 2;
        if (filterMode === 'mastered') return box >= 4;
        return true;
      });
  }, [safeFlashcards, leitnerBoxes, filterMode]);

  if (!flashcards || flashcards.length === 0) {
    return (
      <div className="p-12 text-center text-sm text-slate-400">
        No flashcards generated for this unit yet.
      </div>
    );
  }

  // Box counts for distribution
  const boxCounts = [1, 2, 3, 4, 5].map(
    (b) => flashcards.filter((_, idx) => getCardBox(idx) === b).length
  );

  const boxMeta = [
    { num: 1, name: 'Again / New', interval: '<10m', color: 'bg-rose-500', barBg: 'bg-rose-500', badgeBg: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
    { num: 2, name: 'Learning', interval: '1d', color: 'bg-amber-500', barBg: 'bg-amber-500', badgeBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
    { num: 3, name: 'Reviewing', interval: '3d', color: 'bg-sky-500', barBg: 'bg-sky-500', badgeBg: 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800' },
    { num: 4, name: 'Strong', interval: '7d', color: 'bg-emerald-500', barBg: 'bg-emerald-500', badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
    { num: 5, name: 'Mastered Vault', interval: '14d+', color: 'bg-indigo-500', barBg: 'bg-indigo-500', badgeBg: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' },
  ];

  const masteredCount = boxCounts[3] + boxCounts[4]; // Box 4 & 5
  const masteryPercent = Math.round((masteredCount / flashcards.length) * 100);

  const safePos = filteredIndices.length > 0 ? Math.min(activePos, filteredIndices.length - 1) : 0;
  const currentCardIdx = filteredIndices[safePos] ?? 0;
  const currentCard = flashcards[currentCardIdx];
  const currentBox = getCardBox(currentCardIdx);
  const currentBoxInfo = boxMeta[currentBox - 1] || boxMeta[0];

  const handleFlip = () => {
    playCardFlipSound();
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (filteredIndices.length > 0) {
      setActivePos((prev) => (prev < filteredIndices.length - 1 ? prev + 1 : 0));
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (filteredIndices.length > 0) {
      setActivePos((prev) => (prev > 0 ? prev - 1 : filteredIndices.length - 1));
    }
  };

  const handleRateCard = async (targetBox, xpAward = 0) => {
    const updated = {
      ...leitnerBoxes,
      [currentCardIdx]: targetBox
    };
    setLeitnerBoxes(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch { }

    if (targetBox >= 4) {
      playSuccessChime();
    } else {
      playCardFlipSound();
    }

    if (xpAward > 0) {
      try {
        await gamificationAPI.awardXP(xpAward, 'leitner_review', `Leitner Box ${targetBox} Rating`);
      } catch { }
    }

    setIsFlipped(false);
    if (filteredIndices.length > 1) {
      setActivePos((prev) => (prev < filteredIndices.length - 1 ? prev + 1 : 0));
    }
  };

  return (
    <div className="max-w-xl mx-auto py-6 space-y-6">
      {/* Top Deck Header & Leitner Spaced-Repetition System */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <div className="flex items-center gap-1.5 text-brand-600 dark:text-brand-400 font-bold">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="font-mono uppercase tracking-wider">Leitner 5-Box Viva Deck</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono font-bold">
            Card {filteredIndices.length > 0 ? safePos + 1 : 0} of {filteredIndices.length} (Total {flashcards.length})
          </span>
        </div>

        {/* 5-Box Leitner Visual Distribution Bar */}
        <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>Leitner Distribution ({masteredCount}/{flashcards.length} Mastered)</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{masteryPercent}% Mastery</span>
          </div>

          {/* Segmented Bar */}
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
            {boxCounts.map((count, i) => {
              const widthPct = flashcards.length > 0 ? (count / flashcards.length) * 100 : 0;
              return (
                <div
                  key={i}
                  className={`h-full ${boxMeta[i].barBg} transition-all duration-300`}
                  style={{ width: `${widthPct}%` }}
                  title={`Box ${i + 1} (${boxMeta[i].interval}): ${count} cards`}
                />
              );
            })}
          </div>

          {/* 5 Box Count Badges */}
          <div className="grid grid-cols-5 gap-1 pt-1 text-[10px] font-mono text-center">
            {boxCounts.map((count, i) => (
              <div
                key={i}
                className="py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300"
              >
                <div className="font-bold">B{i + 1}: {count}</div>
                <div className="text-[9px] text-slate-400">{boxMeta[i].interval}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <button
            onClick={() => { setFilterMode('all'); setActivePos(0); }}
            className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap text-[11px] ${filterMode === 'all'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            All Cards ({flashcards.length})
          </button>
          <button
            onClick={() => { setFilterMode('due'); setActivePos(0); }}
            className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap text-[11px] ${filterMode === 'due'
              ? 'bg-amber-600 text-white font-bold shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-amber-600'
              }`}
          >
            Due Today ({boxCounts[0] + boxCounts[1] + boxCounts[2]})
          </button>
          <button
            onClick={() => { setFilterMode('hard'); setActivePos(0); }}
            className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap text-[11px] ${filterMode === 'hard'
              ? 'bg-rose-600 text-white font-bold shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-600'
              }`}
          >
            Hard B1-B2 ({boxCounts[0] + boxCounts[1]})
          </button>
          <button
            onClick={() => { setFilterMode('mastered'); setActivePos(0); }}
            className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap text-[11px] ${filterMode === 'mastered'
              ? 'bg-emerald-600 text-white font-bold shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600'
              }`}
          >
            Vault B4-B5 ({masteredCount})
          </button>
        </div>
      </div>

      {filteredIndices.length === 0 ? (
        <div className="p-8 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No cards pending under this filter!
          </p>
          <button
            onClick={() => setFilterMode('all')}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-brand-500 text-white hover:bg-brand-600 transition active:scale-95 shadow-xs"
          >
            Review All Cards ({flashcards.length})
          </button>
        </div>
      ) : (
        <>
          {/* Current Card Box Indicator */}
          <div className="flex items-center justify-between text-xs px-1">
            <span className="text-slate-400 font-mono text-[11px]">
              Deck Card #{currentCardIdx + 1}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-bold ${currentBoxInfo.badgeBg}`}>
              Box {currentBox}: {currentBoxInfo.name} ({currentBoxInfo.interval})
            </span>
          </div>

          {/* 3D Flip Card Container */}
          <div className="perspective-1000 w-full min-h-[250px] sm:min-h-[280px]">
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              onClick={handleFlip}
              className="preserve-3d relative w-full min-h-[250px] sm:min-h-[280px] rounded-3xl cursor-pointer select-none shadow-md border border-slate-200/90 dark:border-slate-700/80 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800/80 hover:border-brand-500/70"
            >
              {/* Front Face: Question */}
              <div className="backface-hidden absolute inset-0 p-8 flex flex-col justify-between text-center rounded-3xl">
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                  Viva Voce Question (Tap to Reveal)
                </span>

                <div className="my-auto py-4">
                  <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                    {currentCard?.q}
                  </p>
                </div>

                <span className="text-[11px] text-slate-400 font-medium">
                  Click or tap anywhere to flip card
                </span>
              </div>

              {/* Back Face: Answer */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 p-8 flex flex-col justify-between text-center rounded-3xl bg-indigo-50/40 dark:bg-slate-900">
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  Answer &amp; Examiner Rationale
                </span>

                <div className="my-auto py-4">
                  <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                    {currentCard?.a}
                  </p>
                </div>

                <span className="text-[11px] text-slate-400 font-medium">
                  Tap again to return to question
                </span>
              </div>
            </motion.div>
          </div>

          {/* Anki 4-Interval Rating Buttons */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 font-mono font-bold">
              <span>Rate Recall &amp; Leitner Interval:</span>
              <span className="text-slate-400">Advances next card</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Again: Box 1 */}
              <button
                onClick={() => handleRateCard(1, 0)}
                className="py-2.5 px-3 rounded-xl border border-rose-300 dark:border-rose-800/80 bg-rose-50/70 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-300 text-xs font-bold transition flex flex-col items-center gap-0.5 active:scale-95"
              >
                <div className="flex items-center gap-1 font-mono uppercase tracking-wider text-[11px]">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Again</span>
                </div>
                <span className="text-[10px] opacity-75 font-mono">&lt; 10m (Box 1)</span>
              </button>

              {/* Hard: Box 2 */}
              <button
                onClick={() => handleRateCard(2, 0)}
                className="py-2.5 px-3 rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-xs font-bold transition flex flex-col items-center gap-0.5 active:scale-95"
              >
                <div className="flex items-center gap-1 font-mono uppercase tracking-wider text-[11px]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Hard</span>
                </div>
                <span className="text-[10px] opacity-75 font-mono">1d (Box 2)</span>
              </button>

              {/* Good: Box 3 or next */}
              <button
                onClick={() => handleRateCard(Math.min(4, Math.max(3, currentBox + 1)), 5)}
                className="py-2.5 px-3 rounded-xl border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition flex flex-col items-center gap-0.5 active:scale-95"
              >
                <div className="flex items-center gap-1 font-mono uppercase tracking-wider text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Good (+5 XP)</span>
                </div>
                <span className="text-[10px] opacity-75 font-mono">3d (Box {Math.min(4, Math.max(3, currentBox + 1))})</span>
              </button>

              {/* Easy: Box 5 */}
              <button
                onClick={() => handleRateCard(5, 10)}
                className="py-2.5 px-3 rounded-xl border border-indigo-300 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold transition flex flex-col items-center gap-0.5 active:scale-95"
              >
                <div className="flex items-center gap-1 font-mono uppercase tracking-wider text-[11px]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Easy (+10 XP)</span>
                </div>
                <span className="text-[10px] opacity-75 font-mono">14d+ (Vault)</span>
              </button>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={handlePrev}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 flex items-center gap-1.5 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleFlip}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 active:scale-95"
            >
              {isFlipped ? 'Show Question' : 'Show Answer'}
            </button>

            <button
              onClick={handleNext}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-brand-500 hover:bg-brand-600 text-white shadow-xs transition flex items-center gap-1.5 active:scale-95"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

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
  const [isSerif, setIsSerif] = useState(false);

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

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'compact':
        return 'font-compact';
      case 'large':
        return 'font-large';
      default:
        return 'font-comfort';
    }
  };

  const getSurfaceClass = () => {
    switch (surfaceTheme) {
      case 'sepia':
        return 'bg-[#FBF8F1] border-[#E7E5E4] text-[#292524] dark:bg-[#1C1917] dark:border-[#292524] dark:text-[#F5F5F4]';
      case 'slate':
        return 'bg-[#0B0F19] border-[#1E293B] text-[#F1F5F9]';
      default:
        return 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100';
    }
  };

  // Auto-generated Table of Contents from notes headings
  const tableOfContents = useMemo(() => {
    if (!unit?.notes_markdown) return [];
    const lines = unit.notes_markdown.split('\n');
    const items = [];
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('## ')) {
        const title = trimmed.replace(/^##\s*/, '');
        items.push({
          level: 2,
          title,
          id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        });
      } else if (trimmed.startsWith('### ')) {
        const title = trimmed.replace(/^###\s*/, '');
        items.push({
          level: 3,
          title,
          id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        });
      }
    });
    return items;
  }, [unit?.notes_markdown]);

  // Live Calculated Reading Time
  const liveReadTime = useMemo(() => {
    if (!unit?.notes_markdown) return unit?.estimated_read_time || '5 min read';
    const words = unit.notes_markdown.trim().split(/\s+/).length;
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min read`;
  }, [unit?.notes_markdown, unit?.estimated_read_time]);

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
      <div className="max-w-2xl mx-auto my-12 p-8 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-xl text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto">
          <Crown className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">
          Active Academic Pass Required
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
          This unit contains verified 5-year solved past papers, formula cheat sheets, and viva flashcards. Unlock access via JazzCash, Easypaisa, or Raast.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="w-full sm:w-auto px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-lg transition active:scale-95"
          >
            Unlock Pass (from Rs. 499)
          </button>
          <Link
            to="/explore"
            className="w-full sm:w-auto px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition"
          >
            Browse Free Previews
          </Link>
        </div>

        <CheckoutModal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} />
      </div>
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
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition shrink-0 active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Subjects</span>
            </Link>

            <div className="flex items-center gap-2 truncate">
              <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-md shrink-0">
                Unit {unit.unit_number}
              </span>
              <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate max-w-[180px] sm:max-w-xs md:max-w-sm" title={unit.title}>
                {unit.title}
              </span>
            </div>
          </div>

          {/* Center: 4 Clear Intent Tabs (Desktop & Laptop) */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'notes'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>1. Study Notes</span>
            </button>

            <button
              onClick={() => setActiveTab('past_papers')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'past_papers'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5 shrink-0" />
              <span>2. Past Papers &amp; Viva</span>
            </button>

            <button
              onClick={() => setActiveTab('flashcards_lab')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'flashcards_lab'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              <span>3. Interactive Lab &amp; Quiz</span>
            </button>

            <button
              onClick={() => setActiveTab('videos_guide')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'videos_guide'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5 shrink-0" />
              <span>4. Videos &amp; Guide</span>
            </button>
          </div>

          {/* Right: Only 3 Header Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* 1. HY Radar Toggle */}
            <button
              onClick={() => setRadarMode((r) => !r)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs whitespace-nowrap active:scale-95 ${
                radarMode
                  ? 'bg-amber-500 text-white ring-1 ring-amber-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title="Highlight high-yield exam keywords"
            >
              <Sparkles className={`w-3.5 h-3.5 ${radarMode ? 'text-white' : 'text-amber-500'}`} />
              <span className="hidden sm:inline">HY Radar</span>
            </button>

            {/* 2. Split Notebook Toggle */}
            <button
              onClick={() => setSplitMode((s) => !s)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs whitespace-nowrap active:scale-95 ${
                splitMode
                  ? 'bg-brand-600 text-white ring-1 ring-brand-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title="Side-by-side blank scratchpad and drawing notebook"
            >
              <Columns className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Split Notebook</span>
            </button>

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
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Reading Display
                      </span>
                      <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 rounded-xl p-1 border border-slate-200/70 dark:border-slate-700/70">
                        <button
                          onClick={decreaseFontSize}
                          disabled={fontSize === 'compact'}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 transition"
                        >
                          A-
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                          {fontSize === 'compact' ? '15px Compact' : fontSize === 'comfort' ? '17px Comfort' : '19px Large'}
                        </span>
                        <button
                          onClick={increaseFontSize}
                          disabled={fontSize === 'large'}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 transition"
                        >
                          A+
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        <button
                          onClick={() => setSurfaceTheme('white')}
                          className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold text-center transition ${
                            surfaceTheme === 'white'
                              ? 'bg-white border-brand-500 text-brand-600 ring-2 ring-brand-500/20'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          White
                        </button>
                        <button
                          onClick={() => setSurfaceTheme('sepia')}
                          className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold text-center transition ${
                            surfaceTheme === 'sepia'
                              ? 'bg-[#FBF8F1] border-amber-500 text-amber-800 ring-2 ring-amber-500/20'
                              : 'bg-[#FBF8F1] border-[#E7E5E4] text-[#292524]'
                          }`}
                        >
                          Sepia
                        </button>
                        <button
                          onClick={() => setSurfaceTheme('slate')}
                          className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold text-center transition ${
                            surfaceTheme === 'slate'
                              ? 'bg-[#0B0F19] border-indigo-400 text-indigo-300 ring-2 ring-indigo-400/20'
                              : 'bg-[#0B0F19] border-slate-700 text-slate-300'
                          }`}
                        >
                          Slate
                        </button>
                      </div>
                    </div>

                    {/* Section 2: Active Recall & Visual Modes */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Learning Modes
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          onClick={() => setRecallBlur((b) => !b)}
                          className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                            recallBlur
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Recall Blur</span>
                        </button>

                        <button
                          onClick={() => {
                            const next = !isVisualMode;
                            setIsVisualMode(next);
                            if (next) {
                              document.getElementById('encyclopedic-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                          }}
                          className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                            isVisualMode
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <LineChart className="w-3.5 h-3.5" />
                          <span>Visual Mode</span>
                        </button>

                        <button
                          onClick={() => setIsCrashMode(!isCrashMode)}
                          className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                            isCrashMode
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>Crash Mode</span>
                        </button>

                        <button
                          onClick={() => {
                            setIsZenMode(true);
                            setShowExtraTools(false);
                          }}
                          className="p-2 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition flex items-center gap-1.5 hover:bg-slate-100"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Zen Focus</span>
                        </button>
                      </div>
                    </div>

                    {/* Section 3: Audio & Neuro-Focus */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Audio &amp; Focus
                      </span>
                      <div className="space-y-1.5">
                        <button
                          onClick={() => {
                            const active = toggleFocusSynth();
                            setIsFocusPlaying(active);
                          }}
                          className={`w-full p-2 rounded-xl border text-xs font-bold transition flex items-center justify-between ${
                            isFocusPlaying
                              ? 'bg-emerald-600 text-white border-emerald-600 animate-pulse'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <Headphones className="w-3.5 h-3.5" />
                            <span>40Hz Binaural Gamma Focus Synth</span>
                          </span>
                          <span className="text-[10px] font-mono opacity-80">{isFocusPlaying ? 'ON' : 'OFF'}</span>
                        </button>

                        {unit && (
                          <div className="p-1 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <AudioRevisionPlayer
                              title={unit.title}
                              textToRead={unit.notes_markdown}
                            />
                          </div>
                        )}

                        <button
                          onClick={handleExplainUnit}
                          className="w-full p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-brand-600 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
                          <span>Explain in Roman Urdu (AI Tutor)</span>
                        </button>
                      </div>
                    </div>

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
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={handleToggleBookmark}
                        className={`p-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                          isBookmarked
                            ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 text-amber-600'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
                        <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                      </button>

                      <button
                        onClick={handleToggleProgress}
                        className={`p-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                          isCompleted
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 text-emerald-600'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? 'text-emerald-500 fill-emerald-500/20' : ''}`} />
                        <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
                      </button>
                    </div>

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
        <div className="lg:hidden flex items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'notes'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>1. Notes</span>
          </button>
          <button
            onClick={() => setActiveTab('past_papers')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'past_papers'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>2. Past Papers</span>
          </button>
          <button
            onClick={() => setActiveTab('flashcards_lab')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'flashcards_lab'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>3. Lab &amp; Quiz</span>
          </button>
          <button
            onClick={() => setActiveTab('videos_guide')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'videos_guide'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <PlayCircle className="w-3.5 h-3.5" />
            <span>4. Videos</span>
          </button>
        </div>

        {/* Consolidate Top Metadata Banner: Single Compact Collapsible 1-Line Ribbon */}
        {(unit.reference_textbook || unit.paper_blueprint_json) && (
          <div className="rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 text-xs overflow-hidden transition-all">
            <div className="py-2 px-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {unit.reference_textbook ? `Standard Reference: ${unit.reference_textbook}` : 'Curriculum and study references'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-mono text-brand-600 dark:text-brand-400 font-bold bg-brand-500/10 px-2 py-0.5 rounded-md hidden sm:inline">
                  Study references
                </span>
                <button
                  type="button"
                  onClick={() => setIsRibbonOpen(!isRibbonOpen)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded transition flex items-center gap-1 font-medium text-[11px]"
                  title={isRibbonOpen ? "Collapse metadata ribbon" : "Expand metadata ribbon"}
                >
                  <span className="hidden xs:inline">{isRibbonOpen ? 'Collapse' : 'Details'}</span>
                  {isRibbonOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            {isRibbonOpen && (
              <div className="px-3.5 pb-2.5 pt-0.5 flex flex-wrap items-center gap-2 border-t border-slate-200/60 dark:border-slate-800/60 text-slate-600 dark:text-slate-400">
                {unit.reference_textbook && (
                  <span className="truncate max-w-md"><strong>Textbook:</strong> {unit.reference_textbook}</span>
                )}
                {unit.paper_blueprint_json && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                    <span className="inline-flex items-center gap-1 font-medium truncate">
                      <Scale className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>
                        {(() => {
                          try {
                            const bp = JSON.parse(unit.paper_blueprint_json);
                            return `${bp.exam_authority} • ${bp.total_marks} Marks (${bp.passing_percentage}% Pass)`;
                          } catch {
                            return 'Standard Exam Blueprint';
                          }
                        })()}
                      </span>
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Clean Unit Header Card (No duplicate tab switcher!) */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-xs space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400 font-mono uppercase tracking-wider">
              {unit.subject_code} • {unit.subject_name}
            </span>
            <span className="text-xs font-mono text-slate-400">
              Unit {unit.unit_number}
            </span>
            {unit.is_high_yield && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-500" />
                <span>{unit.exam_frequency_tag}</span>
              </span>
            )}
            <span className="text-xs text-slate-400 flex items-center gap-1.5 ml-auto font-medium">
              <Clock className="w-3.5 h-3.5 text-brand-500" />
              <span>{liveReadTime}</span>
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight font-heading">
            {unit.title}
          </h1>
        </div>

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
                    <div className={splitMode ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 items-start' : 'space-y-8'}>
                      <div className="space-y-8 min-w-0">
                        {/* Top Quick-Jump Navigation Pills for Notes */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
                          <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] shrink-0 font-mono">Quick Jump:</span>
                          <button
                            onClick={() => window.scrollTo({ top: 350, behavior: 'smooth' })}
                            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
                          >
                            Master Notes
                          </button>
                          <button
                            onClick={() => {
                              const el = document.querySelector('table');
                              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
                          >
                            Comparison Tables
                          </button>
                          <button
                            onClick={() => {
                              const el = document.querySelector('.border-emerald-500');
                              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold transition shrink-0 flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3 text-emerald-500" />
                            <span>Roman Urdu Summary</span>
                          </button>
                          <button
                            onClick={() => {
                              const el = document.getElementById('unit-cheat-sheet');
                              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                            className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold transition shrink-0 flex items-center gap-1"
                          >
                            <Table className="w-3 h-3 text-indigo-500" />
                            <span>1-Page Cheat Sheet</span>
                          </button>
                          <button
                            onClick={() => {
                              const el = document.getElementById('encyclopedic-section');
                              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                            className="px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 font-bold transition shrink-0 flex items-center gap-1"
                          >
                            <LineChart className="w-3 h-3 text-purple-500" />
                            <span>Visual Mind-Map &amp; Graphs</span>
                          </button>
                          <button
                            onClick={() => {
                              const el = document.getElementById('encyclopedic-section');
                              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                            className="px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold transition shrink-0 flex items-center gap-1"
                          >
                            <BookOpen className="w-3 h-3 text-blue-500" />
                            <span>Worked Problems &amp; Sub-Topics</span>
                          </button>
                          <button
                            onClick={() => {
                              const el = document.getElementById('cognitive-study-pack-section');
                              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                            className="px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-bold transition shrink-0 flex items-center gap-1"
                          >
                            <Brain className="w-3 h-3 text-amber-500" />
                            <span>Cognitive 5-Whys &amp; Memory Palace</span>
                          </button>
                        </div>

                        {/* Executive Summary Card (5 Must-Know Points, Mnemonic, Core Rule, Pathway) */}
                        <UnitExecutiveSummaryCard summary={unit.executive_summary} />

                        {/* Interactive 5-Step Mechanism Stepper */}
                        {unit.mechanism_steps && unit.mechanism_steps.length > 0 && (
                          <MechanismStepper steps={unit.mechanism_steps} />
                        )}

                        <div id="notes-content-area">
                          <MarkdownViewer
                            content={unit.notes_markdown}
                            fontSizeClass={getFontSizeClass()}
                            radarMode={radarMode}
                            recallBlur={recallBlur}
                          />
                        </div>

                        {/* Inline Micro-Checkpoints (+15 XP) */}
                        {unit.inline_checks && unit.inline_checks.length > 0 && (
                          <div className="my-8 space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-2 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-mono">
                              <Award className="w-4 h-4 text-amber-500" />
                              <span>Inline Brain Checkpoints (+15 XP per Checkpoint)</span>
                            </div>
                            {unit.inline_checks.map((chk) => (
                              <InlineCheckpoint
                                key={chk.checkpoint_id}
                                checkpoint={chk}
                              />
                            ))}
                          </div>
                        )}

                        {unit.cheat_sheet_markdown && (
                          <div id="unit-cheat-sheet" className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
                            <div className="mb-4 flex items-center gap-2">
                              <Table className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                              <h3 className="text-base font-bold text-slate-900 dark:text-white">High-Yield Cheat Sheet &amp; Formulas</h3>
                            </div>
                            <MarkdownViewer
                              content={unit.cheat_sheet_markdown}
                              fontSizeClass={getFontSizeClass()}
                              radarMode={radarMode}
                              recallBlur={recallBlur}
                            />
                          </div>
                        )}

                        {/* Encyclopedic Deep-Content Expansion (Worked Numericals, Sub-Topics 1.1-1.6, 5-Mark Matrices, Visual Mental Models) */}
                        <div id="encyclopedic-section" className="scroll-mt-36">
                          <EncyclopedicUnitPanels
                            workedNumericals={unit.worked_numericals_and_cases}
                            subtopics={unit.subtopics_encyclopedia}
                            differentialMatrices={unit.differential_matrices}
                            visualMentalModels={unit.visual_mental_models}
                            unitNumber={unit.unit_number}
                            unitTitle={unit.title}
                            subjectCode={unit.subject_code}
                            isVisualMode={isVisualMode}
                          />
                        </div>

                        {/* Cognitive Learning Science Upgrade (Phase 42 & 43: 5-Whys Ladder, Memory Palace, Confusable Twins, Pre-Test Primer, Red-Pen Hunt) */}
                        {(unit.cognitive_study_pack || unit.visual_and_cognitive_suite) && (
                          <div id="cognitive-study-pack-section" className="scroll-mt-36">
                            <CognitiveStudyTools
                              cognitivePack={unit.cognitive_study_pack}
                              visualAndCognitiveSuite={unit.visual_and_cognitive_suite}
                              unitTitle={unit.title}
                            />
                          </div>
                        )}

                        {/* Bottom Practice MCQs Button */}
                        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                          <Link
                            to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
                            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl shadow-xs transition flex items-center gap-2 text-xs active:scale-95"
                          >
                            <CheckSquare className="w-4 h-4" />
                            <span>Practice Unit MCQs →</span>
                          </Link>
                        </div>
                      </div>

                      {/* Blank Study Notebook (Split Screen Mode right column) */}
                      {splitMode && (
                        <div className="sticky top-28 space-y-3">
                          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                            <PenTool className="w-3.5 h-3.5 text-brand-500" />
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Study Scratchpad &amp; Blank Page</span>
                          </div>
                          <BlankStudyNotebook unitId={unit.id} mode="panel" />
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'past_papers' && (
                    <div className="space-y-8">
                      {/* Top Quick-Jump Navigation Pills for Past Papers */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
                        <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] shrink-0 font-mono">Quick Jump:</span>
                        <button
                          onClick={() => window.scrollTo({ top: 350, behavior: 'smooth' })}
                          className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
                        >
                          Solved 5-Year SEQs (8 Problems)
                        </button>
                        <button
                          onClick={() => {
                            const el = document.querySelector('[id*="ospe"]') || document.querySelector('[id*="lab"]');
                            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
                        >
                          OSPE &amp; Lab Practical Viva
                        </button>
                        <button
                          onClick={() => {
                            window.dispatchEvent(
                              new CustomEvent('prepvault-open-ai-tutor', {
                                detail: {
                                  query: `Assalam-o-Alaikum! Please act as an official university external examiner and grade my written answer for Unit ${unit?.unit_number}: ${unit?.title} out of 5 marks based on standard UHS/FAST rubrics.`
                                }
                              })
                            );
                          }}
                          className="px-3 py-1 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold transition shrink-0 flex items-center gap-1.5 hover:bg-brand-100 active:scale-95"
                        >
                          <Sparkles className="w-3 h-3 text-brand-500" />
                          <span>Grade My Answer with AI</span>
                        </button>
                      </div>

                      {/* Top 10 External Examiner Viva Q&A Accordion */}
                      {unit.external_viva_qna && unit.external_viva_qna.length > 0 && (
                        <ExternalVivaAccordion vivaList={unit.external_viva_qna} />
                      )}

                      <MarkdownViewer
                        content={unit.past_papers_markdown}
                        fontSizeClass={getFontSizeClass()}
                      />

                      {/* Bottom Practice MCQs Button */}
                      <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                        <Link
                          to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
                          className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl shadow-xs transition flex items-center gap-2 text-xs active:scale-95"
                        >
                          <CheckSquare className="w-4 h-4" />
                          <span>Practice Unit MCQs →</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'flashcards_lab' && (
                <div className="space-y-12">
                  {/* Top Quick-Jump Navigation Pills for Flashcards & Lab */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] shrink-0 font-mono">Quick Jump:</span>
                    <button
                      onClick={() => {
                        const el = document.getElementById('viva-deck-section');
                        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-brand-500" />
                      <span>3D Viva Deck</span>
                    </button>
                    <button
                      onClick={() => {
                        const el = document.getElementById('interactive-lab-section');
                        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold transition shrink-0 flex items-center gap-1"
                    >
                      <FlaskConical className="w-3 h-3 text-indigo-500" />
                      <span>Interactive Clinical / CS Workbench</span>
                    </button>
                    <button
                      onClick={() => {
                        const el = document.getElementById('interactive-concept-graphs-section');
                        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="px-3 py-1 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300 font-bold transition shrink-0 flex items-center gap-1"
                    >
                      <LineChart className="w-3 h-3 text-cyan-500" />
                      <span>Interactive Concept Graphs</span>
                    </button>
                  </div>

                  <div id="viva-deck-section" className="scroll-mt-36">
                    <div className="mb-6 flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                          Interactive Viva Flashcards
                        </h3>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">
                        {unit.flashcards?.length || 0} Cards Available
                      </span>
                    </div>
                    <InteractiveFlashcardDeck flashcards={unit.flashcards} unitId={effectiveId} />
                  </div>

                  <div id="interactive-lab-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
                    <div className="mb-6 flex items-center gap-2">
                      <FlaskConical className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                        Live ICU Monitor &amp; Digital Logic Workbench
                      </h3>
                    </div>
                    <InteractiveDomainSim
                      isMedical={unit.subject_code?.startsWith('ANAT') || unit.subject_code?.startsWith('FON') || unit.subject_code?.startsWith('MICR') || unit.subject_code?.startsWith('PHARM')}
                      subjectCode={unit.subject_code || 'ANAT-101'}
                    />
                  </div>

                  {/* Interactive SVG Image-Occlusion / Pin-Drop Diagram Lab */}
                  <div id="diagram-quiz-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
                    <div className="mb-6 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                        Interactive Visual Diagram &amp; Image-Occlusion Lab
                      </h3>
                    </div>
                    <VisualDiagramQuiz
                      defaultTrack={unit.subject_code?.startsWith('CS') || unit.subject_code?.startsWith('EE') ? 'BS CS' : 'BSN'}
                    />
                  </div>

                  {/* Web-Audio ECG & Algorithm Memory Debugger */}
                  <div id="clinical-code-visualizer-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
                    <div className="mb-6 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                        Web-Audio ECG/Auscultation &amp; Algorithm Memory Debugger
                      </h3>
                    </div>
                    <ClinicalCodeVisualizer
                      defaultDomain={unit.subject_code?.startsWith('CS') || unit.subject_code?.startsWith('EE') ? 'cs' : 'medical'}
                    />
                  </div>

                  {/* Interactive Cause-and-Effect Concept Graphs (Phase 42) */}
                  <div id="interactive-concept-graphs-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
                    <VisualConceptGraphs
                      isMedical={unit.subject_code?.startsWith('ANAT') || unit.subject_code?.startsWith('FON') || unit.subject_code?.startsWith('MICR') || unit.subject_code?.startsWith('PHARM') || unit.subject_code?.startsWith('NURS')}
                      subjectCode={unit.subject_code || 'ANAT-101'}
                      unitTitle={unit.title}
                    />
                  </div>

                  {/* Bottom Practice MCQs Button */}
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <Link
                      to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
                      className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl shadow-xs transition flex items-center gap-2 text-xs active:scale-95"
                    >
                      <CheckSquare className="w-4 h-4" />
                      <span>Practice Unit MCQs →</span>
                    </Link>
                  </div>
                </div>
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
            <aside className="hidden xl:block sticky top-36 p-5 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200/90 dark:border-surface-darkborder shadow-xs space-y-3">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                <ListTree className="w-4 h-4 text-brand-500 shrink-0" />
                <span>On This Page</span>
              </div>
              <nav className="space-y-1 text-xs max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
                {tableOfContents.map((h, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const el = document.getElementById(h.id);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className={`w-full text-left py-1.5 px-2 rounded-lg transition line-clamp-1 ${h.level === 3
                      ? 'pl-4 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      : 'font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-brand-600 dark:hover:text-brand-400'
                      }`}
                  >
                    {h.title}
                  </button>
                ))}
              </nav>
            </aside>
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
      <AnimatePresence>
        {toolbarPos && selectedText && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'absolute',
              top: `${toolbarPos.top}px`,
              left: `${toolbarPos.left}px`,
              transform: 'translateX(-50%)',
            }}
            className="z-50 flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/95 dark:bg-slate-800/95 text-white shadow-2xl border border-slate-700/80 backdrop-blur-md text-xs select-none pointer-events-auto"
          >
            {/* Color Swatches for Highlighting */}
            <div className="flex items-center gap-1 px-1.5 py-0.5 border-r border-slate-700">
              <span className="text-[10px] font-bold text-slate-400 mr-1 flex items-center gap-1">
                <Highlighter className="w-3 h-3 text-amber-400" />
              </span>
              <button
                onClick={() => addHighlight('Amber')}
                className="w-4 h-4 rounded-full bg-amber-400 hover:scale-125 transition-transform"
                title="Highlight in Amber"
              />
              <button
                onClick={() => addHighlight('Teal')}
                className="w-4 h-4 rounded-full bg-teal-400 hover:scale-125 transition-transform"
                title="Highlight in Teal"
              />
              <button
                onClick={() => addHighlight('Rose')}
                className="w-4 h-4 rounded-full bg-rose-400 hover:scale-125 transition-transform"
                title="Highlight in Rose"
              />
            </div>

            {/* Explain in Roman Urdu */}
            <button
              onClick={handleExplainSelected}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition flex items-center gap-1.5 whitespace-nowrap active:scale-95"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Explain in Roman Urdu</span>
            </button>

            {/* Create Viva Flashcard */}
            <button
              onClick={handleCreateFlashcard}
              className="px-2.5 py-1 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold transition flex items-center gap-1.5 whitespace-nowrap active:scale-95"
            >
              <Plus className="w-3 h-3" />
              <span>Create Viva (+15 XP)</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification Toast for Highlights & Flashcards */}
      <AnimatePresence>
        {highlightToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white border border-slate-800 text-xs font-bold shadow-xl flex items-center gap-2 backdrop-blur-md"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{highlightToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Saved Highlights Drawer */}
      <AnimatePresence>
        {showHighlightsDrawer && (
          <div className="fixed inset-y-0 right-0 z-50 w-80 sm:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Highlighter className="w-4 h-4 text-amber-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    Saved Unit Highlights ({highlights.length})
                  </h3>
                </div>
                <button
                  onClick={() => setShowHighlightsDrawer(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
                {highlights.map((h) => (
                  <div
                    key={h.id}
                    className={`p-3 rounded-xl border text-xs leading-relaxed ${h.color === 'Teal'
                      ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-900/60 text-teal-950 dark:text-teal-200'
                      : h.color === 'Rose'
                        ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-950 dark:text-rose-200'
                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-200'
                      }`}
                  >
                    <p className="italic">"{h.text}"</p>
                    <div className="mt-2 flex items-center justify-between text-[10px] opacity-75">
                      <span>{h.color} • {h.created_at}</span>
                      <button
                        onClick={() => removeHighlight(h.id)}
                        className="text-rose-600 hover:underline font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Fullscreen Zen Focus Mode Canvas (F shortcut) */}
      <AnimatePresence>
        {isZenMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 overflow-y-auto ${getSurfaceClass()} transition-colors`}
          >
            {/* Top Zen Reading Progress Bar */}
            <motion.div
              className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-600 via-indigo-500 to-emerald-400 origin-left z-60"
              style={{ scaleX }}
            />

            {/* Top Minimal Zen Header */}
            <div className="sticky top-0 z-40 px-6 py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  Zen Focus
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-sm hidden sm:inline">
                  {unit.subject_name} • Unit {unit.unit_number}: {unit.title}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Soft Academic Serif Toggle */}
                <button
                  onClick={() => setIsSerif(!isSerif)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border transition ${isSerif
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  title="Toggle Soft Serif Font"
                >
                  <span className="font-serif">Serif Font</span>
                </button>

                {/* Font Size Selector */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-slate-600 dark:text-slate-300">
                  <button
                    onClick={() => setFontSize('compact')}
                    className={`px-2 py-0.5 rounded-lg text-xs font-bold transition ${fontSize === 'compact' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xs' : ''}`}
                  >
                    15px
                  </button>
                  <button
                    onClick={() => setFontSize('comfort')}
                    className={`px-2 py-0.5 rounded-lg text-xs font-bold transition ${fontSize === 'comfort' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xs' : ''}`}
                  >
                    17px
                  </button>
                  <button
                    onClick={() => setFontSize('large')}
                    className={`px-2 py-0.5 rounded-lg text-xs font-bold transition ${fontSize === 'large' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xs' : ''}`}
                  >
                    19px
                  </button>
                </div>

                {/* Surface Themes */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                  <button
                    onClick={() => setSurfaceTheme('white')}
                    className={`w-5 h-5 rounded-md bg-white border ${surfaceTheme === 'white' ? 'ring-2 ring-brand-500' : 'border-slate-300'}`}
                    title="White"
                  />
                  <button
                    onClick={() => setSurfaceTheme('sepia')}
                    className={`w-5 h-5 rounded-md bg-[#FBF8F1] border ${surfaceTheme === 'sepia' ? 'ring-2 ring-amber-500' : 'border-[#E7E5E4]'}`}
                    title="Warm Sepia"
                  />
                  <button
                    onClick={() => setSurfaceTheme('slate')}
                    className={`w-5 h-5 rounded-md bg-[#0B0F19] border ${surfaceTheme === 'slate' ? 'ring-2 ring-indigo-400' : 'border-slate-700'}`}
                    title="Slate"
                  />
                </div>

                {/* Exit Zen Button */}
                <button
                  onClick={() => setIsZenMode(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-bold transition flex items-center gap-1.5 shadow-xs whitespace-nowrap active:scale-95"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Exit Zen (Esc / F)</span>
                </button>
              </div>
            </div>

            {/* Centered Distraction-Free Reading Canvas */}
            <div className={`max-w-3xl mx-auto py-12 px-6 sm:px-8 space-y-6 ${isSerif ? 'font-serif' : 'font-sans'}`}>
              <div className="text-center pb-6 border-b border-slate-200/60 dark:border-slate-800">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {unit.subject_code} • {unit.subject_name}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                  {unit.title}
                </h1>
              </div>

              <MarkdownViewer
                content={
                  activeTab === 'past_papers'
                    ? unit.past_papers_markdown
                    : unit.notes_markdown
                }
                fontSizeClass={getFontSizeClass()}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          OFFICIAL 1-CLICK PRINTABLE 2-PAGE A4 REVISION SHEET
          Visible ONLY during window.print() via @media print in index.css
          ========================================================= */}
      {unit && (
        <div className="hidden print-only p-8 text-black bg-white space-y-6">
          {/* Header */}
          <div className="border-b-2 border-black pb-3 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold font-serif tracking-tight">
                PrepVault PK • Official Student Revision Sheet
              </h1>
              <p className="text-xs text-gray-700 font-semibold">
                {unit.subject_name} ({unit.subject_code}) • Unit {unit.unit_number}: {unit.title}
              </p>
              {unit.reference_textbook && (
                <p className="text-[11px] text-gray-600 italic">
                  Reference Textbook: {unit.reference_textbook}
                </p>
              )}
            </div>
            <div className="text-right text-xs">
              <p className="font-bold font-mono">Exam Blueprint Revision</p>
              <p className="text-gray-500">{new Date().toLocaleDateString('en-GB')}</p>
            </div>
          </div>

          {/* 5 Must-Know Key Points */}
          {unit.executive_summary?.key_points && (
            <div className="space-y-2 no-break">
              <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
                1. 5 Golden Exam Key Points
              </h2>
              <ol className="list-decimal list-inside text-xs space-y-1.5 text-gray-900 leading-relaxed">
                {unit.executive_summary.key_points.map((pt, idx) => (
                  <li key={idx}><span className="font-semibold">{pt}</span></li>
                ))}
              </ol>
            </div>
          )}

          {/* Memory Mnemonic & Core Rule */}
          {(unit.executive_summary?.mnemonic || unit.executive_summary?.core_rule_formula) && (
            <div className="grid grid-cols-2 gap-4 no-break border border-gray-300 p-3 rounded-lg bg-gray-50">
              {unit.executive_summary?.mnemonic && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase text-gray-700">
                    {unit.executive_summary.mnemonic_title || 'Memory Mnemonic'}
                  </h3>
                  <p className="text-xs font-bold font-mono text-gray-900 mt-0.5">
                    {unit.executive_summary.mnemonic}
                  </p>
                  {unit.executive_summary.mnemonic_explanation && (
                    <p className="text-[10px] text-gray-600 mt-1">
                      {unit.executive_summary.mnemonic_explanation}
                    </p>
                  )}
                </div>
              )}
              {unit.executive_summary?.core_rule_formula && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase text-gray-700">
                    Core Formula / Clinical Rule
                  </h3>
                  <p className="text-xs font-mono font-bold text-gray-900 mt-0.5">
                    {unit.executive_summary.core_rule_formula}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step-by-Step Flow Pathway */}
          {unit.executive_summary?.pathway_flow && unit.executive_summary.pathway_flow.length > 0 && (
            <div className="space-y-1.5 no-break">
              <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
                2. Step-by-Step Mechanism Pathway
              </h2>
              <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                {unit.executive_summary.pathway_flow.map((step, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <span className="px-2 py-0.5 rounded border border-gray-400 bg-gray-100 font-semibold text-gray-900">
                      {step}
                    </span>
                    {sIdx < unit.executive_summary.pathway_flow.length - 1 && (
                      <span className="text-gray-500 font-bold">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Notes Summary */}
          <div className="space-y-2 no-break print-page-break">
            <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
              3. High-Yield Academic Summary
            </h2>
            <div className="text-xs text-gray-900 leading-relaxed space-y-2">
              {unit.notes_markdown?.split('\n\n').slice(0, 6).map((para, pIdx) => (
                <p key={pIdx}>{para.replace(/[#*`_]/g, '')}</p>
              ))}
            </div>
          </div>

          {/* Sticky Notes Recorded for this Unit */}
          {(() => {
            const notes = JSON.parse(localStorage.getItem(`prepvault_sticky_notes_${effectiveId}`) || '[]');
            if (notes.length === 0) return null;
            return (
              <div className="space-y-1.5 no-break">
                <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
                  4. Student Sticky Notes ({notes.length})
                </h2>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {notes.map((n) => (
                    <div key={n.id} className="p-2 border border-gray-300 rounded bg-amber-50 text-gray-900">
                      <p className="font-semibold">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Verification Sign-Off */}
          <div className="pt-4 border-t border-gray-400 flex items-center justify-between text-[10px] text-gray-600">
            <span>PrepVault PK • Original supplementary study material</span>
            <span>Personal study copy</span>
          </div>
        </div>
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
