import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Timer, Volume2, VolumeX, Sparkles, X, Play, Pause, RotateCcw, 
  Wind, Coffee, Award, ShieldAlert, Heart, Smile, Headphones, CloudRain, Brain, Lightbulb
} from 'lucide-react';
import { soundSynth } from '../utils/audioSynth';
import { gamificationAPI } from '../api/client';

const EQUALIZER_BARS = [
  { min: 3, max: 16, dur: 0.55 },
  { min: 3, max: 22, dur: 0.42 },
  { min: 3, max: 14, dur: 0.70 },
  { min: 3, max: 20, dur: 0.48 },
  { min: 3, max: 12, dur: 0.65 },
  { min: 3, max: 24, dur: 0.38 },
  { min: 3, max: 18, dur: 0.52 },
  { min: 3, max: 10, dur: 0.80 },
  { min: 3, max: 22, dur: 0.45 },
  { min: 3, max: 15, dur: 0.60 },
  { min: 3, max: 20, dur: 0.50 },
  { min: 3, max: 11, dur: 0.75 },
];

const EqualizerWaveform = ({ isPlaying, className = '' }) => (
  <svg width="60" height="24" viewBox="0 0 60 24" className={`overflow-visible select-none shrink-0 ${className}`}>
    {EQUALIZER_BARS.map((bar, i) => (
      <motion.rect
        key={i}
        x={i * 5}
        width="3"
        rx="1.5"
        fill="currentColor"
        className="text-emerald-500 dark:text-emerald-400"
        initial={{ height: 3, y: 21 }}
        animate={
          isPlaying
            ? {
                height: [3, bar.max, bar.min, bar.max * 0.7, 3],
                y: [21, 24 - bar.max, 24 - bar.min, 24 - bar.max * 0.7, 21],
              }
            : { height: 3, y: 21 }
        }
        transition={
          isPlaying
            ? {
                repeat: Infinity,
                duration: bar.dur,
                ease: 'easeInOut',
                repeatType: 'reverse',
              }
            : { duration: 0.3 }
        }
      />
    ))}
  </svg>
);

const DESI_HUMOR_CARDS = [
  {
    category: "Medical Viva Humor",
    joke: "External Examiner: 'Beta, agar patient ka BP 210/120 ho to pehla step kya hoga?'\nStudent: 'Sir, pehle Ayat-ul-Kursi parh kar phoonk maroonga!'",
    tip: "For clinical practice questions, explain your assessment and consult the course's current clinical guidance. A joke is not a treatment plan."
  },
  {
    category: "CS Lab Practical Humor",
    joke: "Lab Instructor: 'Why is your Flip-Flop circuit oscillating continuously?'\nHostelite Student: 'Sir, hostel mess mein dahi khattam ho gaya tha to race-around condition aa gayi!'",
    tip: "Remember: Race-around occurs when tp > tpd in level-triggered JK flip-flops!"
  },
  {
    category: "UHS Exam Hall Humor",
    joke: "Student inside Anatomy hall: 'Sir question 3 mein bone ka name bhool gaya tha, toh maine likh diya: 'A very respectable bone of the human skeleton'!'",
    tip: "Never leave an SEQ blank. Always write anatomical relations or nerve supply for partial marks."
  },
  {
    category: "FAST Coding Humor",
    joke: "Student: 'Sir my algorithm runs in O(N!) time.'\nProfessor: 'Beta, universe will end before your loop terminates!'",
    tip: "Trace your algorithm on a small input, then count how its operations grow with input size."
  }
];

