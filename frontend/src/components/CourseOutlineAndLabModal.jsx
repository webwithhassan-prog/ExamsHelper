import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, BookOpen, FlaskConical, Terminal, Cpu, CheckCircle2,
  Copy, Check, FileText, ChevronDown, ChevronUp, Search,
  Award, ShieldCheck, Printer, AlertTriangle, Layers, Code,
  Binary, Stethoscope, Sparkles, BookMarked, HelpCircle, ArrowRight
} from 'lucide-react';
import { studyAPI } from '../api/client';

export default function CourseOutlineAndLabModal({
  isOpen,
  onClose,
  subjectId,
  subjectCode = '',
  subjectName = ''
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [outlineData, setOutlineData] = useState(null);
  const [activeTab, setActiveTab] = useState('outline'); // 'outline' | 'lab'
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedWeeks, setExpandedWeeks] = useState({});
  const [selectedExpIndex, setSelectedExpIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);

  // Fetch full course outline & lab manual
  useEffect(() => {
    if (!isOpen || !subjectId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    studyAPI.getFullOutline(subjectId)
      .then((res) => {
        if (!isMounted) return;
        setOutlineData(res.data);
        // Default to lab tab if it's a dedicated lab course
        if (res.data?.is_lab && res.data?.practical_lab_manual?.length > 0) {
          setActiveTab('lab');
        } else {
          setActiveTab('outline');
        }
        // Expand first 2 weeks by default
        setExpandedWeeks({ 1: true, 2: true });
        setSelectedExpIndex(0);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.response?.data?.detail || 'Failed to load official curriculum outline.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, subjectId]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const toggleWeek = useCallback((weekNum) => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [weekNum]: !prev[weekNum]
    }));
  }, []);

  const expandAllWeeks = useCallback(() => {
    if (!outlineData?.weeks) return;
    const all = {};
    outlineData.weeks.forEach((w) => {
      all[w.week_number] = true;
    });
    setExpandedWeeks(all);
  }, [outlineData]);

  const collapseAllWeeks = useCallback(() => {
    setExpandedWeeks({});
  }, []);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }, []);

  // Filtered weeks
  const filteredWeeks = useMemo(() => {
    if (!outlineData?.weeks) return [];
    if (!searchQuery.trim()) return outlineData.weeks;
    const q = searchQuery.toLowerCase();
    return outlineData.weeks.filter((w) => {
      const matchTitle = w.title?.toLowerCase().includes(q);
      const matchMicro = w.micro_topics?.some((m) =>
        m.topic_title?.toLowerCase().includes(q) ||
        m.textbook_explanation?.toLowerCase().includes(q) ||
        m.roman_urdu_summary?.toLowerCase().includes(q)
      );
      return matchTitle || matchMicro;
    });
  }, [outlineData, searchQuery]);

  // Filtered lab experiments
  const labExperiments = useMemo(() => {
    return outlineData?.practical_lab_manual || [];
  }, [outlineData]);

  const filteredLabs = useMemo(() => {
    if (!labExperiments.length) return [];
    if (!searchQuery.trim()) return labExperiments;
    const q = searchQuery.toLowerCase();
    return labExperiments.filter((exp) => {
      const matchTitle = exp.title.toLowerCase().includes(q);
      const matchAim = exp.aim.toLowerCase().includes(q);
      const matchApp = exp.apparatus_or_environment?.toLowerCase().includes(q);
      const matchViva = exp.viva_questions?.some((v) =>
        v.question.toLowerCase().includes(q) || v.model_answer.toLowerCase().includes(q)
      );
      return matchTitle || matchAim || matchApp || matchViva;
    });
  }, [labExperiments, searchQuery]);

  const activeExp = filteredLabs[selectedExpIndex] || filteredLabs[0] || labExperiments[0];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative w-full max-w-5xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto"
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                {outlineData?.subject_code || subjectCode}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${
                outlineData?.is_lab
                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                  : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
              }`}>
                {outlineData?.is_lab ? (
                  <>
                    <FlaskConical className="w-3 h-3" />
                    Practical Lab Course
                  </>
                ) : (
                  <>
                    <BookOpen className="w-3 h-3" />
                    Academic Theory Course
                  </>
                )}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-200/60 dark:bg-slate-800">
                {outlineData?.credit_hours || '3 Cr. Hrs'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {outlineData?.subject_name || subjectName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate max-w-2xl">
              <BookMarked className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
              <span className="font-medium text-slate-700 dark:text-slate-300">Prescribed Reference:</span>
              <span className="truncate">{outlineData?.reference_textbook || 'Official HEC & University Syllabus Standard'}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800 transition flex-shrink-0"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher & Search Bar */}
        <div className="px-5 sm:px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              onClick={() => setActiveTab('outline')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'outline'
                  ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              16-Week Academic Outline
              {outlineData?.weeks && (
                <span className="ml-1 px-1.5 py-0.2 bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-full text-[10px] font-mono">
                  {outlineData.weeks.length}
                </span>
              )}
            </button>

            {labExperiments.length > 0 && (
              <button
                onClick={() => setActiveTab('lab')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === 'lab'
                    ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                14-Experiment Lab Manual
                <span className="ml-1 px-1.5 py-0.2 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-full text-[10px] font-mono">
                  {labExperiments.length}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-grow sm:flex-grow-0 sm:min-w-[280px]">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder={activeTab === 'outline' ? 'Search topics, Urdu keywords...' : 'Search experiments, IC pinouts...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            {activeTab === 'outline' && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={expandAllWeeks}
                  className="px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  title="Expand All Weeks"
                >
                  Expand All
                </button>
                <button
                  onClick={collapseAllWeeks}
                  className="px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  title="Collapse All Weeks"
                >
                  Collapse
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-grow no-scrollbar">
          {loading && (
            <div className="py-16 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Compiling authentic 16-week scheme of study and laboratory manual...
              </p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-center space-y-2">
              <AlertTriangle className="w-6 h-6 text-rose-500 mx-auto" />
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>
            </div>
          )}

          {!loading && !error && activeTab === 'outline' && (
            <div className="space-y-4">
              {filteredWeeks.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 font-mono">
                  No weekly topics matched "{searchQuery}".
                </div>
              ) : (
                filteredWeeks.map((week) => {
                  const isExpanded = !!expandedWeeks[week.week_number];
                  const isMidTerm = week.week_number === 8;
                  const isFinalTerm = week.week_number === 16;

                  return (
                    <React.Fragment key={week.week_number}>
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 overflow-hidden shadow-sm transition hover:border-slate-300 dark:hover:border-slate-700">
                        {/* Week Accordion Header */}
                        <button
                          onClick={() => toggleWeek(week.week_number)}
                          className="w-full px-4 sm:px-5 py-3.5 text-left flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/80 hover:bg-slate-100/70 dark:hover:bg-slate-800 transition"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-xl bg-brand-500 text-white font-mono font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-sm shadow-brand-500/20">
                              W{week.week_number}
                            </span>
                            <div>
                              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                {week.title}
                              </h3>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {week.micro_topics?.length || 0} Micro-topics • Mid/Final Weightage
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {isMidTerm && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                                Mid-Term Gate
                              </span>
                            )}
                            {isFinalTerm && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                                Final Comprehensive
                              </span>
                            )}
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-slate-400" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                        </button>

                        {/* Week Accordion Body */}
                        {isExpanded && (
                          <div className="p-4 sm:p-5 space-y-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                            {/* Micro-Topics List */}
                            {week.micro_topics?.length > 0 && (
                              <div className="space-y-3">
                                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block">
                                  Micro-Topics &amp; Academic Outlines ({week.micro_topics.length} Sections):
                                </span>
                                <div className="space-y-3">
                                  {week.micro_topics.map((micro, mIdx) => (
                                    <div
                                      key={mIdx}
                                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2.5"
                                    >
                                      {/* Micro Header */}
                                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                                        <CheckCircle2 className="w-4 h-4 text-brand-500 flex-shrink-0" />
                                        <span>{micro.topic_title}</span>
                                      </div>

                                      {/* Textbook Academic Explanation */}
                                      {micro.textbook_explanation && (
                                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-[11px] pl-6">
                                          {micro.textbook_explanation}
                                        </p>
                                      )}

                                      {/* Worked Example */}
                                      {micro.worked_example && (
                                        <div className="ml-6 p-3 rounded-xl bg-slate-900 text-slate-100 font-mono space-y-1 shadow-inner">
                                          <div className="flex items-center justify-between">
                                            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 flex items-center gap-1">
                                              <Terminal className="w-3 h-3" />
                                              Worked Problem / Derivation:
                                            </span>
                                            <button
                                              onClick={() => handleCopy(micro.worked_example)}
                                              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
                                              title="Copy Worked Solution"
                                            >
                                              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                          </div>
                                          <pre className="text-[11px] leading-relaxed whitespace-pre-wrap font-mono text-slate-200">
                                            {micro.worked_example}
                                          </pre>
                                        </div>
                                      )}

                                      {/* Roman Urdu Digest */}
                                      {micro.roman_urdu_summary && (
                                        <div className="ml-6 p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 space-y-1">
                                          <span className="text-[10px] font-mono font-bold uppercase text-amber-700 dark:text-amber-400 flex items-center gap-1">
                                            <Sparkles className="w-3 h-3" />
                                            Roman Urdu Quick Digest:
                                          </span>
                                          <p className="text-[11px] leading-relaxed italic">
                                            "{micro.roman_urdu_summary}"
                                          </p>
                                        </div>
                                      )}

                                      {/* Past Paper Question & Marking Key */}
                                      {micro.past_paper_question && (
                                        <div className="ml-6 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                                          <span className="text-[10px] font-mono font-bold uppercase text-slate-600 dark:text-slate-400 flex items-center gap-1">
                                            <Award className="w-3 h-3 text-brand-500" />
                                            University Past Paper Standard:
                                          </span>
                                          <p className="text-slate-800 dark:text-slate-200 font-medium text-[11px]">
                                            {micro.past_paper_question}
                                          </p>
                                          {micro.examiner_marking_key && (
                                            <p className="text-[10px] text-brand-600 dark:text-brand-400 font-mono">
                                              Marking Key: {micro.examiner_marking_key}
                                            </p>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Mid-term Break Divider between Week 8 and 9 */}
                      {isMidTerm && (
                        <div className="my-4 py-2 px-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-brand-500/10 to-transparent border-l-4 border-amber-500 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">
                            MID-TERM EXAMINATION WINDOW (WEEKS 1–8 SYLLABUS GATE)
                          </span>
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold uppercase">
                            30% Internal Sessional Marks
                          </span>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </div>
          )}

          {!loading && !error && activeTab === 'lab' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Column: 14 Experiment Selector Pills */}
              <div className="lg:col-span-4 space-y-2 max-h-[65vh] overflow-y-auto no-scrollbar pr-1">
                <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block px-1">
                  14 Practical Lab Experiments:
                </span>
                {filteredLabs.map((exp, idx) => {
                  const currentLabNum = exp.lab_number || exp.experiment_number || (idx + 1);
                  const selectedLabNum = (filteredLabs[selectedExpIndex] || filteredLabs[0])?.lab_number || (filteredLabs[selectedExpIndex] || filteredLabs[0])?.experiment_number;
                  const isSelected = selectedLabNum === currentLabNum;
                  return (
                    <button
                      key={currentLabNum}
                      onClick={() => setSelectedExpIndex(idx)}
                      className={`w-full p-3 rounded-xl text-left border transition flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-rose-500/10 border-rose-500/40 text-rose-700 dark:text-rose-300 shadow-sm'
                          : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg text-[11px] font-mono font-bold flex items-center justify-center flex-shrink-0 ${
                        isSelected
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                      }`}>
                        {currentLabNum}
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold truncate leading-tight">
                          {exp.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {exp.aim || exp.theory_and_formula}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Full Experiment Workbench Details */}
              <div className="lg:col-span-8 space-y-4">
                {activeExp ? (
                  <div className="space-y-4">
                    {/* Experiment Header */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-rose-500 text-white">
                          Experiment #{activeExp.lab_number || activeExp.experiment_number}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5 text-brand-500" />
                          Practical Lab Standard
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {activeExp.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <strong>Aim / Theory: </strong>{activeExp.aim || activeExp.theory_and_formula}
                      </p>
                    </div>

                    {/* Apparatus / Environment */}
                    {activeExp.apparatus_or_environment && (
                      <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 text-xs space-y-1">
                        <span className="text-[10px] font-mono font-bold uppercase text-amber-700 dark:text-amber-400 flex items-center gap-1">
                          <Layers className="w-3 h-3" />
                          Apparatus, Required Hardware / Software Setting:
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                          {activeExp.apparatus_or_environment}
                        </p>
                      </div>
                    )}

                    {/* Complete Worked Example / Breadboard Pinout / Runnable Code Block */}
                    {activeExp.complete_worked_example && (
                      <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-lg space-y-2">
                        <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                            <Code className="w-3.5 h-3.5" />
                            Hardware Circuit Wiring Pinout / Runnable Source Code:
                          </span>
                          <button
                            onClick={() => handleCopy(activeExp.complete_worked_example)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-mono text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-1"
                          >
                            {copiedCode ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy Code
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed no-scrollbar whitespace-pre-wrap">
                          {activeExp.complete_worked_example}
                        </pre>
                      </div>
                    )}

                    {/* Expected Output / Observation & Truth Table */}
                    {(activeExp.expected_output || activeExp.sample_input_and_output) && (
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5 font-mono">
                        <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Binary className="w-3.5 h-3.5 text-brand-500" />
                          Observation Table / Expected Terminal Output:
                        </span>
                        <pre className="text-[11px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                          {activeExp.expected_output || activeExp.sample_input_and_output}
                        </pre>
                      </div>
                    )}

                    {/* Step-by-Step Execution Dry Run */}
                    {(activeExp.step_by_step_dry_run || activeExp.dry_run_or_observation_table) && (
                      <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-xs space-y-1.5 font-mono">
                        <span className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                          <Terminal className="w-3.5 h-3.5" />
                          Step-by-Step Execution Trace / Verification:
                        </span>
                        <pre className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-mono">
                          {activeExp.step_by_step_dry_run || activeExp.dry_run_or_observation_table}
                        </pre>
                      </div>
                    )}

                    {/* OSPE & External Viva Examination Questions */}
                    {activeExp.viva_questions?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 font-mono">
                          <HelpCircle className="w-4 h-4 text-rose-500" />
                          External Practical & OSPE Viva Examination Questions:
                        </span>
                        <div className="space-y-2.5">
                          {activeExp.viva_questions.map((viva, vIdx) => (
                            <div
                              key={vIdx}
                              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                            >
                              <p className="font-bold text-slate-900 dark:text-slate-100">
                                Q{vIdx + 1}: {viva.question}
                              </p>
                              <div className="pl-3 border-l-2 border-emerald-500 space-y-1">
                                <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                                  <strong>Model Answer: </strong>{viva.answer || viva.model_answer}
                                </p>
                                {(viva.examiner_tip || viva.examiner_trap) && (
                                  <p className="text-[10px] text-amber-700 dark:text-amber-400 font-mono italic">
                                    <strong>Examiner Trap / Tip: </strong>{viva.examiner_tip || viva.examiner_trap}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-12 text-center text-xs text-slate-400 font-mono">
                    Select an experiment to view full breadboard pinouts, runnable code, and viva questions.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Official Pakistani HEC / PNC / Board Syllabus Standard</span>
          </div>
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-sans font-medium text-xs flex items-center gap-1.5 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Syllabus
          </button>
        </div>
      </motion.div>
    </div>
  );
}
