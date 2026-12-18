import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Award,
  Zap,
  RotateCcw,
  MapPin,
  Layers,
  Eye,
  EyeOff,
  Check,
  Shuffle,
  Info,
  ArrowRight,
  TrendingUp,
  LineChart,
  PenTool,
  ArrowUp,
  ArrowDown,
  Play,
  Pause,
  Headphones,
  Volume2,
  Waves,
  AlertTriangle
} from 'lucide-react';
import { playSuccessChime, toggleFocusSynth, isFocusSynthActive } from '../utils/audioSynth';
import { gamificationAPI } from '../api/client';

export default function CognitiveStudyTools({
  cognitivePack,
  visualAndCognitiveSuite,
  unitTitle = '',
  onPretestComplete
}) {
  const suite = visualAndCognitiveSuite || cognitivePack?.visual_and_cognitive_suite || {};
  const mindMapBranches = suite.mind_map_branches || [];
  const mentalMovieFrames = suite.mental_movie_frames || [];
  const whyLadder = suite.elaborative_five_whys || cognitivePack?.elaborative_why_ladder || [];
  const redPenData = suite.red_pen_error_hunt || null;
  const fourLenses = suite.four_lens_explanations || null;
  const propRules = suite.proportionality_rules || [];
  const pretestQuestions = cognitivePack?.pretest_primer_questions || [];
  const memoryPalace = cognitivePack?.memory_palace_room || null;
  const confusableTwins = cognitivePack?.confusable_twins_challenge || null;

  // Active top-level subtab to keep everything accessible without clutter
  const [activeSection, setActiveSection] = useState('mind_and_lenses'); // 'mind_and_lenses' | 'red_pen' | 'five_whys' | 'podcast_focus' | 'primer_palace'

  // Audio & Speech cleanup on unmount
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

  // -------------------------------------------------------------
  // 1. 4-LENS BRAIN SWITCHER STATE
  // -------------------------------------------------------------
  const [activeLens, setActiveLens] = useState('desi'); // 'desi' | 'icu' | 'simple' | 'formal'

  // -------------------------------------------------------------
  // 2. "PLAY THE EXAMINER" RED-PEN ERROR-HUNT STATE
  // -------------------------------------------------------------
  const [spottedErrors, setSpottedErrors] = useState({});
  const [correctLineClicked, setCorrectLineClicked] = useState({});
  const [hasAwardedRedPenXP, setHasAwardedRedPenXP] = useState(false);

  const sentences = redPenData?.sentences || [];
  const totalTargetErrors = redPenData?.target_error_count || 3;
  const currentSpottedCount = Object.keys(spottedErrors).filter((k) => spottedErrors[k]).length;
  const isRedPenComplete = currentSpottedCount >= totalTargetErrors;

  const handleLineClick = async (sentence) => {
    if (sentence.is_error) {
      if (!spottedErrors[sentence.line_number]) {
        playSuccessChime();
        const updated = { ...spottedErrors, [sentence.line_number]: true };
        setSpottedErrors(updated);

        const newCount = Object.keys(updated).filter((k) => updated[k]).length;
        if (newCount >= totalTargetErrors && !hasAwardedRedPenXP) {
          setHasAwardedRedPenXP(true);
          try {
            await gamificationAPI.awardXP(35, 'red_pen_hunt', 'Neutralized 3 Examiner Traps');
          } catch (e) {}
        }
      }
    } else {
      setCorrectLineClicked((prev) => ({ ...prev, [sentence.line_number]: true }));
      setTimeout(() => {
        setCorrectLineClicked((prev) => ({ ...prev, [sentence.line_number]: false }));
      }, 3000);
    }
  };

  const handleResetRedPen = () => {
    setSpottedErrors({});
    setCorrectLineClicked({});
  };

  // -------------------------------------------------------------
  // 3. PROPORTIONALITY RULES DIRECTION TOGGLES
  // -------------------------------------------------------------
  const [propDirections, setPropDirections] = useState({});

  const togglePropDirection = (idx) => {
    setPropDirections((prev) => ({
      ...prev,
      [idx]: prev[idx] === 'DOWN' ? 'UP' : 'DOWN'
    }));
  };

  // -------------------------------------------------------------
  // 4. 2-HOST PODCAST (SENIOR & JUNIOR AUDIO DEBRIEF)
  // -------------------------------------------------------------
  const [isPodcastPlaying, setIsPodcastPlaying] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState(null); // 'Junior' | 'Senior' | null
  const [currentDialogueIndex, setCurrentDialogueIndex] = useState(0);

  const podcastDialogue = [
    {
      speaker: 'Junior Student',
      role: 'junior',
      pitch: 1.15,
      rate: 1.05,
      text: `Sir, for Unit: ${unitTitle}, students often get confused in viva. What is the single most important concept to nail right away?`
    },
    {
      speaker: 'Senior Gold Medalist',
      role: 'senior',
      pitch: 0.9,
      rate: 0.95,
      text: fourLenses?.desi_analogy
        ? `Listen carefully! Think of it like this: ${fourLenses.desi_analogy.slice(0, 180)}... Examiners love students who understand the mechanism instead of rote-memorizing!`
        : `Listen carefully! The key is to always write the 3-step causal mechanism first, state normal values, and highlight the clinical or hardware consequence.`
    },
    {
      speaker: 'Junior Student',
      role: 'junior',
      pitch: 1.15,
      rate: 1.05,
      text: `And what is the number-one trick question the external examiner asks to fail people?`
    },
    {
      speaker: 'Senior Gold Medalist',
      role: 'senior',
      pitch: 0.9,
      rate: 0.95,
      text: mindMapBranches.length > 4
        ? `Beware of this trap: ${mindMapBranches[4].content} Mention this proactively and you easily secure full marks!`
        : `Watch out for counter-intuitive shifts and inverse proportionality. Always state the governing equation before concluding!`
    }
  ];

  const handlePlayPodcast = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (isPodcastPlaying) {
      window.speechSynthesis.cancel();
      setIsPodcastPlaying(false);
      setActiveSpeaker(null);
      return;
    }

    setIsPodcastPlaying(true);
    let step = 0;

    const speakStep = () => {
      if (step >= podcastDialogue.length) {
        setIsPodcastPlaying(false);
        setActiveSpeaker(null);
        setCurrentDialogueIndex(0);
        return;
      }

      const turn = podcastDialogue[step];
      setCurrentDialogueIndex(step);
      setActiveSpeaker(turn.speaker);

      const utterance = new SpeechSynthesisUtterance(turn.text);
      utterance.pitch = turn.pitch;
      utterance.rate = turn.rate;

      utterance.onend = () => {
        step++;
        setTimeout(speakStep, 600);
      };

      utterance.onerror = () => {
        setIsPodcastPlaying(false);
        setActiveSpeaker(null);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakStep();
  };

  // -------------------------------------------------------------
  // 5. 40HZ FOCUS SYNTH STATE
  // -------------------------------------------------------------
  const [isFocusActive, setIsFocusActive] = useState(false);

  const handleToggleFocus = () => {
    const active = toggleFocusSynth();
    setIsFocusActive(active);
  };

  // -------------------------------------------------------------
  // 6. 5-WHYS LADDER UNLOCK STATE
  // -------------------------------------------------------------
  const [unlockedWhyStep, setUnlockedWhyStep] = useState(1);
  const handleUnlockNextWhy = (stepNum) => {
    if (stepNum > unlockedWhyStep) setUnlockedWhyStep(stepNum);
  };

  // -------------------------------------------------------------
  // 7. PRETEST & PALACE STATES
  // -------------------------------------------------------------
  const [primerAnswers, setPrimerAnswers] = useState({});
  const [primerCompleted, setPrimerCompleted] = useState(false);
  const [activeAnchorIdx, setActiveAnchorIdx] = useState(0);

  const handleSelectPrimerOption = (qIdx, optIdx) => {
    if (primerAnswers[qIdx] !== undefined) return;
    const nextAnswers = { ...primerAnswers, [qIdx]: optIdx };
    setPrimerAnswers(nextAnswers);

    if (Object.keys(nextAnswers).length === pretestQuestions.length) {
      setPrimerCompleted(true);
      playSuccessChime();
      onPretestComplete?.();
    }
  };

  return (
    <div className="space-y-8 my-10 pt-6 border-t border-slate-200 dark:border-slate-800">
      {/* Flagship Header & Subtab Bar */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-500/20 text-brand-400 border border-brand-400/30 flex items-center justify-center shrink-0">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  Cognitive Mastery Lab
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Phase 42 Neuro-Interactive Suite
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Visual Models, 4-Lens Explanations &amp; Examiner Error Hunt
              </h2>
            </div>
          </div>

          {/* Quick 40Hz Audio Focus Synth Pill */}
          <button
            onClick={handleToggleFocus}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              isFocusActive
                ? 'bg-emerald-500 text-white shadow-md animate-pulse'
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
            title="Toggle 40Hz Binaural Gamma Focus Tone (Blocks Hostel/Room Noise)"
          >
            <Waves className="w-4 h-4 text-emerald-400" />
            <span>{isFocusActive ? '40Hz Tone Active' : '40Hz Noise Blocker'}</span>
          </button>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs border-t border-slate-800/80 pt-3">
          <button
            onClick={() => setActiveSection('mind_and_lenses')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'mind_and_lenses'
                ? 'bg-brand-500 text-white shadow-xs'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Mind Map &amp; 4 Lenses</span>
          </button>

          {redPenData && (
            <button
              onClick={() => setActiveSection('red_pen')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'red_pen'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Red-Pen Error Hunt (+35 XP)</span>
              {isRedPenComplete && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
            </button>
          )}

          {whyLadder.length > 0 && (
            <button
              onClick={() => setActiveSection('five_whys')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'five_whys'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>5-Whys Ladder &amp; Proportions</span>
            </button>
          )}

          <button
            onClick={() => setActiveSection('podcast_focus')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'podcast_focus'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>2-Host Podcast &amp; Soundwave</span>
          </button>

          {(pretestQuestions.length > 0 || memoryPalace) && (
            <button
              onClick={() => setActiveSection('primer_palace')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'primer_palace'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Brain Primer &amp; Palace</span>
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: VISUAL MIND MAP & 4-LENS BRAIN SWITCHER                */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'mind_and_lenses' && (
        <div className="space-y-8 animate-fade-in">
          {/* Visual Branching Mind Map */}
          {mindMapBranches.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LineChart className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    Photographic Chapter Mind-Map (5 Core Branches)
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Central: {unitTitle}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {mindMapBranches.map((branch, idx) => {
                  const borderTheme =
                    branch.color_theme === 'amber'
                      ? 'border-amber-300 dark:border-amber-800/80 bg-amber-50/50 dark:bg-amber-950/20'
                      : branch.color_theme === 'emerald'
                      ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : branch.color_theme === 'purple'
                      ? 'border-purple-300 dark:border-purple-800/80 bg-purple-50/50 dark:bg-purple-950/20'
                      : branch.color_theme === 'rose'
                      ? 'border-rose-300 dark:border-rose-800/80 bg-rose-50/50 dark:bg-rose-950/20'
                      : 'border-blue-300 dark:border-blue-800/80 bg-blue-50/50 dark:bg-blue-950/20';

                  const badgeTheme =
                    branch.color_theme === 'amber'
                      ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200'
                      : branch.color_theme === 'emerald'
                      ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200'
                      : branch.color_theme === 'purple'
                      ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200'
                      : branch.color_theme === 'rose'
                      ? 'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200'
                      : 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200';

                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border ${borderTheme} shadow-xs flex flex-col justify-between space-y-2`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${badgeTheme}`}>
                          {branch.badge}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 font-bold">
                          Branch #{idx + 1}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {branch.branch_name}
                        </h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                          {branch.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4-Frame "Mental Movie" Storyboard Strip */}
          {mentalMovieFrames.length > 0 && (
            <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    4-Frame "Mental Movie" Storyboard
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Dynamic Visual Memory Anchor
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {mentalMovieFrames.map((frame) => (
                  <div
                    key={frame.frame_number}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-xs flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        Frame {frame.frame_number}
                      </span>
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {frame.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {frame.visual_scene_description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-2 rounded-xl">
                      <span className="font-bold font-mono text-[10px] block uppercase text-emerald-800 dark:text-emerald-300">
                        Roman Urdu Takeaway:
                      </span>
                      {frame.roman_urdu_caption}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4-Lens Brain Switcher */}
          {fourLenses && (
            <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    4-Lens Brain Switcher
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Switch the explanation style to match your mental model
                </span>
              </div>

              {/* Segmented Selector Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => setActiveLens('desi')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    activeLens === 'desi'
                      ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Desi Analogy</span>
                </button>

                <button
                  onClick={() => setActiveLens('icu')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    activeLens === 'icu'
                      ? 'bg-rose-600 border-rose-700 text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Emergency Story</span>
                </button>

                <button
                  onClick={() => setActiveLens('simple')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    activeLens === 'simple'
                      ? 'bg-blue-600 border-blue-700 text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Ultra-Simple (ELI10)</span>
                </button>

                <button
                  onClick={() => setActiveLens('formal')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    activeLens === 'formal'
                      ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Formal 5/5 Exam</span>
                </button>
              </div>

              {/* Active Lens Content Card */}
              <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900/60 shadow-xs space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                    {activeLens === 'desi' && 'Desi Everyday Pakistani Analogy'}
                    {activeLens === 'icu' && 'High-Stakes Emergency / Production Crash Incident'}
                    {activeLens === 'simple' && 'Explain Like I\'m 10 (Intuitive Model)'}
                    {activeLens === 'formal' && 'Gold-Standard 5/5 Exam Sheet Technical Wording'}
                  </span>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeLens === 'desi' && fourLenses.desi_analogy}
                  {activeLens === 'icu' && fourLenses.icu_or_crash_story}
                  {activeLens === 'simple' && fourLenses.ultra_simple_eli10}
                  {activeLens === 'formal' && fourLenses.formal_exam_wording}
                </p>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: "PLAY THE EXAMINER" RED-PEN ERROR-HUNT MINI-GAME       */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'red_pen' && redPenData && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-3xl border border-rose-200 dark:border-rose-900/60 bg-gradient-to-br from-rose-50/70 via-white to-orange-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/30 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-600/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <PenTool className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                      Interactive Exam Game
                    </span>
                    <span className="text-xs font-bold text-slate-500 font-mono">
                      Spotted: {currentSpottedCount} / {totalTargetErrors} Errors
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {redPenData.flawed_answer_title}
                  </h3>
                </div>
              </div>

              <button
                onClick={handleResetRedPen}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-white text-xs font-bold transition flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sheet</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-white/70 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
              <strong className="text-rose-600 dark:text-rose-400">Examiner Task: </strong>
              {redPenData.examiner_scenario_prompt}
            </p>

            {/* Victory Badge */}
            {isRedPenComplete && (
              <div className="p-4 rounded-2xl bg-emerald-500 text-white font-bold flex items-center justify-between gap-3 shadow-md animate-fade-in">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-white" />
                  <div>
                    <h4 className="text-sm font-bold">Examiner Master! All 3 Traps Neutralized (+35 XP)</h4>
                    <p className="text-xs text-emerald-100 font-normal">
                      You spotted all lethal exam mistakes and reviewed the official corrections.
                    </p>
                  </div>
                </div>
                <Award className="w-6 h-6 text-amber-300 shrink-0" />
              </div>
            )}

            {/* Simulated Student Exam Paper Lines */}
            <div className="space-y-3 pt-2">
              {sentences.map((sent) => {
                const isSpotted = spottedErrors[sent.line_number];
                const wasWrongClick = correctLineClicked[sent.line_number];

                return (
                  <div
                    key={sent.line_number}
                    className="space-y-2"
                  >
                    <div
                      onClick={() => handleLineClick(sent)}
                      className={`p-4 rounded-2xl border text-xs sm:text-sm cursor-pointer select-none transition-all duration-200 relative ${
                        isSpotted
                          ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 line-through decoration-rose-500 decoration-2'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-rose-300 hover:bg-rose-50/20'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono text-[11px] font-bold text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 shrink-0">
                          #{sent.line_number}
                        </span>
                        <span className="leading-relaxed flex-1">
                          {sent.statement_text}
                        </span>
                        <PenTool className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isSpotted ? 'text-rose-600' : 'text-slate-400'}`} />
                      </div>
                    </div>

                    {/* Warning if student clicked a correct statement */}
                    {wasWrongClick && (
                      <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2 animate-fade-in">
                        <Info className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                        <span>This statement is scientifically accurate! Keep hunting for the 3 actual errors.</span>
                      </div>
                    )}

                    {/* Revealed Official Correction & Roman Urdu Reason */}
                    {isSpotted && (
                      <div className="p-3.5 rounded-2xl bg-rose-100/70 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 space-y-1.5 animate-fade-in ml-4">
                        <div className="flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-400">
                          <Check className="w-3.5 h-3.5" />
                          <span>Official Examiner Correction:</span>
                        </div>
                        <p className="leading-relaxed">
                          {sent.examiner_correction}
                        </p>
                        <div className="pt-1 text-[11px] text-slate-700 dark:text-slate-300 font-medium">
                          <strong>Roman Urdu Reason: </strong>{sent.roman_urdu_reason}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: 5-WHYS LADDER & UP/DOWN PROPORTIONALITY RULES          */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'five_whys' && (
        <div className="space-y-8 animate-fade-in">
          {/* 5-Whys Causal Ladder */}
          {whyLadder.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    5-Whys Elaborative Interrogation Ladder
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Step {unlockedWhyStep} of 5 Unlocked
                </span>
              </div>

              <div className="space-y-3">
                {whyLadder.map((step) => {
                  const isUnlocked = step.step_number <= unlockedWhyStep;

                  return (
                    <div
                      key={step.step_number}
                      className={`p-4 rounded-2xl border transition-all duration-300 ${
                        isUnlocked
                          ? 'border-amber-300 dark:border-amber-800/80 bg-white dark:bg-slate-900 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-amber-500 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {step.step_number}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {step.why_question}
                          </h4>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-bold uppercase shrink-0">
                          {step.exam_keyword}
                        </span>
                      </div>

                      {isUnlocked ? (
                        <div className="mt-3 space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {step.mechanism_answer}
                          </p>
                          <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-xl">
                            <strong>Roman Urdu Link: </strong>{step.roman_urdu_link}
                          </div>

                          {step.step_number === unlockedWhyStep && step.step_number < 5 && (
                            <button
                              onClick={() => handleUnlockNextWhy(step.step_number + 1)}
                              className="mt-2 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition flex items-center gap-1 active:scale-95 shadow-xs"
                            >
                              <span>Ask Why #{step.step_number + 1} →</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 mt-2 italic">
                          Locked — Complete previous causal step to reveal.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* UP/DOWN Proportionality Rules */}
          {propRules.length > 0 && (
            <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    Interactive UP / DOWN Formula Proportionality Cards
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Click arrows to simulate variable shifts
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {propRules.map((rule, idx) => {
                  const currentDir = propDirections[idx] || rule.direction || 'UP';

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50/50 to-white dark:from-slate-900 dark:to-indigo-950/20 shadow-xs flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                          {rule.direct_or_inverse}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">
                          {rule.variable_changed}
                        </h4>
                      </div>

                      {/* Direction Toggle Arrow Buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => togglePropDirection(idx)}
                          className={`flex-1 py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition ${
                            currentDir === 'UP'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                          <span>UP (↑)</span>
                        </button>
                        <button
                          onClick={() => togglePropDirection(idx)}
                          className={`flex-1 py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition ${
                            currentDir === 'DOWN'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                          <span>DOWN (↓)</span>
                        </button>
                      </div>

                      <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white/80 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                        <strong className="text-indigo-600 dark:text-indigo-400">Resulting Effect: </strong>
                        {rule.resulting_effect}
                      </div>

                      <div className="text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/30 p-2 rounded-xl">
                        <strong>Exam MCQ Trick: </strong>{rule.exam_mcq_trick}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: 2-HOST AUDIO PODCAST & FOCUS SOUNDWAVE                 */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'podcast_focus' && (
        <div className="space-y-6 animate-fade-in">
          <div className="p-6 rounded-3xl border border-purple-200 dark:border-purple-900/60 bg-gradient-to-br from-purple-50/60 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-purple-950/30 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-600/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300">
                    2-Host Audio Viva Debrief
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Senior Gold Medalist &amp; Junior Student Podcast
                  </h3>
                </div>
              </div>

              <button
                onClick={handlePlayPodcast}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs active:scale-95 ${
                  isPodcastPlaying
                    ? 'bg-rose-600 text-white'
                    : 'bg-purple-600 hover:bg-purple-700 text-white'
                }`}
              >
                {isPodcastPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause Dialogue</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Play 2-Host Dialogue</span>
                  </>
                )}
              </button>
            </div>

            {/* Speaking Indicator Status */}
            {activeSpeaker && (
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-purple-700 dark:text-purple-300 bg-purple-100/60 dark:bg-purple-950/40 px-3 py-1.5 rounded-xl border border-purple-200 dark:border-purple-800">
                <Volume2 className="w-4 h-4 animate-bounce" />
                <span>Speaking: {activeSpeaker}...</span>
              </div>
            )}

            {/* Dialogue Conversation Balloons */}
            <div className="space-y-3 pt-2">
              {podcastDialogue.map((d, idx) => {
                const isJunior = d.role === 'junior';
                const isCurrent = isPodcastPlaying && currentDialogueIndex === idx;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border text-xs sm:text-sm transition-all duration-300 ${
                      isCurrent
                        ? 'ring-2 ring-purple-500 border-purple-400 bg-purple-50 dark:bg-purple-950/40 shadow-xs'
                        : isJunior
                        ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        : 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5 text-[11px] font-mono">
                      <span className={`font-bold ${isJunior ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                        {d.speaker}
                      </span>
                      <span className="text-slate-400">
                        {isJunior ? 'Turn 1: Inquisitive Question' : 'Turn 2: Examiner Insights'}
                      </span>
                    </div>
                    <p className="leading-relaxed text-slate-800 dark:text-slate-200">
                      {d.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 5: PRE-TEST PRIMER & MEMORY PALACE ROOM                   */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'primer_palace' && (
        <div className="space-y-8 animate-fade-in">
          {/* Pre-Test Primer */}
          {pretestQuestions.length > 0 && (
            <section className="p-5 sm:p-6 rounded-3xl border border-blue-200 dark:border-blue-900/50 bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    60-Second Pre-Reading Brain Primer
                  </h3>
                </div>
                {primerCompleted && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Brain Primed (+20 XP)</span>
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {pretestQuestions.map((q, qIdx) => {
                  const userAnswer = primerAnswers[qIdx];
                  const hasAnswered = userAnswer !== undefined;

                  return (
                    <div
                      key={qIdx}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3"
                    >
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {qIdx + 1}. {q.question}
                      </h4>

                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = userAnswer === optIdx;
                          const isCorrect = optIdx === q.correct_index;

                          let btnStyle = 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300';
                          if (hasAnswered) {
                            if (isCorrect) {
                              btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 font-bold';
                            } else if (isSelected) {
                              btnStyle = 'border-rose-400 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200';
                            } else {
                              btnStyle = 'border-slate-200 dark:border-slate-800 opacity-50';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectPrimerOption(qIdx, optIdx)}
                              disabled={hasAnswered}
                              className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {hasAnswered && isCorrect && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>

                      {hasAnswered && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                          <strong className="text-emerald-600 dark:text-emerald-400">Aha! Moment: </strong>
                          {q.aha_explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Dual-Coded Memory Palace Room */}
          {memoryPalace && (
            <section className="p-5 sm:p-6 rounded-3xl border border-teal-200 dark:border-teal-900/50 bg-gradient-to-br from-teal-50/50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    {memoryPalace.room_title}
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {memoryPalace.room_theme}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {memoryPalace.spatial_anchors.map((anchor, idx) => {
                  const isSelected = activeAnchorIdx === idx;

                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveAnchorIdx(idx)}
                      className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-[10px] font-mono font-bold text-teal-700 dark:text-teal-300">
                        Station #{anchor.anchor_number}
                      </span>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                        {anchor.visual_object_name}
                      </h5>
                    </button>
                  );
                })}
              </div>

              {/* Selected Anchor Details */}
              {memoryPalace.spatial_anchors[activeAnchorIdx] && (
                <div className="p-4 rounded-2xl border border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 text-xs space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white">
                    Fact: {memoryPalace.spatial_anchors[activeAnchorIdx].linked_exam_fact}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Vivid Story: </strong>{memoryPalace.spatial_anchors[activeAnchorIdx].vivid_association_story}
                  </p>
                  <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-xl">
                    <strong>Roman Urdu Hook: </strong>{memoryPalace.spatial_anchors[activeAnchorIdx].roman_urdu_hook}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
