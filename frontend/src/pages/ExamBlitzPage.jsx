import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Timer, Trophy, Flame, RotateCcw, Award, CheckCircle2, 
  Volume2, Sparkles, Building2, ChevronRight, Play 
} from 'lucide-react';
import { soundSynth, triggerConfettiBurst, triggerDualCannons } from '../utils/audioSynth';
import { gamificationAPI } from '../api/client';
import { Link } from 'react-router-dom';

const DECKS = {
  bsn: {
    name: "BSN Nursing: High-Yield Medical Deck",
    accent: "from-emerald-600 to-teal-700",
    pairs: [
      { id: 1, term: "SA Node", match: "Pacemaker (60-100 bpm)" },
      { id: 2, term: "Simple Squamous", match: "Alveolar Blood-Air Barrier" },
      { id: 3, term: "Na+/K+ ATPase", match: "3 Na+ OUT, 2 K+ IN" },
      { id: 4, term: "S1 Heart Sound", match: "Mitral & Tricuspid Closure" },
      { id: 5, term: "S2 Heart Sound", match: "Aortic & Pulmonic Closure" },
      { id: 6, term: "Urothelium", match: "Bladder Umbrella Cells" },
      { id: 7, term: "Ejection Fraction", match: "Normal: 55% to 70%" },
      { id: 8, term: "Sarcoplasmic Reticulum", match: "Myocyte Ca2+ Storage" }
    ]
  },
  bscs: {
    name: "BS CS: Digital Logic & Hardware Deck",
    accent: "from-blue-600 to-indigo-700",
    pairs: [
      { id: 1, term: "74138 IC", match: "3-to-8 Active-LOW Decoder" },
      { id: 2, term: "Race-Around Hazard", match: "tp > tpd in Level JK Flip-Flop" },
      { id: 3, term: "7474 IC", match: "Dual Edge-Triggered D Flip-Flop" },
      { id: 4, term: "D Flip-Flop Logic", match: "Q(next) = D" },
      { id: 5, term: "T Flip-Flop Logic", match: "Q(next) = T ⊕ Q" },
      { id: 6, term: "74194 IC", match: "4-bit Universal Shift Register" },
      { id: 7, term: "7490 IC", match: "Asynchronous Decade BCD Counter" },
      { id: 8, term: "Arithmetic Overflow", match: "V = Cin ⊕ Cout" }
    ]
  }
};

