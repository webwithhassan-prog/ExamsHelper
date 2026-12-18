import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { gamificationAPI } from '../../api/client';
import {
  Sparkles, Clock, CheckCircle2, RotateCcw, ChevronLeft, ChevronRight, Filter
} from 'lucide-react';
import { playSuccessChime, playCardFlipSound } from '../../utils/audioSynth';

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

export default InteractiveFlashcardDeck;
