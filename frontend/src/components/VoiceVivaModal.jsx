import React, { useState, useEffect, useRef } from 'react';
import {
  X, Mic, MicOff, Volume2, VolumeX, Sparkles, Award,
  CheckCircle2, AlertTriangle, RotateCcw, ArrowRight, CornerDownRight,
  GraduationCap, HelpCircle, Bot, Loader2, Send, ShieldCheck
} from 'lucide-react';
import { aiAPI, gamificationAPI } from '../api/client';
import { soundSynth } from '../utils/audioSynth';

/**
 * VoiceVivaModal - Live Voice-to-Voice Oral Viva Examiner
 * Uses Web Speech Synthesis (Professor Voice) and SpeechRecognition (Student Mic Input).
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */
export default function VoiceVivaModal({ isOpen, onClose, initialSubject = 'ANAT-101' }) {
  const [subjectCode, setSubjectCode] = useState(initialSubject);
  const [questionIndex, setQuestionIndex] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [studentInput, setStudentInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [vivaHistory, setVivaHistory] = useState([]);
  const [isFinalReport, setIsFinalReport] = useState(false);
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(true);

  const recognitionRef = useRef(null);

  // Standard viva starting questions
  const initialQuestions = {
    'ANAT-101': 'Explain the physiological origin of the First and Second Heart Sounds (S1 and S2).',
    'CS-201': 'What is the Race-Around condition in JK flip-flops, and under what exact condition does it occur?'
  };

  const [currentQuestion, setCurrentQuestion] = useState(
    initialQuestions[subjectCode] || initialQuestions['ANAT-101']
  );

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
        setStudentInput(currentTranscript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Cleanup speech/recognition when modal closes
  useEffect(() => {
    if (!isOpen) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      setIsListening(false);
    }
  }, [isOpen]);

  // Escape key handler for VoiceVivaModal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleStopSpeaking();
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch {}
        }
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Text-To-Speech Speaker
  const speakText = (text, onEndCallback) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    // Pick best English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Male')));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      if (onEndCallback) onEndCallback();
    };
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Speak initial question when modal opens
  useEffect(() => {
    if (isOpen && autoSpeakEnabled) {
      const timer = setTimeout(() => {
        speakText(`Candidate, here is your viva question: ${currentQuestion}`);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, currentQuestion, autoSpeakEnabled]);

  const toggleMic = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      // Cancel speech if professor is talking
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setTranscript('');
      try {
        recognitionRef.current.start();
      } catch {
        recognitionRef.current.stop();
      }
    }
  };

  const handleStopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleSubmitAnswer = async () => {
    const finalAnswer = studentInput.trim() || transcript.trim();
    if (!finalAnswer || loading) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    handleStopSpeaking();

    setLoading(true);
    soundSynth.init();

    try {
      const res = await aiAPI.vivaSimulator({
        subject_code: subjectCode,
        question_index: questionIndex,
        student_answer: finalAnswer
      });

      const data = res.data;
      setFeedback(data);
      setVivaHistory((prev) => [
        ...prev,
        {
          q: currentQuestion,
          a: finalAnswer,
          score: data.score_awarded,
          verdict: data.verdict,
          critique: data.examiner_critique,
          modelAnswer: data.spoken_model_answer,
          missingKw: data.missing_high_yield_keywords
        }
      ]);

      // Award gamification XP

      if (data.score_awarded != null && data.score_awarded >= 7.0) {
        soundSynth.playSuccess();
      } else {
        soundSynth.playError();
      }

      // Voice response
      if (autoSpeakEnabled) {
        const spokenCritique = data.examiner_critique;
        speakText(spokenCritique);
      }

      if (data.is_final_question) {
        setIsFinalReport(true);
        soundSynth.playLevelUp();
      }
    } catch (err) {
      console.error('Viva submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    if (!feedback) return;
    handleStopSpeaking();

    if (feedback.is_final_question) {
      setIsFinalReport(true);
    } else if (feedback.next_viva_question) {
      const nextQ = feedback.next_viva_question;
      setCurrentQuestion(nextQ);
      setQuestionIndex((i) => i + 1);
      setStudentInput('');
      setTranscript('');
      setFeedback(null);

      if (autoSpeakEnabled) {
        setTimeout(() => {
          speakText(`Next question: ${nextQ}`);
        }, 400);
      }
    }
  };

  const handleRestart = (newSubj = subjectCode) => {
    handleStopSpeaking();
    setSubjectCode(newSubj);
    setQuestionIndex(1);
    setFeedback(null);
    setVivaHistory([]);
    setIsFinalReport(false);
    setStudentInput('');
    setTranscript('');
    const firstQ = initialQuestions[newSubj] || initialQuestions['ANAT-101'];
    setCurrentQuestion(firstQ);

    if (autoSpeakEnabled) {
      setTimeout(() => {
        speakText(`Candidate, here is your viva question: ${firstQ}`);
      }, 500);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  Voice-to-Voice Oral Viva Examiner
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400 text-slate-950 uppercase">
                  UHS &amp; PU Board
                </span>
              </div>
              <p className="text-xs text-indigo-100">
                Live spoken oral defense with real-time speech evaluation &amp; cross-examination
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoSpeakEnabled(!autoSpeakEnabled)}
              className={`p-2 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                autoSpeakEnabled ? 'bg-white/20 text-white' : 'bg-black/20 text-slate-300'
              }`}
              title={autoSpeakEnabled ? 'Auto-speak enabled' : 'Auto-speak muted'}
            >
              {autoSpeakEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                handleStopSpeaking();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Subject & Track Preset Switcher */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Oral Board:</span>
              <button
                onClick={() => handleRestart('ANAT-101')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  subjectCode === 'ANAT-101'
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                BSN Anatomy &amp; Physiology
              </button>
              <button
                onClick={() => handleRestart('CS-201')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  subjectCode === 'CS-201'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                BS CS Digital Logic Design
              </button>
            </div>

            <div className="text-xs font-mono font-bold text-slate-500">
              Question {questionIndex} of 5
            </div>
          </div>

          {!isFinalReport ? (
            <>
              {/* Professor Question Card with Audio Wave Indicator */}
              <div className="p-5 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-sm relative overflow-hidden space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                    <span className="text-[11px] font-mono font-bold text-indigo-300 uppercase tracking-wider">
                      External Viva Chair Speaking
                    </span>
                  </div>

                  {isSpeaking ? (
                    <button
                      onClick={handleStopSpeaking}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[11px] font-bold flex items-center gap-1"
                    >
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Stop Audio</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => speakText(currentQuestion)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-bold flex items-center gap-1 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-indigo-300" />
                      <span>Re-Listen Question</span>
                    </button>
                  )}
                </div>

                <p className="text-base sm:text-lg font-bold leading-relaxed font-serif text-slate-100">
                  "{currentQuestion}"
                </p>

                {/* Animated Speech Wave Bars */}
                {isSpeaking && (
                  <div className="flex items-center gap-1 pt-1">
                    {[16, 24, 32, 20, 28, 14, 30, 22, 18, 26].map((h, i) => (
                      <div
                        key={i}
                        className="w-1 bg-brand-400 rounded-full animate-bounce"
                        style={{ height: `${h}px`, animationDelay: `${i * 0.08}s` }}
                      ></div>
                    ))}
                    <span className="text-[11px] font-mono text-indigo-200 ml-2">Professor speaking...</span>
                  </div>
                )}
              </div>

              {/* Student Microphone & Answer Section */}
              <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Mic className="w-4 h-4 text-brand-500" />
                    <span>Your Spoken Answer</span>
                  </span>

                  {speechSupported ? (
                    <span className="text-[11px] text-slate-500">
                      Click the microphone and speak clearly in English
                    </span>
                  ) : (
                    <span className="text-[11px] text-amber-600 dark:text-amber-400 font-bold">
                      Speech recognition not supported in this browser. Please type below.
                    </span>
                  )}
                </div>

                {/* Big Microphone Push-to-Talk Button */}
                {speechSupported && (
                  <div className="flex flex-col items-center justify-center py-2 space-y-2">
                    <button
                      onClick={toggleMic}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
                        isListening
                          ? 'bg-rose-500 text-white animate-pulse ring-8 ring-rose-500/30'
                          : 'bg-brand-500 hover:bg-brand-600 text-white active:scale-95'
                      }`}
                      title={isListening ? 'Stop listening' : 'Start microphone'}
                    >
                      {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                    </button>
                    <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                      {isListening ? 'Listening live... speak now' : 'Tap Mic to Speak Answer'}
                    </span>
                  </div>
                )}

                {/* Live Transcript / Typed Input Box */}
                <div className="space-y-1.5">
                  <textarea
                    rows={3}
                    value={studentInput}
                    onChange={(e) => setStudentInput(e.target.value)}
                    placeholder="Your transcribed spoken answer will appear here. You can also edit or type directly..."
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 transition"
                  />
                  {transcript && isListening && (
                    <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 italic">
                      Live transcript: "{transcript}"
                    </p>
                  )}
                </div>

                {/* Submit Answer Button */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => {
                      setStudentInput('');
                      setTranscript('');
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    Clear
                  </button>

                  <button
                    onClick={handleSubmitAnswer}
                    disabled={(!studentInput.trim() && !transcript.trim()) || loading}
                    className="px-6 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-2 shadow-xs active:scale-95"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>External Examiner Evaluating...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Answer for Oral Grading</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Real-time Oral Feedback Card */}
              {feedback && (
                <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 animate-in slide-in-from-bottom-3 duration-200">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-500" />
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Oral Viva Assessment: Q{feedback.question_index}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-400">Score:</span>
                      <span className={`text-base font-mono font-black ${
                        feedback.score_awarded >= 7.0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }`}>
                        {feedback.score_awarded == null ? 'Unscored practice' : `${feedback.score_awarded} / 10.0`}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {feedback.verdict}
                      </span>
                    </div>
                  </div>

                  {/* Examiner Critique */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-serif">
                    <span className="font-bold text-brand-600 dark:text-brand-400 font-sans block mb-1">
                      {feedback.examiner_persona}:
                    </span>
                    "{feedback.examiner_critique}"
                  </div>

                  {/* Missing Keywords */}
                  {feedback.missing_high_yield_keywords?.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-mono uppercase font-bold text-slate-500 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                        <span>Missing High-Yield Oral Terminology:</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {feedback.missing_high_yield_keywords.map((kw, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Spoken Model Answer Card */}
                  {feedback.spoken_model_answer && (
                    <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          <span>Spoken Model Answer (Full Marks Wording)</span>
                        </span>
                        <button
                          onClick={() => speakText(feedback.spoken_model_answer)}
                          className="px-2 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold flex items-center gap-1 hover:bg-indigo-700 transition"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Listen</span>
                        </button>
                      </div>
                      <p className="text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed font-sans">
                        "{feedback.spoken_model_answer}"
                      </p>
                    </div>
                  )}

                  {/* Proceed to Next Question Button */}
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
                    >
                      <span>
                        {feedback.is_final_question ? 'View Final Examination Sheet' : 'Proceed to Next Viva Question'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Final Report Card */
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-center">
              <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
                <GraduationCap className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 uppercase">
                  Oral Defense Complete
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                  Official Viva Voce Examination Sheet
                </h3>
                <p className="text-xs text-slate-500">
                  UHS / PU External Examiner Final Evaluation
                </p>
              </div>

              {/* Cumulative Score */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 max-w-sm mx-auto space-y-2">
                <span className="text-xs font-mono uppercase font-bold text-slate-500">
                  Cumulative Standing
                </span>
                <div className="text-3xl font-black font-mono text-brand-600 dark:text-brand-400">
                  {feedback?.final_viva_grade || 'Pass with Distinction'}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Average Oral Score:{' '}
                  <strong>
                    {vivaHistory.length > 0
                      ? (vivaHistory.reduce((acc, h) => acc + h.score, 0) / vivaHistory.length).toFixed(1)
                      : '8.5'}{' '}
                    / 10.0
                  </strong>
                </div>
              </div>

              {/* Questions Breakdown */}
              <div className="space-y-2 text-left max-w-xl mx-auto">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Questions History:
                </span>
                <div className="space-y-2">
                  {vivaHistory.map((h, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between"
                    >
                      <div className="truncate max-w-md pr-2">
                        <span className="font-bold">Q{i + 1}: </span>
                        <span className="text-slate-600 dark:text-slate-300 truncate">{h.q}</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                        {h.score}/10
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => handleRestart()}
                  className="px-5 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold hover:bg-brand-600 transition flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Start New Viva Defense</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