export default function ExamBlitzPage() {
  const [selectedDeckKey, setSelectedDeckKey] = useState('bsn');
  const [gameState, setGameState] = useState('ready'); // 'ready' | 'playing' | 'gameover'
  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [highScore, setHighScore] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shakingCardUid, setShakingCardUid] = useState(null);
  const [floatingXp, setFloatingXp] = useState([]);

  // Load high score from storage or profile
  useEffect(() => {
    gamificationAPI.getProfile().then((res) => {
      if (res.data.blitz_high_score) {
        setHighScore(res.data.blitz_high_score);
      }
    }).catch(() => {});
  }, []);

  // Timer Countdown
  useEffect(() => {
    let timer = null;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleGameOver();
            return 0;
          }
          if (prev <= 10) soundSynth.playTick();
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const startBlitz = (deckKey = selectedDeckKey) => {
    soundSynth.init();
    setSelectedDeckKey(deckKey);
    const deck = DECKS[deckKey];
    
    // Create 16 cards (8 terms + 8 matches)
    const cardList = [];
    deck.pairs.forEach((p) => {
      cardList.push({ uid: `term-${p.id}`, pairId: p.id, text: p.term, type: 'term' });
      cardList.push({ uid: `match-${p.id}`, pairId: p.id, text: p.match, type: 'match' });
    });

    // Shuffle cards
    cardList.sort(() => Math.random() - 0.5);

    setCards(cardList);
    setMatchedIds(new Set());
    setSelectedCard(null);
    setScore(0);
    setCombo(1);
    setTimeLeft(60);
    setGameState('playing');
  };

  const handleCardClick = (card) => {
    if (gameState !== 'playing') return;
    if (matchedIds.has(card.pairId)) return;
    if (selectedCard && selectedCard.uid === card.uid) return;

    soundSynth.init();

    if (!selectedCard) {
      setSelectedCard(card);
      return;
    }

    // Compare with previously selected card
    if (selectedCard.pairId === card.pairId && selectedCard.type !== card.type) {
      // Correct Match!
      soundSynth.playSuccess();
      const points = 100 * combo;
      setScore((s) => s + points);
      setCombo((c) => Math.min(4, c + 1));
      
      const nextMatched = new Set(matchedIds);
      nextMatched.add(card.pairId);
      setMatchedIds(nextMatched);
      setSelectedCard(null);

      // Spawn floating XP badge
      setFloatingXp((prev) => [...prev, { id: Date.now() + Math.random(), cardUid: card.uid, text: `+${points} XP` }]);
      setTimeout(() => {
        setFloatingXp((prev) => prev.slice(1));
      }, 1000);

      if (combo >= 2) {
        soundSynth.playCombo();
      }

      // Check if all 8 pairs matched
      if (nextMatched.size === 8) {
        soundSynth.playLevelUp();
        triggerDualCannons();
        // Add 15 second bonus + finish
        setScore((s) => s + 500);
        handleGameOver(score + points + 500);
      }
    } else {
      // Mismatch - trigger shake & error sound
      soundSynth.playError();
      setShakingCardUid(card.uid);
      setTimeout(() => setShakingCardUid(null), 450);
      setCombo(1);
      setSelectedCard(null);
    }
  };

  const handleGameOver = async (finalScore = score) => {
    setGameState('gameover');
    soundSynth.playLevelUp();
    if (finalScore > highScore) {
      setHighScore(finalScore);
      triggerDualCannons();
    } else if (matchedIds.size >= 4) {
      triggerConfettiBurst();
    }

    setIsSubmitting(true);
    try {
      const res = await gamificationAPI.submitBlitzScore(finalScore, matchedIds.size);
      setEarnedXp(res.data.xp_earned);
    } catch (err) {
      setEarnedXp(Math.max(30, Math.floor(finalScore * 0.25)));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-brand-600 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900 text-amber-300 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400 fill-current shrink-0" />
              <span>Arcade Mode</span>
            </span>
            <span className="text-xs text-amber-100 font-semibold">60-Second Rapid Match</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            Exam Blitz Arena
          </h1>
          <p className="text-xs sm:text-sm text-amber-100 max-w-lg mt-1">
            Match high-yield medical and CS concepts against the clock. Build combos to rack up massive scores and earn XP for your university!
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/20">
          <div className="text-left sm:text-right">
            <span className="text-[10px] font-bold text-amber-200 uppercase tracking-wider">Your High Score</span>
            <div className="text-2xl font-black font-mono tracking-tight text-white">
              {highScore.toLocaleString()} pts
            </div>
          </div>
          <Link
            to="/dashboard"
            className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold transition-colors"
          >
            ← Exit to Dashboard
          </Link>
        </div>
      </div>

      {/* Game State: Ready Screen */}
      {gameState === 'ready' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-lg space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-inner">
            <Zap className="w-8 h-8 animate-pulse" />
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Select Your Examination Deck
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pick your discipline. You will have exactly 60 seconds to link 8 concepts with their definitions.
            </p>
          </div>

          {/* Deck Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto text-left">
            <button
              onClick={() => setSelectedDeckKey('bsn')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col justify-between ${
                selectedDeckKey === 'bsn'
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                  BS Nursing
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {DECKS.bsn.name}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Cardiovascular, Epithelial Histology, Na/K ATPase, and Hemodynamics.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-600">
                <span>8 High-Yield Pairs</span>
                <span>Select →</span>
              </div>
            </button>

            <button
              onClick={() => setSelectedDeckKey('bscs')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col justify-between ${
                selectedDeckKey === 'bscs'
                  ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-300'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                  BS Computer Science
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {DECKS.bscs.name}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Decoders, Flip-Flops, Counters, Shift Registers, and Overflow.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-bold text-blue-600">
                <span>8 High-Yield Pairs</span>
                <span>Select →</span>
              </div>
            </button>
          </div>

          <button
            onClick={() => startBlitz(selectedDeckKey)}
            className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-brand-600 hover:from-amber-600 hover:to-brand-700 text-white font-black text-base rounded-2xl shadow-xl shadow-brand-500/25 transition-all hover:scale-105 inline-flex items-center gap-2"
          >
            <Play className="w-5 h-5 fill-white" />
            Start 60s Blitz!
          </button>
        </div>
      )}

      {/* Game State: Active Gameplay */}
      {gameState === 'playing' && (
        <div className="space-y-4">
          {/* Status Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-rose-500 font-mono font-black text-xl">
                <Timer className="w-5 h-5" />
                <span>{timeLeft}s</span>
              </div>

              {combo > 1 && (
                <motion.span
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-400 text-slate-950 flex items-center gap-1 shadow-md ring-2 ring-amber-300"
                >
                  <Flame className="w-3.5 h-3.5 fill-current shrink-0 text-amber-800" />
                  <span>{combo}x Combo!</span>
                </motion.span>
              )}
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Current Score</span>
                <div className="text-xl font-mono font-black text-brand-600 dark:text-brand-400">
                  {score} pts
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Matched</span>
                <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {matchedIds.size} / 8 Pairs
                </div>
              </div>
            </div>
          </div>

          {/* Time Progress Bar */}
          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                timeLeft <= 10 ? 'bg-rose-500' : 'bg-amber-500'
              }`}
              style={{ width: `${(timeLeft / 60) * 100}%` }}
            ></div>
          </div>

          {/* Card Matching Grid (4x4) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {cards.map((c) => {
              const isMatched = matchedIds.has(c.pairId);
              const isSelected = selectedCard?.uid === c.uid;

              return (
                <motion.button
                  key={c.uid}
                  onClick={() => handleCardClick(c)}
                  disabled={isMatched}
                  animate={shakingCardUid === c.uid ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                  transition={{ duration: 0.35 }}
                  whileTap={!isMatched ? { scale: 0.96 } : {}}
                  className={`min-h-[96px] sm:min-h-[110px] p-3.5 rounded-2xl border-2 font-semibold text-xs transition-all flex flex-col items-center justify-center text-center relative overflow-hidden select-none ${
                    isMatched
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 opacity-60 cursor-default scale-95'
                      : isSelected
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 scale-105 shadow-lg ring-2 ring-amber-400/50'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-400 dark:hover:border-slate-600 text-slate-800 dark:text-slate-200 shadow-sm hover:scale-[1.02]'
                  }`}
                >
                  <AnimatePresence>
                    {floatingXp.filter((fx) => fx.cardUid === c.uid).map((fx) => (
                      <motion.span
                        key={fx.id}
                        initial={{ opacity: 1, y: 0, scale: 0.9 }}
                        animate={{ opacity: 0, y: -35, scale: 1.1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.85 }}
                        className="absolute inset-0 flex items-center justify-center bg-emerald-600/90 text-white font-mono font-black text-sm z-20 rounded-xl"
                      >
                        {fx.text}
                      </motion.span>
                    ))}
                  </AnimatePresence>

                  <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                    {c.type === 'term' ? 'Concept' : 'Definition'}
                  </span>
                  <span className="leading-snug">{c.text}</span>
                  {isMatched && (
                    <span className="absolute top-1.5 right-1.5 text-emerald-500">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Game State: Game Over Screen */}
      {gameState === 'gameover' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-xl space-y-6 animate-in zoom-in-95 duration-200">
          <div className="w-20 h-20 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto ring-8 ring-amber-400/10">
            <Trophy className="w-10 h-10 animate-bounce" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-black uppercase tracking-widest text-brand-600 dark:text-brand-400">
              Round Completed!
            </span>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">
              {score.toLocaleString()} Points
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {matchedIds.size === 8
                ? 'Flawless Victory! You mastered all 8 pairs before time ran out.'
                : `You successfully matched ${matchedIds.size} out of 8 high-yield pairs.`}
            </p>
          </div>

          {/* XP & High Score Badge */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 max-w-sm mx-auto flex items-center justify-around text-xs">
            <div>
              <span className="text-slate-400 font-bold block">XP Awarded</span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                +{earnedXp} XP
              </span>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-700"></div>
            <div>
              <span className="text-slate-400 font-bold block">Pairs Cleared</span>
              <span className="text-lg font-black text-brand-600 dark:text-brand-400">
                {matchedIds.size} / 8
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => startBlitz(selectedDeckKey)}
              className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md transition-all hover:scale-105 flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
            <Link
              to="/dashboard"
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl transition-colors"
            >
              View Leaderboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