export default function FocusChillWidget() {
  const [isOpen, setIsOpen] = useState(false);

  // Opened from the header's timer button or the reader's Study Tools menu.
  useEffect(() => {
    const open = () => { soundSynth.init(); setIsOpen(true); };
    window.addEventListener('prepvault-open-focus-timer', open);
    return () => window.removeEventListener('prepvault-open-focus-timer', open);
  }, []);
  const [activeTab, setActiveTab] = useState('pomodoro'); // 'pomodoro' | 'ambient' | 'break'

  // Pomodoro State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('focus'); // 'focus' (25m) | 'short' (5m) | 'long' (15m)
  const [sprintCount, setSprintCount] = useState(0);

  // Ambient Sound State
  const [ambientType, setAmbientType] = useState('rain'); // 'rain' | 'brown' | 'pulse'
  const [isPlayingAmbient, setIsPlayingAmbient] = useState(false);
  const [volume, setVolume] = useState(0.3);

  // Brain Break State
  const [breathPhase, setBreathPhase] = useState('Inhale'); // 'Inhale' (4s) | 'Hold' (4s) | 'Exhale' (4s)
  const [jokeIndex, setJokeIndex] = useState(0);

  // Pomodoro Timer Logic
  useEffect(() => {
    let timer = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      setIsRunning(false);
      soundSynth.playLevelUp();
      if (mode === 'focus') {
        setSprintCount((c) => c + 1);
        // Award XP for completing 25 min focus sprint
        gamificationAPI.awardXP(50, 'pomodoro_focus', 'Completed 25m Focus Sprint').catch(() => {});
        alert('Focus Sprint Completed! +50 XP Awarded. Take a 5-minute break!');
        setMode('short');
        setTimeLeft(5 * 60);
      } else {
        alert('Break over! Time to crush another topic.');
        setMode('focus');
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, mode]);

  // Breathing Guide Loop
  useEffect(() => {
    if (!isOpen || activeTab !== 'break') return;
    const interval = setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'Inhale') return 'Hold';
        if (prev === 'Hold') return 'Exhale';
        return 'Inhale';
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [isOpen, activeTab]);

  const switchMode = (newMode, minutes) => {
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(minutes * 60);
  };

  const toggleAmbient = () => {
    if (isPlayingAmbient) {
      soundSynth.stopAmbient();
      setIsPlayingAmbient(false);
    } else {
      soundSynth.startAmbient(ambientType, volume);
      setIsPlayingAmbient(true);
    }
  };

  const changeAmbientType = (type) => {
    setAmbientType(type);
    if (isPlayingAmbient) {
      soundSynth.startAmbient(type, volume);
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    soundSynth.setAmbientVolume(val);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-4 sm:left-6 z-30 select-none">
      {/* Floating pill: only while a timer or ambient sound is running, so it never covers content otherwise */}
      {!isOpen && (isRunning || isPlayingAmbient) && (
        <button
          onClick={() => {
            soundSynth.init();
            setIsOpen(true);
          }}
          className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-900/90 hover:bg-slate-900 text-white dark:bg-slate-800/90 dark:hover:bg-slate-800 rounded-full shadow-xl shadow-brand-500/20 border border-slate-700/60 backdrop-blur-md transition-all hover:scale-105 group"
          title="Open Focus & Chill Tools"
        >
          <div className="relative">
            <Timer className="w-4 h-4 text-brand-400 group-hover:rotate-12 transition-transform" />
            {isRunning && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
            )}
          </div>
          <span className="text-xs font-semibold tracking-wide">
            {isRunning ? formatTime(timeLeft) : 'Focus & Chill'}
          </span>
          {isPlayingAmbient ? (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/30">
              <EqualizerWaveform isPlaying={true} className="w-8 h-3" />
            </span>
          ) : isRunning ? (
            <EqualizerWaveform isPlaying={true} className="w-8 h-3 text-amber-400" />
          ) : null}
        </button>
      )}

      {/* Main Expanded Widget Card */}
      {isOpen && (
        <div className="w-80 sm:w-96 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Study Sprint & Chill
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close focus timer"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900 text-xs font-medium">
            <button
              onClick={() => setActiveTab('pomodoro')}
              className={`flex-1 py-2 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'pomodoro'
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Timer className="w-3.5 h-3.5 shrink-0" />
              <span>Pomodoro</span>
            </button>
            <button
              onClick={() => setActiveTab('ambient')}
              className={`flex-1 py-2 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'ambient'
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              <span>Chill Audio</span>
            </button>
            <button
              onClick={() => setActiveTab('break')}
              className={`flex-1 py-2 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'break'
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Coffee className="w-3.5 h-3.5 shrink-0" />
              <span>60s Break</span>
            </button>
          </div>

          {/* Tab 1: Pomodoro */}
          {activeTab === 'pomodoro' && (
            <div className="p-5 flex flex-col items-center">
              {/* Presets */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => switchMode('focus', 25)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    mode === 'focus'
                      ? 'bg-brand-500 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  25m Focus
                </button>
                <button
                  onClick={() => switchMode('short', 5)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    mode === 'short'
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  5m Break
                </button>
                <button
                  onClick={() => switchMode('long', 15)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    mode === 'long'
                      ? 'bg-purple-500 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  15m Long
                </button>
              </div>

              {/* Big Clock Display with Equalizer Waveform */}
              <div className="flex flex-col items-center justify-center my-2 gap-2">
                <div className="text-5xl font-mono font-black text-slate-900 dark:text-white tracking-wider">
                  {formatTime(timeLeft)}
                </div>
                <EqualizerWaveform isPlaying={isRunning || isPlayingAmbient} className="h-5 text-indigo-500 dark:text-indigo-400" />
              </div>

              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-5">
                {mode === 'focus' ? 'Deep Work (Earns +50 XP on completion)' : 'Rest your eyes & hydrate'}
              </span>

              {/* Controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    soundSynth.init();
                    setIsRunning(!isRunning);
                  }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm shadow-md transition-all hover:scale-105 ${
                    isRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-brand-600 hover:bg-brand-700'
                  }`}
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isRunning ? 'Pause' : 'Start Sprint'}
                </button>
                <button
                  onClick={() => {
                    setIsRunning(false);
                    setTimeLeft(mode === 'focus' ? 25 * 60 : (mode === 'short' ? 5 * 60 : 15 * 60));
                  }}
                  className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Reset"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 w-full flex justify-between items-center text-[11px] text-slate-500">
                <span>Completed Sprints Today:</span>
                <span className="font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  {sprintCount} Sprints (+{sprintCount * 50} XP)
                </span>
              </div>
            </div>
          )}

          {/* Tab 2: Ambient Chill Synthesizer */}
          {activeTab === 'ambient' && (
            <div className="p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Synthesized Sound Generator
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    100% Procedural Web Audio. No internet data needed.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <EqualizerWaveform isPlaying={isPlayingAmbient} className="h-4 text-emerald-500" />
                  <button
                    onClick={toggleAmbient}
                    className={`p-2.5 rounded-xl transition-all shadow-md ${
                      isPlayingAmbient
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isPlayingAmbient ? <Volume2 className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Sound Presets */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => changeAmbientType('rain')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                    ambientType === 'rain'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <CloudRain className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Soft Rain</span>
                </button>
                <button
                  onClick={() => changeAmbientType('brown')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                    ambientType === 'brown'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Coffee className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Brown Noise</span>
                </button>
                <button
                  onClick={() => changeAmbientType('pulse')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                    ambientType === 'pulse'
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Brain className="w-4 h-4 text-purple-500 shrink-0" />
                  <span>174Hz Lo-Fi</span>
                </button>
              </div>

              {/* Volume Slider */}
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Volume</span>
                  <span>{Math.round(volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-full accent-brand-500 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Tab 3: 60s Brain Break & Humor */}
          {activeTab === 'break' && (
            <div className="p-5 flex flex-col items-center gap-4">
              {/* Box Breathing Circle */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <div
                  className={`absolute inset-0 rounded-full border-4 border-brand-500/40 transition-all duration-1000 ${
                    breathPhase === 'Inhale'
                      ? 'scale-110 border-brand-500 bg-brand-50 dark:bg-brand-950/30'
                      : breathPhase === 'Hold'
                      ? 'scale-105 border-purple-500 bg-purple-50 dark:bg-purple-950/30'
                      : 'scale-90 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                  }`}
                ></div>
                <div className="relative z-10 flex flex-col items-center text-center">
                  <Wind className="w-5 h-5 text-brand-600 dark:text-brand-400 mb-0.5" />
                  <span className="text-xs font-black tracking-wide text-slate-800 dark:text-slate-200">
                    {breathPhase}
                  </span>
                  <span className="text-[10px] text-slate-500">4s Box Cycle</span>
                </div>
              </div>

              {/* Random Medical / CS Humor Card */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-xl p-3 text-left">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Smile className="w-3 h-3" />
                    {DESI_HUMOR_CARDS[jokeIndex].category}
                  </span>
                  <button
                    onClick={() => setJokeIndex((jokeIndex + 1) % DESI_HUMOR_CARDS.length)}
                    className="text-[10px] text-brand-600 dark:text-brand-400 hover:underline font-semibold"
                  >
                    Next Joke ↻
                  </button>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 italic mb-2 whitespace-pre-line">
                  "{DESI_HUMOR_CARDS[jokeIndex].joke}"
                </p>
                <div className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 p-1.5 rounded-lg border border-emerald-200/50 dark:border-emerald-800/40 flex items-center">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 inline mr-1 shrink-0" />
                  <span><strong>Exam Pearl</strong>: {DESI_HUMOR_CARDS[jokeIndex].tip}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

