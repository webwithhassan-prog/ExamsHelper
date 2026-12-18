import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Shield, Heart, Swords, Zap, Scissors, Snowflake,
  Lightbulb, Trophy, Sparkles, RotateCcw, CheckCircle2,
  AlertTriangle, Crown, Play, ArrowLeft, Award, Flame
} from 'lucide-react';
import { playLevelUpChime, playSuccessChime, playWrongThud, triggerDualCannons } from '../utils/audioSynth';
import { gamificationAPI, mcqAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

const BOSSES = [
  {
    id: 'prof_tariq',
    name: 'Prof. Tariq — The UHS Anatomy External',
    title: 'Senior Medical Board Examiner (UHS Lahore)',
    maxHp: 500,
    avatarBadge: 'UHS Allied Health & Nursing',
    accentColor: 'from-emerald-600 via-teal-700 to-slate-900',
    dialogue: 'Let us see if you actually understand myocardial conduction, candidate, or if you merely memorized past papers!',
    defeatQuote: 'Impressed. Your clinical and anatomical retention meets UHS Gold Medal standards.',
    subject: 'ANAT-101',
    questions: [
      {
        q: 'Which heart valve closure is responsible for generating the S1 ("lub") cardiac sound?',
        options: ['Mitral and Tricuspid Valves', 'Aortic and Pulmonic Valves', 'Eustachian Valve', 'Thebesian Valve'],
        correct: 0,
        hint: 'S1 marks the onset of ventricular systole when the atrioventricular valves snap shut against rising pressure.'
      },
      {
        q: 'What is the electrogenic stoichiometry of the Na+/K+ ATPase pump in plasma membranes?',
        options: ['3 Na+ OUT, 2 K+ IN', '2 Na+ OUT, 3 K+ IN', '3 Na+ IN, 3 K+ OUT', '1 Na+ OUT, 1 K+ IN'],
        correct: 0,
        hint: 'It pumps more positive charges outside the cell than inside, generating a net negative resting membrane potential.'
      },
      {
        q: 'Which epithelial tissue forms the blood-air barrier in pulmonary alveoli?',
        options: ['Simple Squamous Epithelium', 'Stratified Squamous Keratinized', 'Simple Columnar Ciliated', 'Transitional Urothelium'],
        correct: 0,
        hint: 'It must be ultra-thin (Type I pneumocytes) to allow rapid passive gas diffusion.'
      },
      {
        q: 'What is the standard adult urine output threshold indicating acute oliguria?',
        options: ['< 30 mL / hour (< 0.5 mL/kg/hr)', '< 100 mL / hour', '< 5 mL / hour', '< 60 mL / hour'],
        correct: 0,
        hint: 'Standard medical threshold is 400 mL per 24 hours, which equates to roughly under 30 mL/hr.'
      },
      {
        q: 'Which cardiac chamber generates the highest peak systolic pressure in normal physiology?',
        options: ['Left Ventricle (120 mmHg)', 'Right Ventricle (25 mmHg)', 'Left Atrium (10 mmHg)', 'Right Atrium (4 mmHg)'],
        correct: 0,
        hint: 'It must overcome high systemic vascular resistance across the entire human systemic circulation.'
      }
    ]
  },
  {
    id: 'dr_logic',
    name: 'Dr. Logic — The 2\'s Complement & K-Map Overlord',
    title: 'Principal Hardware Architect (FAST-NUCES)',
    maxHp: 500,
    avatarBadge: 'FAST-NUCES CS Board',
    accentColor: 'from-blue-600 via-indigo-700 to-slate-900',
    dialogue: 'Every bug in your Boolean reduction is a zero on your transcript! Show me your prime implicants!',
    defeatQuote: 'Optimal minimization achieved! Not even a single race hazard was detected in your circuitry.',
    subject: 'CS-102',
    questions: [
      {
        q: 'In a 4-variable K-Map, cells m0, m2, m8, and m10 combine to form which simplified product term?',
        options: ['B\' · D\'', 'A\' · C\'', 'B · D', 'A · B\''],
        correct: 0,
        hint: 'Notice this is the famous 4-corner wrap-around grouping where variables B and D are zero in both extremes.'
      },
      {
        q: 'In signed 8-bit two\'s complement arithmetic, what condition proves an arithmetic overflow has occurred?',
        options: ['Carry into MSB XOR Carry out of MSB (V = Cin ^ Cout = 1)', 'Carry out of MSB is 1', 'Result is 0x00', 'Parity bit is odd'],
        correct: 0,
        hint: 'An overflow happens when two like-signed operands produce an opposite-signed result.'
      },
      {
        q: 'What is the exact Boolean expression for the Sum output of a 1-bit Full Adder?',
        options: ['A XOR B XOR Cin', 'A AND B AND Cin', 'A + B + Cin', '(A XOR B) AND Cin'],
        correct: 0,
        hint: 'The sum is 1 whenever an odd number of inputs are high.'
      },
      {
        q: 'Which integrated circuit (IC) is universally recognized as the 3-to-8 active-LOW Decoder in TTL logic?',
        options: ['74138', '7474', '74194', '7490'],
        correct: 0,
        hint: 'A staple question on every PU and FAST digital hardware examination.'
      },
      {
        q: 'What is the two\'s complement representation of decimal -1 in an 8-bit byte?',
        options: ['11111111 (0xFF)', '10000001', '00000001', '10000000'],
        correct: 0,
        hint: 'Taking 00000001, inverting gives 11111110, adding 1 gives all ones.'
      }
    ]
  },
  {
    id: 'titan_dsa',
    name: 'The DSA Pointer Segmentation Titan',
    title: 'Algorithms & OS Chief Examiner (NUST & PU CIT)',
    maxHp: 500,
    avatarBadge: 'NUST SEECS & PU CIT',
    accentColor: 'from-purple-600 via-rose-700 to-slate-900',
    dialogue: 'Segmentation fault (core dumped)! You will never balance this Red-Black Tree in log(N) time!',
    defeatQuote: 'Heap allocation verified. Zero memory leaks detected in your runtime stack. You pass!',
    subject: 'CS-202',
    questions: [
      {
        q: 'In a 0-indexed binary heap array, what is the index of the parent node for any element at index i?',
        options: ['floor((i - 1) / 2)', '2 * i + 1', '2 * i + 2', 'i / 2'],
        correct: 0,
        hint: 'The root is at 0, its children are at 1 and 2.'
      },
      {
        q: 'What is the worst-case time complexity of QuickSort when the pivot chosen is always the maximum element?',
        options: ['O(N^2)', 'O(N log N)', 'O(N)', 'O(log N)'],
        correct: 0,
        hint: 'The partition becomes completely skewed into N subproblems of size N-1.'
      },
      {
        q: 'Which tree balancing algorithm enforces that no path from root to leaf has more than twice the black nodes of any other?',
        options: ['Red-Black Tree', 'AVL Tree', 'B-Tree', 'Splay Tree'],
        correct: 0,
        hint: 'Named after the binary colors assigned to each pointer node.'
      },
      {
        q: 'What bitwise operation is used to check if an integer n > 0 is an exact power of 2 in O(1) time?',
        options: ['(n & (n - 1)) == 0', '(n | (n - 1)) == 0', 'n ^ (n + 1)', 'n >> 1 == 0'],
        correct: 0,
        hint: 'Powers of two have exactly one bit set; subtracting 1 turns that bit to 0 and all lower bits to 1.'
      },
      {
        q: 'In C++, what causes a dangling pointer bug?',
        options: ['Deallocating memory with delete/free while a pointer still references that address', 'Failing to initialize a pointer to NULL', 'Casting a void pointer to an int', 'Dereferencing the nullptr'],
        correct: 0,
        hint: 'The memory block has been returned to the OS heap, but the pointer still holds the raw address.'
      }
    ]
  }
];

export const BossBattlePage = () => {
  const { user, activeTrack } = useAuth();
  const [selectedBossIndex, setSelectedBossIndex] = useState(activeTrack === 'BSN' ? 0 : 1);
  const [gameState, setGameState] = useState('lobby'); // 'lobby', 'battle', 'victory', 'defeat'

  // Battle State
  const [studentHp, setStudentHp] = useState(100);
  const [bossHp, setBossHp] = useState(500);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [isCritical, setIsCritical] = useState(false);
  const [questionTimer, setQuestionTimer] = useState(15);
  const [timerFrozen, setTimerFrozen] = useState(false);

  // Power-Ups (1 use per battle)
  const [used5050, setUsed5050] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState([]);
  const [usedFreeze, setUsedFreeze] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const activeBoss = BOSSES[selectedBossIndex];
  const currentQ = activeBoss.questions[currentQuestionIndex % activeBoss.questions.length];

  // Question Timer Countdown
  useEffect(() => {
    let interval = null;
    if (gameState === 'battle' && !isAnswered && !timerFrozen && questionTimer > 0) {
      interval = setInterval(() => {
        setQuestionTimer((t) => {
          if (t <= 1) {
            handleOptionSelect(-1); // Timed out = wrong
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, isAnswered, timerFrozen, questionTimer]);

  const startBattle = (bossIdx) => {
    setSelectedBossIndex(bossIdx);
    setStudentHp(100);
    setBossHp(500);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setShakeScreen(false);
    setIsCritical(false);
    setQuestionTimer(15);
    setTimerFrozen(false);
    setUsed5050(false);
    setEliminatedOptions([]);
    setUsedFreeze(false);
    setUsedHint(false);
    setShowHint(false);
    setGameState('battle');
  };

  const handleOptionSelect = (optionIdx) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedOption(optionIdx);

    const isCorrect = optionIdx === currentQ.correct;

    if (isCorrect) {
      playSuccessChime();
      const critical = questionTimer >= 9; // Answered in <= 6 seconds
      setIsCritical(critical);
      const damage = critical ? 150 : 100;
      const nextBossHp = Math.max(0, bossHp - damage);
      setBossHp(nextBossHp);

      if (nextBossHp <= 0) {
        // Victory!
        setTimeout(() => {
          playLevelUpChime();
          triggerDualCannons();
          setGameState('victory');
          gamificationAPI.awardXP(250, 'boss_victory', `Defeated ${activeBoss.name}`).catch(() => {});
        }, 1200);
        return;
      }
    } else {
      // Wrong answer - Boss strikes back!
      playWrongThud();
      setShakeScreen(true);
      setTimeout(() => setShakeScreen(false), 500);
      const nextStudentHp = Math.max(0, studentHp - 25);
      setStudentHp(nextStudentHp);

      if (nextStudentHp <= 0) {
        // Defeat!
        setTimeout(() => {
          setGameState('defeat');
        }, 1200);
        return;
      }
    }

    // Advance to next question after brief pause
    setTimeout(() => {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setIsCritical(false);
      setQuestionTimer(15);
      setEliminatedOptions([]);
      setShowHint(false);
    }, 1800);
  };

  // Power-Up: 50/50
  const handlePowerUp5050 = () => {
    if (used5050 || isAnswered) return;
    playSuccessChime();
    setUsed5050(true);
    const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== currentQ.correct);
    // Eliminate 2 wrong indices
    setEliminatedOptions(wrongIndices.slice(0, 2));
  };

  // Power-Up: Freeze Timer 10s
  const handlePowerUpFreeze = () => {
    if (usedFreeze || isAnswered) return;
    playSuccessChime();
    setUsedFreeze(true);
    setTimerFrozen(true);
    setTimeout(() => {
      setTimerFrozen(false);
    }, 10000);
  };

  // Power-Up: Examiner Hint
  const handlePowerUpHint = () => {
    if (usedHint || isAnswered) return;
    playSuccessChime();
    setUsedHint(true);
    setShowHint(true);
  };

  return (
    <div className={`max-w-4xl mx-auto pb-16 space-y-6 ${shakeScreen ? 'animate-shake' : ''}`}>
      {/* Top Breadcrumb & Title */}
      <div className="flex items-center justify-between">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-brand-500 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit to Dashboard</span>
        </Link>
        <span className="text-xs font-mono font-bold text-amber-500 flex items-center gap-1.5">
          <Crown className="w-4 h-4" />
          <span>Final Exam Boss Arena</span>
        </span>
      </div>

      {/* ----------------- LOBBY: BOSS SELECTION ----------------- */}
      {gameState === 'lobby' && (
        <div className="space-y-6">
          <div className="p-8 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500 text-slate-950">
                <Swords className="w-5 h-5 shrink-0" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-black font-heading">
                Final Exam Boss Battle (External Examiner Mode)
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Step into the high-stakes examination viva hall. Defeat the External Examiner Boss by answering rapid past paper questions. Score critical hits in under 6 seconds, use lifelines wisely, and claim the rare <strong>Boss Slayer</strong> badge + 250 XP!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {BOSSES.map((boss, idx) => (
              <div
                key={boss.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-brand-500 transition-all card-interactive"
              >
                <div className="space-y-2.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-brand-600 dark:text-brand-400">
                    {boss.avatarBadge}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug font-heading">
                    {boss.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {boss.title}
                  </p>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-600 dark:text-slate-300 italic border border-slate-200/60 dark:border-slate-700/60">
                    "{boss.dialogue}"
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                    <span>Boss HP: {boss.maxHp}</span>
                    <span className="text-amber-500">+250 XP Loot</span>
                  </div>
                  <button
                    onClick={() => startBattle(idx)}
                    className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Swords className="w-4 h-4" />
                    <span>Challenge Boss</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ----------------- BATTLE SCREEN ----------------- */}
      {gameState === 'battle' && (
        <div className="space-y-6">
          {/* Dual Combat Health HUD */}
          <div className="p-6 rounded-3xl bg-slate-950 text-white border-2 border-slate-800 shadow-2xl space-y-4">
            {/* Boss Status Row */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-rose-400 flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-400" />
                  <span>{activeBoss.name}</span>
                </span>
                <span className="font-bold text-rose-300">{bossHp} / 500 HP</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-amber-500 to-rose-600 rounded-full"
                  animate={{ width: `${(bossHp / 500) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>

            {/* Combat Center Divider & Countdown */}
            <div className="flex items-center justify-between py-1 border-y border-slate-800/80 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                  Round {currentQuestionIndex + 1}
                </span>
                {isCritical && (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black flex items-center gap-1"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>CRITICAL HIT (-150 HP)!</span>
                  </motion.span>
                )}
              </div>

              <div className={`flex items-center gap-1.5 font-bold ${timerFrozen ? 'text-cyan-400' : questionTimer <= 5 ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`}>
                <span>Time Remaining:</span>
                <span className="text-sm font-black">{questionTimer}s</span>
                {timerFrozen && <span className="text-[10px] text-cyan-300">(FROZEN)</span>}
              </div>
            </div>

            {/* Student Shield Row */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>{user?.full_name?.split('(')[0] || 'Candidate'} (Student Shield)</span>
                </span>
                <span className="font-bold text-emerald-300">{studentHp} / 100 HP</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                  animate={{ width: `${studentHp}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>
          </div>

          {/* Question Viewport */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-heading leading-snug">
              {currentQ.q}
            </h2>

            {/* Hint Box if Used */}
            {showHint && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2"
              >
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Examiner Hint:</strong> {currentQ.hint}</span>
              </motion.div>
            )}

            {/* Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, idx) => {
                const isEliminated = eliminatedOptions.includes(idx);
                let btnStyle = 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:border-brand-500';

                if (isAnswered) {
                  if (idx === currentQ.correct) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/40 font-bold';
                  } else if (selectedOption === idx) {
                    btnStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950 text-rose-900 dark:text-rose-100 ring-2 ring-rose-500/40 font-bold line-through';
                  } else {
                    btnStyle = 'opacity-30 border-slate-200 dark:border-slate-800';
                  }
                }

                if (isEliminated) {
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-400 text-xs font-mono flex items-center justify-center opacity-40 select-none"
                    >
                      [Eliminated by 50/50]
                    </div>
                  );
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(idx)}
                    disabled={isAnswered}
                    className={`p-4 rounded-2xl border-2 text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between active:scale-[0.99] ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg font-mono font-bold flex items-center justify-center text-xs bg-black/5 dark:bg-white/10 shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </div>

                    {isAnswered && idx === currentQ.correct && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Power-Up Lifeline Buttons (1 Per Battle) */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                Combat Lifelines:
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePowerUp5050}
                  disabled={used5050 || isAnswered}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    used5050
                      ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400'
                      : 'bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-300'
                  }`}
                  title="Eliminate Two Incorrect Options"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>50/50</span>
                </button>

                <button
                  onClick={handlePowerUpFreeze}
                  disabled={usedFreeze || isAnswered}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    usedFreeze
                      ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400'
                      : 'bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 border border-cyan-300'
                  }`}
                  title="Freeze Question Timer for 10 Seconds"
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>Freeze 10s</span>
                </button>

                <button
                  onClick={handlePowerUpHint}
                  disabled={usedHint || isAnswered}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    usedHint
                      ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400'
                      : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300'
                  }`}
                  title="Reveal Examiner Hint"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Examiner Hint</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- VICTORY SCREEN ----------------- */}
      {gameState === 'victory' && (
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center max-w-lg mx-auto space-y-6">
          <div className="w-20 h-20 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto ring-8 ring-amber-400/10">
            <Trophy className="w-10 h-10 animate-bounce" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              External Boss Defeated!
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white font-heading">
              {activeBoss.name} Slain!
            </h2>
            <p className="text-xs text-slate-500 italic">
              "{activeBoss.defeatQuote}"
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-brand-600 text-white font-bold text-xs flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-200" />
              <span>Unlocked: 'Boss Slayer' Rare Badge</span>
            </div>
            <span className="font-mono font-black">+250 XP Awarded</span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setGameState('lobby')}
              className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs transition active:scale-95"
            >
              Back to Arena Lobby
            </button>
            <Link
              to="/dashboard"
              className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* ----------------- DEFEAT SCREEN ----------------- */}
      {gameState === 'defeat' && (
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center max-w-lg mx-auto space-y-6">
          <div className="w-20 h-20 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center mx-auto ring-8 ring-rose-500/10">
            <Shield className="w-10 h-10 text-rose-500" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
              Shield Depleted
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white font-heading">
              Exam Viva Failed
            </h2>
            <p className="text-xs text-slate-500">
              The external examiner deducted all your clinical marks. Review textbook notes and try again!
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => startBattle(selectedBossIndex)}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-xs transition active:scale-95"
            >
              Retry Boss Battle
            </button>
            <button
              onClick={() => setGameState('lobby')}
              className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
            >
              Arena Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BossBattlePage;

