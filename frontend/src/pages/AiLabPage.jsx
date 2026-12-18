import React, { useState, useEffect } from 'react';
import { 
  Bot, Award, CheckCircle2, AlertTriangle, Sparkles, Send, 
  RotateCcw, BookOpen, Star, FileText, ChevronRight, HelpCircle, Trophy,
  HeartPulse, Cpu, GraduationCap, Zap, Swords, Mic, Volume2, FileSpreadsheet
} from 'lucide-react';
import { aiAPI, gamificationAPI } from '../api/client';
import { soundSynth } from '../utils/audioSynth';
import { Link } from 'react-router-dom';
import VoiceVivaModal from '../components/VoiceVivaModal';
import HandoutConverterModal from '../components/HandoutConverterModal';
import StudyTutor from '../components/StudyTutor';

export default function AiLabPage() {
  const [activeTab, setActiveTab] = useState('tutor');
  const [isVoiceVivaOpen, setIsVoiceVivaOpen] = useState(false);
  const [isHandoutModalOpen, setIsHandoutModalOpen] = useState(false);

  const closeAllModals = () => {
    setIsVoiceVivaOpen(false);
    setIsHandoutModalOpen(false);
  };

  const openModal = (setter) => {
    closeAllModals();
    setter(true);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isVoiceVivaOpen || isHandoutModalOpen) {
          closeAllModals();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVoiceVivaOpen, isHandoutModalOpen]);

  // Viva Simulator State
  const [vivaSubject, setVivaSubject] = useState('ANAT-101');
  const [vivaIndex, setVivaIndex] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(
    "Explain the physiological origin of the First and Second Heart Sounds (S1 and S2)."
  );
  const [studentAnswer, setStudentAnswer] = useState('');
  const [vivaFeedback, setVivaFeedback] = useState(null);
  const [vivaHistory, setVivaHistory] = useState([]);
  const [vivaLoading, setVivaLoading] = useState(false);
  const [isFinalReport, setIsFinalReport] = useState(false);

  // SEQ Grader State
  const [sampleSeqs, setSampleSeqs] = useState([]);
  const [selectedSeqId, setSelectedSeqId] = useState('');
  const [seqQuestion, setSeqQuestion] = useState('');
  const [seqStudentAnswer, setSeqStudentAnswer] = useState('');
  const [seqResult, setSeqResult] = useState(null);
  const [seqLoading, setSeqLoading] = useState(false);

  useEffect(() => {
    aiAPI.getSampleSeqs().then((res) => {
      setSampleSeqs(res.data);
      if (res.data.length > 0) {
        setSelectedSeqId(res.data[0].id.toString());
        setSeqQuestion(res.data[0].question);
      }
    }).catch(() => {});
  }, []);

  const handleSeqSelect = (idStr) => {
    setSelectedSeqId(idStr);
    const item = sampleSeqs.find((s) => s.id.toString() === idStr);
    if (item) {
      setSeqQuestion(item.question);
      setSeqResult(null);
    }
  };

  const handleVivaSubmit = async () => {
    if (!studentAnswer.trim() || vivaLoading) return;
    soundSynth.init();
    setVivaLoading(true);

    try {
      const res = await aiAPI.vivaSimulator({
        subject_code: vivaSubject,
        question_index: vivaIndex,
        student_answer: studentAnswer
      });

      const feedback = res.data;
      setVivaFeedback(feedback);
      setVivaHistory([...vivaHistory, { q: currentQuestion, a: studentAnswer, res: feedback }]);

      // Award XP

      if (feedback.score_awarded != null && feedback.score_awarded >= 7.0) {
        soundSynth.playSuccess();
      } else if (feedback.score_awarded != null) {
        soundSynth.playError();
      }

      if (feedback.is_final_question) {
        setIsFinalReport(true);
        soundSynth.playLevelUp();
      } else if (feedback.next_viva_question) {
        setCurrentQuestion(feedback.next_viva_question);
        setVivaIndex((i) => i + 1);
        setStudentAnswer('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setVivaLoading(false);
    }
  };

  const restartViva = (subj = vivaSubject) => {
    setVivaSubject(subj);
    setVivaIndex(1);
    setIsFinalReport(false);
    setVivaFeedback(null);
    setVivaHistory([]);
    setStudentAnswer('');
    setCurrentQuestion(
      subj === 'ANAT-101'
        ? "Explain the physiological origin of the First and Second Heart Sounds (S1 and S2)."
        : "What is the Race-Around condition in JK flip-flops, and under what exact condition does it occur?"
    );
  };

  const handleGradeSeq = async () => {
    if (!seqQuestion.trim() || !seqStudentAnswer.trim() || seqLoading) return;
    soundSynth.init();
    setSeqLoading(true);

    try {
      const res = await aiAPI.gradeSeq({
        question_text: seqQuestion,
        student_answer: seqStudentAnswer,
        marking_scheme_max: 5.0
      });
      setSeqResult(res.data);
      soundSynth.playSuccess();
      // Award XP for deliberate study practice
    } catch (err) {
      console.error(err);
      soundSynth.playError();
    } finally {
      setSeqLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-32 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-900 shadow-sm">
              AI Academic Studio
            </span>
            <span className="text-xs text-indigo-100 font-medium">Lesson-based study support</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            Study assistant & practice studio
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100 max-w-lg mt-1">
            Understand your lesson, ask for hints, and practise explaining your reasoning. Viva and written-answer reflection are unscored.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold transition-colors shrink-0"
        >
          ← Dashboard
        </Link>
      </div>

      {/* Quick Interactive Arcade Launchers (60s Blitz & Boss Battle) */}
      <div className="flex flex-col items-stretch gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Exam Readiness Arcade:
          </span>
          <span className="text-[11px] text-slate-500">
            Speed drill &amp; boss battle simulators
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full">
          <Link
            to="/blitz"
            className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:bg-indigo-100 transition flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>60s Exam Blitz</span>
          </Link>
          <Link
            to="/boss-battle"
            className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-100 transition flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Final Boss Battle</span>
          </Link>
          <button
            onClick={() => openModal(setIsHandoutModalOpen)}
            className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-100 transition flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Paste Slides / Notes</span>
          </button>
        </div>
      </div>

      {/* Main Studio Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl p-1.5 shadow-sm">
        <button className="min-h-11 flex-1 rounded-xl px-3 py-3 font-semibold" aria-pressed={activeTab === 'tutor'} onClick={() => setActiveTab('tutor')}>Lesson tutor</button>
        <button
          onClick={() => setActiveTab('viva')}
          className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeTab === 'viva'
              ? 'bg-brand-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Bot className="w-4 h-4" />
          Viva self-practice
        </button>
        <button
          onClick={() => setActiveTab('seq')}
          className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeTab === 'seq'
              ? 'bg-brand-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          Written-answer self-review
        </button>
      </div>

      {/* MODE 1: Virtual Viva Professor Simulator */}
      {activeTab === 'tutor' && <StudyTutor />}
      {activeTab === 'viva' && (
        <div className="space-y-6">
          {/* Phase 38: Live Voice-to-Voice Viva Examiner Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold tracking-tight">Live Voice-to-Voice Oral Viva Room</h4>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-400 text-slate-950 uppercase">
                    Mic &amp; Audio
                  </span>
                </div>
                <p className="text-xs text-emerald-100">
                  Speak your viva defense aloud using your microphone. The AI external examiner speaks back and cross-examines you live.
                </p>
              </div>
            </div>

            <button
              onClick={() => openModal(setIsVoiceVivaOpen)}
              className="px-4 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-emerald-50 transition shadow-xs flex items-center gap-1.5 shrink-0 active:scale-95"
            >
              <Volume2 className="w-4 h-4 text-emerald-600" />
              <span>Launch Voice Viva Room</span>
            </button>
          </div>

          {/* Discipline Selector */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Viva Discipline:
              </span>
              <button
                onClick={() => restartViva('ANAT-101')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                  vivaSubject === 'ANAT-101'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600'
                }`}
              >
                <HeartPulse className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>BSN: Anatomy &amp; Physiology</span>
              </button>
              <button
                onClick={() => restartViva('CS-102')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                  vivaSubject === 'CS-102'
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600'
                }`}
              >
                <Cpu className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>BS CS: Digital Logic Design</span>
              </button>
            </div>

            <button
              onClick={() => restartViva(vivaSubject)}
              className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-semibold flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart Viva Session
            </button>
          </div>

          {!isFinalReport ? (
            /* Active Viva Card */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md space-y-5">
              {/* Professor Banner */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                    <GraduationCap className="w-5 h-5 text-brand-300 dark:text-white shrink-0" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {vivaSubject === 'ANAT-101'
                        ? 'Prof. Dr. Tariq Mahmood'
                        : 'Prof. Dr. Aftab Hussain'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {vivaSubject === 'ANAT-101'
                        ? 'External Examiner • King Edward / UHS Examination Board'
                        : 'External Examiner • NUST / FAST-NU CS Department'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800">
                    Question {vivaIndex} of 5
                  </span>
                </div>
              </div>

              {/* Examiner's Question Bubble */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                <span className="text-[10px] uppercase font-bold text-brand-600 dark:text-brand-400 block mb-1">
                  Examiner Asks:
                </span>
                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                  "{currentQuestion}"
                </p>
              </div>

              {/* Previous Question Feedback Strip (if available) */}
              {vivaFeedback && (
                <div className="p-4 rounded-xl border bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Examiner Score: <strong>{vivaFeedback.score_awarded == null ? 'Unscored practice' : `${vivaFeedback.score_awarded} / 10.0`}</strong> ({vivaFeedback.verdict})
                    </span>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      +{vivaFeedback.xp_earned} XP Awarded
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 italic">
                    "{vivaFeedback.examiner_critique}"
                  </p>
                  {vivaFeedback.missing_high_yield_keywords?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                      <span className="text-slate-500 font-semibold">Keywords to include:</span>
                      {vivaFeedback.missing_high_yield_keywords.map((kw, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Student Oral Response Area */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Your Oral Viva Response (Type as you would speak in front of the professor):
                </label>
                <textarea
                  rows={4}
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="e.g. Sir, the First Heart Sound (S1) is produced by the closure of the atrioventricular valves at the beginning of isovolumetric contraction..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-[11px] text-slate-400">
                  Be concise. Use anatomical / hardware terminology.
                </span>
                <button
                  onClick={handleVivaSubmit}
                  disabled={vivaLoading || !studentAnswer.trim()}
                  className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all hover:scale-105 flex items-center gap-2"
                >
                  {vivaLoading ? 'Professor is Grading...' : 'Submit Viva Answer →'}
                </button>
              </div>
            </div>
          ) : (
            /* Viva Readiness Final Report Card */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-xl space-y-6 animate-in zoom-in-95">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <Trophy className="w-8 h-8 animate-bounce" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Official Viva Session Completed
                </span>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                  {vivaFeedback?.final_viva_grade || 'Pass with Distinction (A+)'}
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  You successfully faced all 5 oral examination questions. Your viva readiness rating is certified for UHS and University finals.
                </p>
              </div>

              {/* History Summary */}
              <div className="max-w-lg mx-auto text-left space-y-3">
                {vivaHistory.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-xs flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                        Q{idx + 1}: {item.q}
                      </span>
                      <span className="text-[11px] text-slate-500 italic truncate block">
                        Verdict: {item.res.verdict}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-brand-600 dark:text-brand-400 shrink-0">
                      {item.res.score_awarded == null ? 'Unscored' : `${item.res.score_awarded} / 10`}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => restartViva(vivaSubject)}
                className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md transition-all hover:scale-105 inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Practice Another Viva Session
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: 5-Mark Past Paper SEQ Grader */}
      {activeTab === 'seq' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Select a Real University Past Paper SEQ (or Type Your Own):
              </label>
              <select
                value={selectedSeqId}
                onChange={(e) => handleSeqSelect(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {sampleSeqs.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.track} • {s.year}] {s.subject}: {s.question.slice(0, 70)}...
                  </option>
                ))}
              </select>
            </div>

            {/* Question Text Display */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <span className="text-[10px] uppercase font-bold text-brand-600 dark:text-brand-400 block mb-1">
                Selected Examination Short Essay Question (5.0 Marks):
              </span>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                {seqQuestion}
              </p>
            </div>

            {/* Student Written Response */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Write Your Answer / Heading Structure (Use headings, bullet points, and cite diagrams):
              </label>
              <textarea
                rows={7}
                value={seqStudentAnswer}
                onChange={(e) => setSeqStudentAnswer(e.target.value)}
                placeholder="1. Definition & Overview:&#10;2. Step-by-Step Mechanism:&#10;3. Circuit Diagram / Anatomical Relations:&#10;4. Clinical / Engineering Significance:&#10;5. Key Values / Formulas:"
                className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-slate-400">
                AI evaluates keyword density, heading structure, and diagram citations.
              </span>
              <button
                onClick={handleGradeSeq}
                disabled={seqLoading || !seqStudentAnswer.trim()}
                className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all hover:scale-105 flex items-center gap-2"
              >
                {seqLoading ? 'Evaluating Rubrics...' : 'Grade My SEQ (5 Marks) →'}
              </button>
            </div>
          </div>

          {/* SEQ Evaluation Rubric Output */}
          {seqResult && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-in slide-in-from-bottom-3 duration-200">
              {/* Score Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-4">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Practice feedback
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {seqResult.examiner_verdict}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Assessment</span>
                    <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                      {seqResult.score_awarded == null ? 'Not graded' : `${seqResult.score_awarded} / ${seqResult.max_score}`}
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl font-black text-sm bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200">
                    {seqResult.percentage == null ? 'Self-review' : `${seqResult.percentage}%`}
                  </span>
                </div>
              </div>

              {/* Rubric Breakdown Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
                  Answer review checklist
                </h4>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="p-3">Evaluation Criteria</th>
                        <th className="p-3 text-center">Marks Obtained</th>
                        <th className="p-3 text-center">Max Marks</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {seqResult.rubric_breakdown.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="p-3 font-medium text-slate-900 dark:text-slate-200">
                            {r.criterion}
                          </td>
                          <td className="p-3 text-center font-mono font-bold text-brand-600 dark:text-brand-400">
                            {r.marks_obtained}
                          </td>
                          <td className="p-3 text-center font-mono text-slate-400">
                            {r.max_marks}
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Strengths & Missing Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 space-y-2">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Strengths in Your Answer:
                  </span>
                  <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc list-inside">
                    {seqResult.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 space-y-2">
                  <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Missing Points That Cost Marks:
                  </span>
                  <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc list-inside">
                    {seqResult.missing_points.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Voice-to-Voice Oral Viva Examiner Modal */}
      <VoiceVivaModal
        isOpen={isVoiceVivaOpen}
        onClose={() => setIsVoiceVivaOpen(false)}
        initialSubject={vivaSubject}
      />

      {/* Teacher Handout / Slide Converter Modal */}
      <HandoutConverterModal
        isOpen={isHandoutModalOpen}
        onClose={() => setIsHandoutModalOpen(false)}
      />
    </div>
  );
}

