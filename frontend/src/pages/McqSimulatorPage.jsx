import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { mcqAPI, catalogAPI, aiAPI } from '../api/client';
import ReviewLabel from '../components/ReviewLabel';
import { useAuth } from '../context/AuthContext';
import AntiCopyGuard from '../components/AntiCopyGuard';
import {
  CheckSquare, Clock, HelpCircle, CheckCircle2, XCircle, Flag,
  ChevronLeft, ChevronRight, RotateCcw, AlertTriangle, Sparkles,
  Award, BookOpen, Layers, Filter, Check, Trash2, ShieldAlert, Keyboard,
  Flame, Zap, FileCheck, Terminal, Stethoscope, Calculator, FlaskConical,
  Loader2, Maximize2, List, ArrowRight, CircleDot, GraduationCap, BarChart2,
  Share2, Users, Copy, Trophy, FileCheck2
} from 'lucide-react';
import PassRequired from '../components/PassRequired';
import CustomPaperBuilderModal from '../components/CustomPaperBuilderModal';
import {
  playSuccessChime,
  playWrongThud,
  playLevelUpChime,
  triggerConfettiBurst
} from '../utils/audioSynth';

export const McqSimulatorPage = () => {
  const [searchParams] = useSearchParams();
  const initialSubjectId = searchParams.get('subjectId');
  const initialUnitId = searchParams.get('unitId');
  const initialMode = searchParams.get('mode') || 'tutor';

  const { activeTrack } = useAuth();

  // Mode: 'tutor', 'exam', 'omr', 'mistakes'
  const [mode, setMode] = useState(initialMode === 'focus' ? 'tutor' : initialMode);
  // View: 'focus' (1-by-1 single laptop screen, default) vs 'list'
  const [viewMode, setViewMode] = useState('focus');
  // In Exam/OMR mode: 'omr' sheet vs 'grid' numbers
  const [navSheetView, setNavSheetView] = useState('omr');
  const [hasNegativeMarking, setHasNegativeMarking] = useState(false);

  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || '');
  const [selectedUnitId, setSelectedUnitId] = useState(initialUnitId || '');
  const [questionType, setQuestionType] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [vaultStats, setVaultStats] = useState(null);
  const [romanUrduExplains, setRomanUrduExplains] = useState({});
  const [mcqs, setMcqs] = useState([]);
  const [mistakes, setMistakes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Active question index for 1-by-1 Focus view & Exam mode
  const [currentIndex, setCurrentIndex] = useState(0);

  // Tutor Mode State
  const [tutorUserAnswers, setTutorUserAnswers] = useState({});
  const [tutorStreak, setTutorStreak] = useState(0);
  const [shakingQuestionId, setShakingQuestionId] = useState(null);
  const [floatingXp, setFloatingXp] = useState([]);

  // Timed Exam Mode State
  const [examActive, setExamActive] = useState(false);
  const [attemptId, setAttemptId] = useState(null);
  const [submissionError, setSubmissionError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examAnswers, setExamAnswers] = useState({});
  const [examFlags, setExamFlags] = useState({});
  const [timeLeft, setTimeLeft] = useState(20 * 60);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examResult, setExamResult] = useState(null);

  // Class CR Challenge Room State
  const roomParam = searchParams.get('room');
  const [activeRoomCode, setActiveRoomCode] = useState(roomParam || null);
  const [challengeRoomData, setChallengeRoomData] = useState(null);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [roomPrefix, setRoomPrefix] = useState('UHS');
  const [roomLeaderboard, setRoomLeaderboard] = useState(null);
  const [roomCopied, setRoomCopied] = useState(false);
  const [roomLoading, setRoomLoading] = useState(false);
  const [isPaperModalOpen, setIsPaperModalOpen] = useState(false);
  const [roomError, setRoomError] = useState('');

  // Close all modals helper
  const closeAllModals = () => {
    setIsCreateRoomOpen(false);
    setIsPaperModalOpen(false);
  };

  const openModal = (setter) => {
    closeAllModals();
    setter(true);
  };

  const isSubmittingRef = useRef(false);

  const handleTutorSelect = useCallback((q, optKey) => {
    if (tutorUserAnswers[q.id]) return;
    setTutorUserAnswers((prev) => ({ ...prev, [q.id]: optKey }));

    if (optKey === q.correct_option) {
      playSuccessChime();
      setTutorStreak((prev) => prev + 1);
      setFloatingXp((prev) => [...prev, { id: Date.now() + Math.random(), qId: q.id }]);
      setTimeout(() => {
        setFloatingXp((prev) => prev.slice(1));
      }, 1200);


    } else {
      playWrongThud();
      setTutorStreak(0);
      setShakingQuestionId(q.id);
      setTimeout(() => setShakingQuestionId(null), 500);
    }
  }, [tutorUserAnswers]);

  const handleSubmitExam = useCallback(async () => {
    // Ref guard (not state) so two near-simultaneous calls can never both pass.
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const submissionList = mcqs.map((q) => ({
        mcq_id: q.id,
        selected_option: examAnswers[q.id] || null,
      }));

      const res = await mcqAPI.submitSimulator({
        attempt_id: attemptId,
        subject_id: selectedSubjectId ? Number(selectedSubjectId) : undefined,
        unit_id: selectedUnitId ? Number(selectedUnitId) : undefined,
        has_negative_marking: hasNegativeMarking,
        time_taken_seconds: (mcqs.length || 20) * 60 - timeLeft,
        answers: submissionList,
      });

      setExamResult(res.data);
      setExamSubmitted(true);
      setExamActive(false);

      if (activeRoomCode) {
        mcqAPI.submitChallengeRoom(activeRoomCode, {
          attempt_id: res.data.attempt_id
        }).then((lRes) => {
          setRoomLeaderboard(lRes.data);
        }).catch((err) => console.error(err));
      }

      if (res.data?.score_percentage >= 50) {
        playLevelUpChime();
        triggerConfettiBurst();
      }
    } catch (err) {
      setSubmissionError(err.response?.data?.detail || 'Submission failed. Your answers are still available; please retry.');
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [mcqs, examAnswers, attemptId, selectedSubjectId, selectedUnitId, hasNegativeMarking, timeLeft, activeRoomCode]);

  // Always points at the latest handleSubmitExam so the timer never calls a stale copy.
  const submitRef = useRef(handleSubmitExam);
  useEffect(() => {
    submitRef.current = handleSubmitExam;
  });

  // Global Escape key listener to close modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isCreateRoomOpen || isPaperModalOpen) {
          closeAllModals();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCreateRoomOpen, isPaperModalOpen]);

  // Load Challenge Room if roomParam exists
  useEffect(() => {
    if (!roomParam) return;
    setIsLoading(true);
    mcqAPI.getChallengeRoom(roomParam)
      .then((res) => {
        setChallengeRoomData(res.data);
        setAttemptId(res.data.attempt_id);
        setHasNegativeMarking(false);
        setActiveRoomCode(res.data.room_code);
        setMcqs(res.data.questions);
        setSelectedSubjectId(res.data.subject_id.toString());
        if (res.data.unit_id) setSelectedUnitId(res.data.unit_id.toString());
        setMode('exam');
        setExamActive(true);
        setTimeLeft(res.data.questions.length * 60); // 10 minutes for 10-MCQ class battle
      })
      .catch((err) => {
        console.error('Failed to load challenge room:', err);
      })
      .finally(() => setIsLoading(false));
  }, [roomParam]);

  // Load subjects for filter
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await catalogAPI.getSubjects({});
        setSubjects(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchSubjects();
  }, []);

  // Fetch MCQ Bank Stats for live counter & distributions
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await mcqAPI.getStats({
          subject_id: selectedSubjectId || undefined,
          unit_id: selectedUnitId || undefined,
        });
        setVaultStats(res.data);
      } catch (err) {
        console.error('Failed to load MCQ stats:', err);
      }
    };
    fetchStats();
  }, [selectedSubjectId, selectedUnitId]);

  // Load MCQs or Mistakes based on mode & filter pills
  useEffect(() => {
    const loadContent = async () => {
      if (activeRoomCode) return;
      setAttemptId(null);
      setExamActive(false);
      setExamSubmitted(false);
      try {
        setIsLoading(true);
        if (mode === 'mistakes') {
          const res = await mcqAPI.getMistakes();
          setMistakes(Array.isArray(res.data) ? res.data : []);
        } else if (mode === 'tutor') {
          const res = await mcqAPI.getQuestions({
            subject_id: selectedSubjectId || undefined,
            unit_id: selectedUnitId || undefined,
            question_type: questionType !== 'all' ? questionType : undefined,
            difficulty: difficulty !== 'all' ? difficulty : undefined,
            limit: 40,
          });
          const list = Array.isArray(res.data) ? res.data : [];
          setMcqs(list);
          setCurrentIndex(0);
        } else {
          // Exam or OMR Mock Paper Mode
          const res = await mcqAPI.getExamQuestions({
            subject_id: selectedSubjectId || undefined,
            unit_id: selectedUnitId || undefined,
            question_type: questionType !== 'all' ? questionType : undefined,
            difficulty: difficulty !== 'all' ? difficulty : undefined,
            limit: mode === 'omr' ? 30 : 25,
          });
          const list = Array.isArray(res.data) ? res.data : [];
          setMcqs(list);
          setCurrentIndex(0);
          if (mode === 'omr') {
            setNavSheetView('omr');
          }
        }
      } catch (err) {
        console.error('Error loading simulator content:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadContent();
  }, [mode, selectedSubjectId, selectedUnitId, questionType, difficulty, activeRoomCode]);

  // Exam / OMR Countdown Timer. The interval only depends on whether the clock
  // is running, so it is not torn down and recreated on every tick.
  const isExamType = mode === 'exam' || mode === 'omr';
  const timerRunning = isExamType && examActive && !examSubmitted && timeLeft > 0;
  useEffect(() => {
    if (!timerRunning) return undefined;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [timerRunning]);

  // Auto-submit exactly once when the clock expires, using the latest answers.
  const timeExpired = isExamType && examActive && !examSubmitted && mcqs.length > 0 && timeLeft === 0;
  useEffect(() => {
    if (timeExpired) submitRef.current();
  }, [timeExpired]);

  // Keyboard Shortcuts (1/A, 2/B, 3/C, 4/D, ArrowRight/Enter, ArrowLeft, F)
  useEffect(() => {
    const handleKeyShortcut = (e) => {
      const tag = document.activeElement?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      const key = e.key.toUpperCase();
      const currentQ = mcqs[currentIndex];

      // Option Selection Shortcuts
      if (['A', '1'].includes(key) && currentQ) {
        e.preventDefault();
        if (mode === 'tutor') handleTutorSelect(currentQ, 'A');
        else if (isExamType && examActive && !examSubmitted) {
          setExamAnswers((prev) => ({ ...prev, [currentQ.id]: 'A' }));
        }
      } else if (['B', '2'].includes(key) && currentQ) {
        e.preventDefault();
        if (mode === 'tutor') handleTutorSelect(currentQ, 'B');
        else if (isExamType && examActive && !examSubmitted) {
          setExamAnswers((prev) => ({ ...prev, [currentQ.id]: 'B' }));
        }
      } else if (['C', '3'].includes(key) && currentQ) {
        e.preventDefault();
        if (mode === 'tutor') handleTutorSelect(currentQ, 'C');
        else if (isExamType && examActive && !examSubmitted) {
          setExamAnswers((prev) => ({ ...prev, [currentQ.id]: 'C' }));
        }
      } else if (['D', '4'].includes(key) && currentQ) {
        e.preventDefault();
        if (mode === 'tutor') handleTutorSelect(currentQ, 'D');
        else if (isExamType && examActive && !examSubmitted) {
          setExamAnswers((prev) => ({ ...prev, [currentQ.id]: 'D' }));
        }
      }

      // Navigation Shortcuts (Enter, ArrowRight, ArrowLeft)
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (currentIndex < mcqs.length - 1) {
          e.preventDefault();
          setCurrentIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) {
          e.preventDefault();
          setCurrentIndex((prev) => prev - 1);
        }
      } else if (key === 'F' && isExamType && currentQ) {
        e.preventDefault();
        setExamFlags((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
      }
    };

    window.addEventListener('keydown', handleKeyShortcut);
    return () => window.removeEventListener('keydown', handleKeyShortcut);
  }, [currentIndex, mcqs, mode, isExamType, examActive, examSubmitted, handleTutorSelect]);

  const handleStartExam = async () => {
    try {
      setSubmissionError(null);
      const receipt = await mcqAPI.startAttempt({ question_ids: mcqs.map(q => q.id), has_negative_marking: hasNegativeMarking });
      setAttemptId(receipt.data.attempt_id);
    } catch (err) {
      setSubmissionError(err.response?.data?.detail || 'Unable to start this practice attempt.');
      return;
    }
    setExamActive(true);
    setExamSubmitted(false);
    setExamResult(null);
    setExamAnswers({});
    setExamFlags({});
    setCurrentIndex(0);
    setTimeLeft((mcqs.length || 20) * 60);
  };

  const calculateUniversityGrade = (percentage) => {
    const pct = Math.round(percentage);
    if (pct >= 85) return { grade: 'A+', gpa: '4.00', label: 'Distinction / Gold Medalist Range', color: 'emerald' };
    if (pct >= 80) return { grade: 'A', gpa: '3.70', label: 'First Division Honours', color: 'emerald' };
    if (pct >= 75) return { grade: 'B+', gpa: '3.30', label: 'Upper Second Division', color: 'indigo' };
    if (pct >= 70) return { grade: 'B', gpa: '3.00', label: 'Second Division', color: 'indigo' };
    if (pct >= 65) return { grade: 'C+', gpa: '2.70', label: 'Average Standard', color: 'amber' };
    if (pct >= 60) return { grade: 'C', gpa: '2.30', label: 'Pass Standard', color: 'amber' };
    if (pct >= 50) return { grade: 'D', gpa: '2.00', label: 'Marginal Pass', color: 'rose' };
    return { grade: 'F', gpa: '0.00', label: 'Supply Required', color: 'rose' };
  };

  const handleReattemptMissed = async () => {
    const missedIds = new Set(examResult?.results.filter(q => !q.is_correct).map(q => q.mcq_id));
    const missedList = mcqs.filter(q => missedIds.has(q.id));
    if (missedList.length === 0) return;
    try {
      const receipt = await mcqAPI.startAttempt({ question_ids: missedList.map(q => q.id), has_negative_marking: hasNegativeMarking });
      setAttemptId(receipt.data.attempt_id);
      setActiveRoomCode(null);
    } catch (err) {
      setSubmissionError(err.response?.data?.detail || 'Unable to start revision.');
      return;
    }
    setMcqs(missedList);
    setExamAnswers({});
    setExamFlags({});
    setCurrentIndex(0);
    setTimeLeft(missedList.length * 60);
    setExamSubmitted(false);
    setExamActive(true);
  };

  const handleDeleteMistake = async (id) => {
    try {
      await mcqAPI.deleteMistake(id);
      setMistakes((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleExplainWrongInRomanUrdu = async (q, wrongOption) => {
    setRomanUrduExplains((prev) => ({
      ...prev,
      [q.id]: { loading: true, text: '' },
    }));

    try {
      const res = await aiAPI.explain({
        query: `Question: "${q.stem}". Student ne Option "${wrongOption}" choose kiya jabkay correct option "${q.correct_option}" hai. Roman Urdu mein short point-wise wazahat karein ke student ka option kyun trap tha aur correct option kyun 100% accurate hai.`,
        language: 'roman_urdu',
        unit_id: q.unit_id || undefined,
      });

      setRomanUrduExplains((prev) => ({
        ...prev,
        [q.id]: { loading: false, text: res.data?.explanation_markdown || 'Wazahat dastyab hai.' },
      }));
    } catch (err) {
      setRomanUrduExplains((prev) => ({
        ...prev,
        [q.id]: {
          loading: false,
          text: `Examiner Trap: Option ${wrongOption} is liye ghalat hai kyunkay yeh clinical priority ya specific theoretical boundary condition ko satisfy nahi karta. Sahi jawab Option ${q.correct_option} hai kyunkay standard syllabus aur board guidelines ke mutabiq yeh exact answer hai.`,
        },
      }));
    }
  };

  const handleOpenAiTutorForQuestion = (q) => {
    window.dispatchEvent(
      new CustomEvent('prepvault-open-ai-tutor', {
        detail: {
          query: `Assalam-o-Alaikum! Please explain MCQ #${q.id}: "${q.stem}". Correct option is ${q.correct_option}. Explain the clinical/algorithmic reason in 3 simple steps in Roman Urdu.`
        }
      })
    );
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  const handleShareChallenge = () => {
    const selectedSub = subjects.find((s) => s.id === parseInt(selectedSubjectId));
    const subTitle = selectedSub ? `${selectedSub.code} - ${selectedSub.name}` : 'Exam';
    const totalQ = mcqs.length || 1;
    const correct = examResult?.correct_count ?? tutorCorrectCount ?? 0;
    const pct = examResult?.score_percentage ?? Math.round((correct / totalQ) * 100);
    const grade = calculateUniversityGrade(pct);
    const url = window.location.href;
    const msg = `Assalam-o-Alaikum! I just scored ${correct}/${totalQ} (${pct}%, Grade ${grade.grade} • ${grade.gpa} GPA) in ${subTitle} on PrepVault PK.\n\nCan you beat my score? Attempt this paper here:\n${url}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCreateChallengeRoom = async () => {
    if (!selectedSubjectId && subjects.length > 0) {
      setSelectedSubjectId(subjects[0].id.toString());
    }
    const subjId = selectedSubjectId ? Number(selectedSubjectId) : (subjects[0]?.id || 1);
    setRoomLoading(true);
    setRoomError('');

    try {
      const res = await mcqAPI.createChallengeRoom({
        subject_id: subjId,
        unit_id: selectedUnitId ? Number(selectedUnitId) : undefined,
        room_prefix: roomPrefix,
      });

      setChallengeRoomData(res.data);
        setAttemptId(res.data.attempt_id);
        setHasNegativeMarking(false);
      setActiveRoomCode(res.data.room_code);
      setMcqs(res.data.questions);
      setMode('exam');
      setExamActive(true);
      setTimeLeft(res.data.questions.length * 60);
      closeAllModals();
      playLevelUpChime();
    } catch (err) {
      setRoomError(err.response?.status === 403 ? 'pass' : 'The class room could not be made. Please try again.');
    } finally {
      setRoomLoading(false);
    }
  };

  const handleCopyRoomLink = (roomCode) => {
    const url = `${window.location.origin}/simulator?room=${roomCode}&subjectId=${selectedSubjectId || '1'}`;
    navigator.clipboard.writeText(url);
    setRoomCopied(true);
    setTimeout(() => setRoomCopied(false), 2000);
  };

  const handleShareRoomWhatsApp = (roomCode) => {
    const url = `${window.location.origin}/simulator?room=${roomCode}&subjectId=${selectedSubjectId || '1'}`;
    const selectedSub = subjects.find((s) => s.id === parseInt(selectedSubjectId));
    const subName = selectedSub ? `${selectedSub.code} ${selectedSub.name}` : 'Course Challenge';
    const text = `Assalam-o-Alaikum Class! I have created a Class Challenge Room on PrepVault PK: [${roomCode}]. We have 10 identical exam-standard questions for ${subName}. Let's see who gets the highest score! Attempt here:\n${url}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // Calculate live stats
  const tutorAttemptedCount = Object.keys(tutorUserAnswers).length;
  const tutorCorrectCount = mcqs.filter((q) => tutorUserAnswers[q.id] === q.correct_option).length;
  const currentQ = mcqs[currentIndex] || mcqs[0];

  return (
    <AntiCopyGuard isProtected={true}>
      <div className="max-w-6xl mx-auto pb-32 space-y-4">
        {searchParams.get('practiceContext') === 'bsn' && <p className="rounded-xl border bg-indigo-50 p-3 text-sm text-slate-900">BSN timed practice uses app practice settings, not a verified UHS paper length, duration or marking scheme. <Link className="underline" to="/bsn-mcqs">Return to BSN preparation</Link></p>}
        {submissionError && <p role="alert" className="p-3 bg-rose-50 text-rose-800 rounded-xl">{submissionError}</p>}
        {/* 1. SLIM STICKY TOP CONTROL BAR */}
        <div className="sticky top-16 z-20 p-2.5 sm:px-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
          {/* Left Cluster: Mode Switcher & Subject Select */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Pills */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-xs">
              <button
                onClick={() => {
                  setMode('tutor');
                  setExamActive(false);
                  setExamSubmitted(false);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  mode === 'tutor'
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tutor</span>
              </button>

              <button
                onClick={() => {
                  setMode('exam');
                  setExamActive(false);
                  setExamSubmitted(false);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  mode === 'exam'
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Exam</span>
              </button>

              <button
                onClick={() => {
                  setMode('omr');
                  setExamActive(false);
                  setExamSubmitted(false);
                  setNavSheetView('omr');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  mode === 'omr'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-indigo-500'
                }`}
                title="Full University Mock Paper with OMR Bubble Sheet"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Mock OMR</span>
              </button>

              <button
                onClick={() => {
                  setMode('mistakes');
                  setExamActive(false);
                  setExamSubmitted(false);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  mode === 'mistakes'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-rose-500'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Mistakes</span>
                <span className="font-mono text-[10px] px-1 py-0.2 rounded-full bg-black/20 dark:bg-white/20">
                  {mistakes.length}
                </span>
              </button>
            </div>

            {/* Subject Selector */}
            {mode !== 'mistakes' && (
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="py-1 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[170px] sm:max-w-[210px] truncate"
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}: {s.name}
                  </option>
                ))}
              </select>
            )}

            {/* Question Counter Pill */}
            {mode !== 'mistakes' && mcqs.length > 0 && (
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hidden md:inline">
                Q {currentIndex + 1} of {mcqs.length}
              </span>
            )}
          </div>

          {/* Right Cluster: View Toggle, Score Badge, & Timer */}
          <div className="flex items-center gap-2">
            {/* View Toggle: Focus (1-by-1) vs Compact List */}
            {mode === 'tutor' && (
              <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-xs">
                <button
                  onClick={() => setViewMode('focus')}
                  className={`px-2 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                    viewMode === 'focus'
                      ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                  title="Single Question Focus Mode (Fits 100% on Laptop Screen)"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">1-by-1 Focus</span>
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-2 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                  title="Compact List View"
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">List View</span>
                </button>
              </div>
            )}

            {/* Live Score Badge */}
            {mode === 'tutor' && tutorAttemptedCount > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold">
                <span className="text-emerald-600 dark:text-emerald-400">{tutorCorrectCount}</span>
                <span className="text-slate-400">/</span>
                <span className="text-slate-700 dark:text-slate-300">{tutorAttemptedCount}</span>
                <span className="text-[10px] text-slate-400 ml-0.5 font-normal">
                  ({Math.round((tutorCorrectCount / tutorAttemptedCount) * 100)}%)
                </span>
                {tutorStreak >= 2 && (
                  <span className="flex items-center text-amber-500 ml-1">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span className="text-[10px] font-bold">{tutorStreak}x</span>
                  </span>
                )}
              </div>
            )}

            {/* Class Challenge Room Button or Badge */}
            {activeRoomCode ? (
              <span className="px-2.5 py-1 rounded-xl bg-purple-100 dark:bg-purple-950/60 border border-purple-300 dark:border-purple-800 text-purple-800 dark:text-purple-300 font-mono font-bold text-xs flex items-center gap-1.5 shadow-2xs">
                <Users className="w-3.5 h-3.5" />
                <span>Room: {activeRoomCode}</span>
              </span>
            ) : (
              <button
                onClick={() => openModal(setIsCreateRoomOpen)}
                className="px-2.5 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 text-purple-700 dark:text-purple-300 hover:bg-purple-100 text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
                title="Create Class Challenge Room (Multiplayer seeded 10-MCQ battle)"
              >
                <Users className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span className="hidden sm:inline">Class Room</span>
              </button>
            )}

            {/* Custom Paper Generator Button */}
            <button
              onClick={() => openModal(setIsPaperModalOpen)}
              className="px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
              title="Make a printable practice paper"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">Generate Paper</span>
            </button>

            {/* Exam / OMR Mode Timer & Sheet View Toggle */}
            {(mode === 'exam' || mode === 'omr') && examActive && !examSubmitted && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setNavSheetView((v) => (v === 'omr' ? 'grid' : 'omr'))}
                  className="px-2 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center gap-1.5"
                  title="Toggle between OMR Bubble Sheet and Question Grid"
                >
                  {navSheetView === 'omr' ? (
                    <>
                      <Layers className="w-3.5 h-3.5 text-indigo-500" />
                      <span className="hidden sm:inline">Grid View</span>
                    </>
                  ) : (
                    <>
                      <CircleDot className="w-3.5 h-3.5 text-indigo-500" />
                      <span className="hidden sm:inline">OMR Sheet</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span>{formatTimer(timeLeft)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. COMPACT FILTER PILLS (Only outside active exam) */}
        {(!examActive || (mode !== 'exam' && mode !== 'omr')) && mode !== 'mistakes' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono shrink-0 mr-1">
              Style:
            </span>
            {[
              { id: 'all', label: 'All', icon: Layers },
              {
                id: 'clinical_code',
                label: activeTrack === 'BSCS' ? 'Code Traces' : 'Clinical Scenarios',
                icon: activeTrack === 'BSCS' ? Terminal : Stethoscope,
              },
              { id: 'calculation', label: 'Calculations', icon: Calculator },
              { id: 'trap', label: 'Examiner Traps', icon: AlertTriangle },
              { id: 'ospe_lab', label: 'OSPE / Lab', icon: FlaskConical },
            ].map((st) => {
              const Icon = st.icon;
              const isActive = questionType === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => setQuestionType(st.id)}
                  className={`px-2.5 py-1 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{st.label}</span>
                </button>
              );
            })}

            {/* Difficulty Pills */}
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono shrink-0 ml-2 mr-1">
              Level:
            </span>
            {['all', 'Easy', 'Medium', 'Hard'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setDifficulty(lvl)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition whitespace-nowrap ${
                  difficulty === lvl
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        )}

        {/* ----------------- TAB 1: TUTOR MODE ----------------- */}
        {mode === 'tutor' && (
          isLoading ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse h-64" />
          ) : mcqs.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 max-w-md mx-auto">
              <CheckSquare className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                No Questions Found for Selected Filters
              </h3>
              <p className="text-xs text-slate-500">
                Try resetting question style to "All" or choosing another subject.
              </p>
              <button
                onClick={() => {
                  setQuestionType('all');
                  setDifficulty('all');
                  setSelectedSubjectId('');
                }}
                className="mt-2 px-3.5 py-1.5 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-xs"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'focus' ? (
            /* ========================================================= */
            /* FOCUS VIEW (1-by-1): FITS 100% IN LAPTOP SCREEN           */
            /* ========================================================= */
            <div className="flex flex-col lg:flex-row items-start gap-4">
              {/* Left Column: Active Question Card */}
              <div className="flex-1 w-full min-w-0">
                {currentQ && (
                  <motion.div
                    key={currentQ.id}
                    animate={shakingQuestionId === currentQ.id ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                    transition={{ duration: 0.35 }}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3.5"
                  >
                    {/* Top Metadata Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md font-mono font-extrabold text-[10px] uppercase bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                          Q {currentIndex + 1} / {mcqs.length}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          currentQ.difficulty === 'Easy'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : currentQ.difficulty === 'Hard'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {currentQ.difficulty || 'Medium'}
                        </span>
                      </div>

                      {currentQ.past_paper_ref && (
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[280px]">
                          {currentQ.past_paper_ref}
                        </span>
                      )}
                    </div>

                    {/* Question Stem (Compact & Scannable) */}
                    <h3 className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white leading-snug">
                      {currentQ.stem}
                    </h3>

                    {/* 2x2 Option Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                      {[
                        { key: 'A', text: currentQ.option_a },
                        { key: 'B', text: currentQ.option_b },
                        { key: 'C', text: currentQ.option_c },
                        { key: 'D', text: currentQ.option_d },
                      ].map((opt) => {
                        const userAnswer = tutorUserAnswers[currentQ.id];
                        const isAnswered = !!userAnswer;
                        const isCorrectOpt = opt.key === currentQ.correct_option;
                        const isUserChoice = userAnswer === opt.key;

                        let cardStyle = 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:border-brand-300 dark:hover:border-brand-700';
                        let badgeStyle = 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300';

                        if (isAnswered) {
                          if (isCorrectOpt) {
                            cardStyle = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-semibold shadow-2xs';
                            badgeStyle = 'bg-emerald-500 text-white';
                          } else if (isUserChoice) {
                            cardStyle = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-950 dark:text-rose-100 line-through opacity-85';
                            badgeStyle = 'bg-rose-500 text-white';
                          } else {
                            cardStyle = 'opacity-40 border-slate-200 dark:border-slate-800 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleTutorSelect(currentQ, opt.key)}
                            disabled={isAnswered}
                            className={`w-full py-2.5 px-3.5 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-2.5 ${cardStyle} active:scale-[0.99]`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`w-7 h-7 rounded-lg font-mono font-bold flex items-center justify-center text-xs shrink-0 ${badgeStyle}`}>
                                {opt.key}
                              </span>
                              <span className="leading-snug">{opt.text}</span>
                            </div>

                            {isAnswered && isCorrectOpt && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            )}
                            {isAnswered && isUserChoice && !isCorrectOpt && (
                              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Compact Inline Solution & Roman Urdu Drawer */}
                    {tutorUserAnswers[currentQ.id] && (
                      <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-slate-800/80 border border-indigo-100 dark:border-slate-700 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-300">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Detailed Rationale &amp; Key Rule:</span>
                          </div>
                          <button
                            onClick={() => handleOpenAiTutorForQuestion(currentQ)}
                            className="px-2 py-0.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] flex items-center gap-1 transition"
                          >
                            <Sparkles className="w-3 h-3 text-amber-300" />
                            <span>Ask AI Tutor</span>
                          </button>
                        </div>

                        <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-sans whitespace-pre-line">
                          {currentQ.explanation}
                        </p>
                        <ReviewLabel label={currentQ.review_label} />

                        {/* If user answered wrong: 1-Click Roman Urdu distractor explanation */}
                        {tutorUserAnswers[currentQ.id] !== currentQ.correct_option && (
                          <div className="pt-2 border-t border-indigo-200/60 dark:border-slate-700">
                            {!romanUrduExplains[currentQ.id]?.text ? (
                              <button
                                onClick={() => handleExplainWrongInRomanUrdu(currentQ, tutorUserAnswers[currentQ.id])}
                                disabled={romanUrduExplains[currentQ.id]?.loading}
                                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] transition flex items-center gap-1 shadow-2xs active:scale-95 disabled:opacity-50"
                              >
                                {romanUrduExplains[currentQ.id]?.loading ? (
                                  <>
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    <span>Analyzing Trap...</span>
                                  </>
                                ) : (
                                  <>
                                    <AlertTriangle className="w-3 h-3" />
                                    <span>Why was Option {tutorUserAnswers[currentQ.id]} a trap? (Roman Urdu)</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 text-[11px] space-y-1">
                                <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                                  <span>Roman Urdu Examiner Trap Breakdown:</span>
                                </span>
                                <p className="text-amber-950 dark:text-amber-100 leading-relaxed">
                                  {romanUrduExplains[currentQ.id].text}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bottom Navigation & Keyboard Shortcuts Bar */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <button
                        onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                        disabled={currentIndex === 0}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition flex items-center gap-1"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>

                      <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                        <Keyboard className="w-3 h-3 shrink-0" />
                        <span>Keys: [1/A, 2/B, 3/C, 4/D] • [Enter / →] Next</span>
                      </div>

                      <button
                        onClick={() => setCurrentIndex((prev) => Math.min(mcqs.length - 1, prev + 1))}
                        disabled={currentIndex === mcqs.length - 1}
                        className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold disabled:opacity-40 transition flex items-center gap-1 shadow-xs"
                      >
                        <span>Next Question</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Right Column: Question Navigator Grid & Stats */}
              <div className="w-full lg:w-60 shrink-0 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white font-heading">
                      Question Navigator
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {tutorAttemptedCount}/{mcqs.length} Solved
                    </span>
                  </div>

                  {/* 5-Column Grid of Question Numbers */}
                  <div className="grid grid-cols-5 gap-1.5 max-h-56 overflow-y-auto pr-0.5 scrollbar-none">
                    {mcqs.map((q, idx) => {
                      const isCurrent = idx === currentIndex;
                      const ans = tutorUserAnswers[q.id];

                      let btnBg = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200';
                      if (ans) {
                        btnBg = ans === q.correct_option
                          ? 'bg-emerald-500 text-white'
                          : 'bg-rose-500 text-white';
                      }

                      return (
                        <button
                          key={q.id}
                          onClick={() => setCurrentIndex(idx)}
                          className={`w-9 h-8 rounded-lg text-xs font-bold transition flex items-center justify-center ${btnBg} ${
                            isCurrent ? 'ring-2 ring-brand-500 font-extrabold scale-105 shadow-2xs' : ''
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Stats Footnote */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] space-y-1">
                    <div className="flex justify-between text-slate-500">
                      <span>Accuracy:</span>
                      <strong className="text-slate-800 dark:text-slate-200 font-mono">
                        {tutorAttemptedCount > 0
                          ? `${Math.round((tutorCorrectCount / tutorAttemptedCount) * 100)}%`
                          : '0%'}
                      </strong>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Streak:</span>
                      <strong className="text-amber-500 font-mono">
                        {tutorStreak}x
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ========================================================= */
            /* COMPACT LIST VIEW                                         */
            /* ========================================================= */
            <div className="space-y-4">
              {mcqs.map((q, idx) => {
                const userAnswer = tutorUserAnswers[q.id];
                const isAnswered = !!userAnswer;

                return (
                  <div
                    key={q.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
                        Question #{idx + 1}
                      </span>
                      {q.past_paper_ref && (
                        <span className="text-[11px] text-slate-400 truncate max-w-[250px]">
                          {q.past_paper_ref}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                      {q.stem}
                    </h3>

                    {/* 2x2 Option Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {[
                        { key: 'A', text: q.option_a },
                        { key: 'B', text: q.option_b },
                        { key: 'C', text: q.option_c },
                        { key: 'D', text: q.option_d },
                      ].map((opt) => {
                        let btnStyle = 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:border-brand-300';
                        let badgeStyle = 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300';

                        if (isAnswered) {
                          if (opt.key === q.correct_option) {
                            btnStyle = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-bold';
                            badgeStyle = 'bg-emerald-500 text-white';
                          } else if (userAnswer === opt.key) {
                            btnStyle = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-950 dark:text-rose-100 line-through opacity-85';
                            badgeStyle = 'bg-rose-500 text-white';
                          } else {
                            btnStyle = 'opacity-40 border-slate-200 dark:border-slate-800';
                          }
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleTutorSelect(q, opt.key)}
                            disabled={isAnswered}
                            className={`py-2 px-3 rounded-xl border text-left text-xs transition flex items-center justify-between gap-2 ${btnStyle}`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`w-6 h-6 rounded-md font-mono font-bold flex items-center justify-center text-xs shrink-0 ${badgeStyle}`}>
                                {opt.key}
                              </span>
                              <span className="leading-tight">{opt.text}</span>
                            </div>
                            {isAnswered && opt.key === q.correct_option && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Solution Rationale Box */}
                    {isAnswered && (
                      <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-slate-800/80 border border-indigo-100 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        <strong>Rule: </strong>{q.explanation}
                        <ReviewLabel label={q.review_label} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        )}

        {/* ----------------- TAB 2: TIMED EXAM & UNIVERSITY MOCK OMR MODE ----------------- */}
        {(mode === 'exam' || mode === 'omr') && (
          <div>
            {!examActive && !examSubmitted ? (
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-lg mx-auto space-y-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto shadow-xs ${
                  mode === 'omr'
                    ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                    : 'bg-brand-50 dark:bg-brand-950 text-brand-600'
                }`}>
                  {mode === 'omr' ? <FileCheck className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-heading">
                  {mode === 'omr' ? 'Official University Mock Paper (OMR Mode)' : 'Timed Examination Simulator'}
                </h2>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 text-left max-w-sm mx-auto">
                  <p>• <strong>Questions:</strong> {mcqs.length} university curriculum MCQs.</p>
                  <p>• <strong>Duration:</strong> {mcqs.length} minutes ({formatTimer(mcqs.length * 60)}).</p>
                  <p>
                    • <strong>Scoring:</strong>{' '}
                    {hasNegativeMarking ? (
                      <span className="text-rose-600 font-bold">Negative Marking (+4 / -1)</span>
                    ) : (
                      <span>Standard (+1 / 0)</span>
                    )}
                  </p>
                  {mode === 'omr' ? (
                    <p>• <strong>OMR Sheet:</strong> Bubble circular options A, B, C, D on the virtual answer sheet with real-time review flags.</p>
                  ) : (
                    <p>• <strong>Mistake Notebook:</strong> Incorrect answers save automatically to your mistake notebook.</p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleStartExam}
                    className={`w-full sm:w-auto px-6 py-2.5 text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95 ${
                      mode === 'omr'
                        ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20'
                        : 'bg-brand-600 hover:bg-brand-700 shadow-brand-600/20'
                    }`}
                  >
                    {mode === 'omr' ? 'Start Mock Paper & OMR Sheet →' : 'Begin Timed Test →'}
                  </button>
                </div>
              </div>
            ) : examActive && !examSubmitted ? (
              <div className="flex flex-col lg:flex-row items-start gap-4">
                {/* Active Question Card */}
                <div className="flex-1 w-full min-w-0">
                  {currentQ && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                      {/* Top Exam Question Header */}
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                            Q {currentIndex + 1} of {mcqs.length}
                          </span>
                          <button
                            onClick={() => {
                              const qId = currentQ.id;
                              setExamFlags((prev) => ({ ...prev, [qId]: !prev[qId] }));
                            }}
                            className={`px-2.5 py-0.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                              examFlags[currentQ.id]
                                ? 'bg-amber-500 text-slate-950 font-black'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <Flag className="w-3.5 h-3.5" />
                            <span>{examFlags[currentQ.id] ? 'Flagged' : 'Flag'}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1 font-mono font-bold text-rose-600 dark:text-rose-400">
                          <Clock className="w-3.5 h-3.5 animate-pulse" />
                          <span>{formatTimer(timeLeft)}</span>
                        </div>
                      </div>

                      <h3 className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white leading-snug">
                        {currentQ.stem}
                      </h3>

                      {/* 2x2 Option Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {[
                          { key: 'A', text: currentQ.option_a },
                          { key: 'B', text: currentQ.option_b },
                          { key: 'C', text: currentQ.option_c },
                          { key: 'D', text: currentQ.option_d },
                        ].map((opt) => {
                          const isSelected = examAnswers[currentQ.id] === opt.key;
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => setExamAnswers((prev) => ({ ...prev, [currentQ.id]: opt.key }))}
                              className={`w-full py-2.5 px-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center gap-2.5 ${
                                isSelected
                                  ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold ring-2 ring-brand-500/30'
                                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span
                                className={`w-7 h-7 rounded-lg font-mono font-bold flex items-center justify-center text-xs shrink-0 ${
                                  isSelected ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {opt.key}
                              </span>
                              <span className="leading-snug">{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Bottom Controls */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <button
                          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                          disabled={currentIndex === 0}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 flex items-center gap-1 font-semibold"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Previous</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {currentIndex < mcqs.length - 1 ? (
                            <button
                              onClick={() => setCurrentIndex((prev) => Math.min(mcqs.length - 1, prev + 1))}
                              className="px-3.5 py-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition flex items-center gap-1 font-semibold shadow-xs"
                            >
                              <span>Next</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={handleSubmitExam}
                              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-xs"
                            >
                              Submit Test
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Question Navigator / OMR Bubble Sheet */}
                <div className="w-full lg:w-72 shrink-0 space-y-3">
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-1.5">
                        {navSheetView === 'omr' ? (
                          <CircleDot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <Layers className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        )}
                        <span className="font-bold text-slate-900 dark:text-white font-heading">
                          {navSheetView === 'omr' ? 'OMR Bubble Sheet' : 'Question Grid'}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 font-bold">
                        {Object.keys(examAnswers).length}/{mcqs.length} Done
                      </span>
                    </div>

                    {/* OMR BUBBLE SHEET VIEW */}
                    {navSheetView === 'omr' ? (
                      <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                        {mcqs.map((q, idx) => {
                          const isCurrent = idx === currentIndex;
                          const selectedOpt = examAnswers[q.id];
                          const isFlag = !!examFlags[q.id];

                          return (
                            <div
                              key={q.id}
                              className={`p-1.5 rounded-xl border transition flex items-center justify-between gap-1.5 ${
                                isCurrent
                                  ? 'bg-indigo-50/60 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-800'
                                  : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => setCurrentIndex(idx)}
                                  className={`w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center ${
                                    isCurrent
                                      ? 'bg-indigo-600 text-white'
                                      : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}
                                  title="Jump to question"
                                >
                                  {idx + 1}
                                </button>
                                <button
                                  onClick={() => setExamFlags((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                                  className={`p-1 rounded transition ${
                                    isFlag
                                      ? 'text-amber-500'
                                      : 'text-slate-300 dark:text-slate-600 hover:text-slate-400'
                                  }`}
                                  title={isFlag ? 'Flagged for review' : 'Flag question'}
                                >
                                  <Flag className={`w-3 h-3 ${isFlag ? 'fill-current' : ''}`} />
                                </button>
                              </div>

                              {/* 4 Circular Bubbles A, B, C, D */}
                              <div className="flex items-center gap-1">
                                {['A', 'B', 'C', 'D'].map((opt) => {
                                  const isFilled = selectedOpt === opt;
                                  return (
                                    <button
                                      key={opt}
                                      onClick={() => {
                                        setExamAnswers((prev) => ({ ...prev, [q.id]: opt }));
                                        setCurrentIndex(idx);
                                      }}
                                      className={`w-6 h-6 rounded-full border-2 text-[10px] font-mono font-bold flex items-center justify-center transition-all ${
                                        isFilled
                                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white shadow-xs scale-105'
                                          : 'border-slate-300 dark:border-slate-600 hover:border-brand-500 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800'
                                      }`}
                                      title={`Mark option ${opt}`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* COMPACT 5-COL GRID VIEW */
                      <div className="grid grid-cols-5 gap-1.5 max-h-56 overflow-y-auto pr-0.5 scrollbar-none">
                        {mcqs.map((q, idx) => {
                          const isCurrent = idx === currentIndex;
                          const isAns = !!examAnswers[q.id];
                          const isFlag = !!examFlags[q.id];

                          let btnBg = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
                          if (isFlag) btnBg = 'bg-amber-400 text-slate-950 font-bold';
                          else if (isAns) btnBg = 'bg-brand-600 text-white';

                          return (
                            <button
                              key={q.id}
                              onClick={() => setCurrentIndex(idx)}
                              className={`w-9 h-8 rounded-lg text-xs font-bold transition flex items-center justify-center ${btnBg} ${
                                isCurrent ? 'ring-2 ring-slate-900 dark:ring-white scale-105' : ''
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <button
                      onClick={handleSubmitExam}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Finish &amp; Submit Paper</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Upgraded University Exam Grade & GPA Predictor Result Card */
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-xl mx-auto space-y-5">
                {(() => {
                  const pct = examResult?.score_percentage ?? examResult?.percentage ?? 0;
                  const gradeInfo = calculateUniversityGrade(pct);
                  const wrongCount = examResult?.incorrect_count ?? examResult?.wrong_count ?? 0;
                  const finalScore = examResult?.total_score ?? examResult?.final_score ?? 0;
                  const timeTakenSec = (mcqs.length || 20) * 60 - timeLeft;
                  const avgSpeedSec = Math.max(1, Math.round(timeTakenSec / (mcqs.length || 1)));

                  return (
                    <>
                      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-xs">
                        <GraduationCap className="w-7 h-7" />
                      </div>

                      {/* Predicted Grade Banner */}
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono font-black uppercase bg-brand-500/10 text-brand-700 dark:text-brand-300 border border-brand-500/20">
                          <span>Predicted University Standing</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-heading">
                          Grade {gradeInfo.grade} • {gradeInfo.gpa} GPA
                        </h2>
                        <p className="text-xs font-semibold text-slate-500">
                          {gradeInfo.label} (Score: {finalScore} / {mcqs.length} • {pct}%)
                        </p>
                      </div>

                      {/* 4 Performance Metric Cards */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                          <span className="text-[10px] text-slate-400 uppercase font-mono font-bold">Correct</span>
                          <p className="font-mono font-bold text-emerald-600 text-base">{examResult?.correct_count || 0}</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                          <span className="text-[10px] text-slate-400 uppercase font-mono font-bold">Wrong</span>
                          <p className="font-mono font-bold text-rose-600 text-base">{wrongCount}</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                          <span className="text-[10px] text-slate-400 uppercase font-mono font-bold">Time Taken</span>
                          <p className="font-mono font-bold text-slate-900 dark:text-white text-base">{formatTimer(timeTakenSec)}</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                          <span className="text-[10px] text-slate-400 uppercase font-mono font-bold">Avg Speed</span>
                          <p className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-base">{avgSpeedSec}s/Q</p>
                        </div>
                      </div>

                      {/* Class Challenge Room Leaderboard */}
                      {roomLeaderboard && (
                        <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-3 text-left">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Trophy className="w-4 h-4 text-amber-500" />
                              <h4 className="text-xs font-bold text-purple-950 dark:text-purple-200">
                                Class Challenge Room: {roomLeaderboard.room_code}
                              </h4>
                            </div>
                            <button
                              onClick={() => handleShareRoomWhatsApp(roomLeaderboard.room_code)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 transition"
                            >
                              <Share2 className="w-3 h-3" />
                              <span>Share on WhatsApp</span>
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            {roomLeaderboard.participants.map((p) => (
                              <div
                                key={p.id}
                                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900 flex items-center justify-between text-xs"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono font-bold text-[10px] ${
                                    p.rank === 1
                                      ? 'bg-amber-400 text-slate-950'
                                      : p.rank === 2
                                      ? 'bg-slate-300 text-slate-900'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                  }`}>
                                    {p.rank}
                                  </span>
                                  <span className="font-bold text-slate-900 dark:text-white">{p.user_name}</span>
                                </div>

                                <div className="flex items-center gap-3 font-mono">
                                  <span className="text-emerald-600 dark:text-emerald-400 font-black">
                                    {p.score} / {p.total} ({p.percentage}%)
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {p.time_taken_seconds}s
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                        <button
                          onClick={handleShareChallenge}
                          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 active:scale-95"
                          title="Challenge classmates on WhatsApp"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Challenge Classmate on WhatsApp</span>
                        </button>

                        {wrongCount > 0 && (
                          <button
                            onClick={handleReattemptMissed}
                            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 active:scale-95"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Re-Attempt {wrongCount} Missed Questions Only</span>
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setExamActive(false);
                            setExamSubmitted(false);
                            setMode('tutor');
                          }}
                          className="px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 active:scale-95"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Return to Practice</span>
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* ----------------- TAB 3: MISTAKE NOTEBOOK ----------------- */}
        {mode === 'mistakes' && (
          <div className="space-y-4">
            {mistakes.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 max-w-md mx-auto">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Mistake Notebook is Clean!
                </h3>
                <p className="text-xs text-slate-500">
                  You haven't recorded any wrong questions yet. Questions you get wrong in exam mode will automatically appear here.
                </p>
              </div>
            ) : (
              mistakes.map((m) => (
                <div
                  key={m.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      Saved Mistake • Chosen: Option {m.chosen_option || 'N/A'} (Correct: {m.correct_option})
                    </span>
                    <button
                      onClick={() => handleDeleteMistake(m.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Remove from notebook"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {m.stem}
                  </p>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>Solution: </strong>{m.explanation}
                    <ReviewLabel label={m.review_label} />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Class Challenge Room Creation Modal */}
      {isCreateRoomOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Class CR Challenge Room
                </h3>
              </div>
              <button
                onClick={() => setIsCreateRoomOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Generate a 6-digit room code with a deterministic 10-MCQ challenge. Share the room link on your class WhatsApp group so every student faces the exact same 10 questions and ranks on the live leaderboard.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  University / Campus Code Prefix:
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {['UHS', 'PU', 'FAST', 'KMU', 'NUST', 'DUHS'].map((pre) => (
                    <button
                      key={pre}
                      type="button"
                      onClick={() => setRoomPrefix(pre)}
                      className={`px-3 py-1.5 rounded-xl font-mono font-bold transition ${
                        roomPrefix === pre
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {pre}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Challenge Subject:
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-xs text-slate-900 dark:text-white"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code}: {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {roomError === 'pass' && <PassRequired>Creating a class room needs a pass. Joining a classmate's room is free for the free units.</PassRequired>}
            {roomError && roomError !== 'pass' && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{roomError}</p>}
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreateRoomOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateChallengeRoom}
                disabled={roomLoading}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-xs active:scale-95 disabled:opacity-50"
              >
                {roomLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating Room...</span>
                  </>
                ) : (
                  <>
                    <Users className="w-4 h-4" />
                    <span>Create &amp; Enter Room</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom University Examination Paper Generator Modal */}
      <CustomPaperBuilderModal
        isOpen={isPaperModalOpen}
        onClose={() => setIsPaperModalOpen(false)}
        initialSubjectId={selectedSubjectId}
      />
    </AntiCopyGuard>
  );
};

export default McqSimulatorPage;
