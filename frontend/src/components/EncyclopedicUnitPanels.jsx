import React, { useState } from 'react';
import {
  BookOpen,
  Calculator,
  Scale,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Library,
  Copy,
  Check,
  CheckCircle2,
  Tag,
  AlertTriangle,
  Award,
  Layers,
  FileText,
  MessageSquare,
  Film,
  Network,
  Activity,
  Zap,
  TrendingUp,
  Eye,
  BarChart3
} from 'lucide-react';
import VisualConceptGraphs from './VisualConceptGraphs';

export default function EncyclopedicUnitPanels({
  workedNumericals = [],
  subtopics = [],
  differentialMatrices = [],
  visualMentalModels = null,
  unitNumber = 1,
  unitTitle = '',
  subjectCode = 'ANAT-101',
  isVisualMode = false,
}) {
  const [expandedSubtopics, setExpandedSubtopics] = useState({ 0: true });
  const [expandedNumericals, setExpandedNumericals] = useState({ 0: true });
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [selectedBranchIdx, setSelectedBranchIdx] = useState(0);

  const toggleSubtopic = (idx) => {
    setExpandedSubtopics((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const toggleNumerical = (idx) => {
    setExpandedNumericals((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleCopy = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const mindMap = visualMentalModels?.mind_map;
  const storyboard = visualMentalModels?.mental_movie_storyboard || [];
  const proportionBars = visualMentalModels?.visual_proportion_bars || [];
  const isMed = subjectCode?.startsWith('ANAT') || subjectCode?.startsWith('FON') || subjectCode?.startsWith('MICR') || subjectCode?.startsWith('PHARM') || subjectCode?.startsWith('NURS');

  // Branch theme styling helper
  const getBranchBadgeClass = (theme) => {
    switch (theme) {
      case 'blue':
        return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'emerald':
        return 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'amber':
        return 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'purple':
        return 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'rose':
        return 'bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="space-y-12 my-10 border-t border-slate-200 dark:border-slate-800 pt-8">
      {/* ------------------------------------------------------------- */}
      {/* PHASE 42: VISUAL MENTAL MODELS SUITE                          */}
      {/* ------------------------------------------------------------- */}

      {/* 1. PHOTOGRAPHIC CHAPTER MIND-MAP (5 Colored Branches) */}
      {mindMap && mindMap.branches && mindMap.branches.length > 0 && (
        <section className="space-y-4" aria-labelledby="mindmap-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                <Network className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="mindmap-heading"
                  className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
                >
                  <span>Photographic Chapter Mind-Map</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-mono font-bold">
                    5 Color-Coded Branches
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Instant visual architecture mapping the core concept to clinical/system practice
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900/80 p-5 sm:p-6 shadow-xs space-y-6">
            {/* Central Node Badge */}
            <div className="flex items-center justify-center">
              <div className="px-5 py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md font-extrabold text-sm sm:text-base text-center max-w-lg border border-slate-700 dark:border-slate-200">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Central Topic Hub
                </div>
                <span>{mindMap.central_node || unitTitle}</span>
              </div>
            </div>

            {/* 5 Connected Branch Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
              {mindMap.branches.map((b, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedBranchIdx(idx)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-2.5 bg-white dark:bg-slate-800/80 hover:shadow-md ${
                    selectedBranchIdx === idx
                      ? 'ring-2 ring-purple-500/50 border-purple-400 dark:border-purple-600'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getBranchBadgeClass(
                        b.color_theme
                      )}`}
                    >
                      {b.badge || `Branch ${idx + 1}`}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">#{idx + 1}</span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {b.branch_name}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                    {b.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. 4-FRAME "MENTAL MOVIE" STORYBOARD */}
      {storyboard.length > 0 && (
        <section className="space-y-4" aria-labelledby="storyboard-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                <Film className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="storyboard-heading"
                  className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
                >
                  <span>4-Frame "Mental Movie" Storyboard</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-mono font-bold">
                    Visual Recall
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  A vivid 4-scene narrative to engrave the physiological/system mechanism in photographic memory
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {storyboard.map((frame, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between space-y-3 hover:border-amber-300 dark:hover:border-amber-600/50 transition-all group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      Scene {frame.frame_number}
                    </span>
                    <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      {frame.frame_number === 1 ? (
                        <Zap className="w-4 h-4" />
                      ) : frame.frame_number === 2 ? (
                        <Activity className="w-4 h-4" />
                      ) : frame.frame_number === 3 ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Award className="w-4 h-4" />
                      )}
                    </div>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {frame.title}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                    {frame.visual_scene_description}
                  </p>
                </div>

                {frame.roman_urdu_caption && (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-[11px] text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>{frame.roman_urdu_caption}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. VISUAL PROPORTION COMPARISON BARS */}
      {proportionBars.length > 0 && (
        <section className="space-y-4" aria-labelledby="proportions-heading">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="proportions-heading"
                className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
              >
                <span>Visual Quantitative Proportion Meters</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                  Relative Scale
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Precise two-tone split bars depicting quantitative physiological balances and hardware trade-offs
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {proportionBars.map((bar, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3"
              >
                <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                  {bar.label}
                </span>

                {/* Two-Tone Split Bar */}
                <div className="space-y-1">
                  <div className="h-4 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                    <div
                      className="bg-emerald-500 transition-all duration-500 flex items-center justify-center text-[9px] font-bold text-white font-mono"
                      style={{ width: `${bar.left_pct}%` }}
                    >
                      {bar.left_pct}%
                    </div>
                    <div
                      className="bg-indigo-500 transition-all duration-500 flex items-center justify-center text-[9px] font-bold text-white font-mono"
                      style={{ width: `${bar.right_pct}%` }}
                    >
                      {bar.right_pct}%
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-0.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold truncate max-w-[50%]">
                      {bar.left_item}
                    </span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold truncate max-w-[50%] text-right">
                      {bar.right_item}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans pt-1">
                  {bar.visual_takeaway}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. INTERACTIVE CAUSE-AND-EFFECT CONCEPT GRAPHS */}
      <section className="space-y-4" aria-labelledby="concept-graphs-heading">
        <VisualConceptGraphs
          isMedical={isMed}
          subjectCode={subjectCode}
          unitTitle={unitTitle}
        />
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 5. 6-PART SUB-TOPIC MICRO-ENCYCLOPEDIA                        */}
      {/* ------------------------------------------------------------- */}
      {subtopics && subtopics.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800" aria-labelledby="subtopics-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="subtopics-heading"
                  className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
                >
                  <span>Sub-Topic Micro-Encyclopedia</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-mono font-bold">
                    {subtopics.length} Sub-Topics
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Comprehensive curricular breakdown keyed to prescribed standard textbooks
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                const allExpanded = Object.keys(expandedSubtopics).length === subtopics.length;
                if (allExpanded) {
                  setExpandedSubtopics({});
                } else {
                  const all = {};
                  subtopics.forEach((_, idx) => {
                    all[idx] = true;
                  });
                  setExpandedSubtopics(all);
                }
              }}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {Object.keys(expandedSubtopics).length === subtopics.length
                ? 'Collapse All'
                : 'Expand All'}
            </button>
          </div>

          <div className="space-y-3">
            {subtopics.map((item, idx) => {
              const isExpanded = !!expandedSubtopics[idx];
              const subCode = item.code || item.subtopic_code || `${unitNumber}.${idx + 1}`;
              const deepText = item.deep_explanation || item.detailed_explanation || '';
              const pearl = item.key_pearl || item.high_yield_clinical_pearl || '';
              const romanUrdu = item.roman_urdu_digest || '';

              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700"
                >
                  <button
                    onClick={() => toggleSubtopic(idx)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/80 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 shrink-0">
                        {subCode}
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {item.title}
                      </span>
                      {item.textbook_citation && (
                        <span className="hidden md:inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                          <Library className="w-3 h-3 text-slate-400" />
                          <span>{item.textbook_citation}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/60">
                      {item.textbook_citation && (
                        <div className="md:hidden flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                          <Library className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.textbook_citation}</span>
                        </div>
                      )}

                      <p className="leading-relaxed text-slate-800 dark:text-slate-200">
                        {deepText}
                      </p>

                      {pearl && (
                        <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-400">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span>High-Yield Clinical & Exam Pearl</span>
                          </div>
                          <p className="text-xs leading-relaxed">
                            {pearl}
                          </p>
                        </div>
                      )}

                      {romanUrdu && (
                        <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-950 dark:text-emerald-200 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-400">
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Roman Urdu Concept Digest</span>
                          </div>
                          <p className="text-xs leading-relaxed font-sans">
                            {romanUrdu}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. STEP-BY-STEP WORKED NUMERICALS & CLINICAL CALCULATIONS     */}
      {/* ------------------------------------------------------------- */}
      {workedNumericals && workedNumericals.length > 0 && (
        <section className="space-y-4" aria-labelledby="numericals-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="numericals-heading"
                  className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
                >
                  <span>Step-by-Step Worked Numericals & Calculations</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-mono font-bold">
                    {workedNumericals.length} Solved
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Full mathematical derivations, clinical dosage solutions, and marking schemes
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                const allExpanded =
                  Object.keys(expandedNumericals).length === workedNumericals.length;
                if (allExpanded) {
                  setExpandedNumericals({});
                } else {
                  const all = {};
                  workedNumericals.forEach((_, idx) => {
                    all[idx] = true;
                  });
                  setExpandedNumericals(all);
                }
              }}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {Object.keys(expandedNumericals).length === workedNumericals.length
                ? 'Collapse All'
                : 'Expand All'}
            </button>
          </div>

          <div className="space-y-4">
            {workedNumericals.map((item, idx) => {
              const isExpanded = !!expandedNumericals[idx];
              const rubrics = Array.isArray(item.marking_rubric)
                ? item.marking_rubric
                : item.marking_rubric
                ? [item.marking_rubric]
                : [];

              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs transition"
                >
                  {/* Card Header */}
                  <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          {item.exam_tag || 'Pakistani University Exam'}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleCopy(
                            `${item.title}\nProblem: ${item.problem_statement}\nFormula: ${item.formula_or_rule}\nAnswer: ${item.final_answer_boxed}`,
                            `num-${idx}`
                          )
                        }
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Copy problem and solution"
                      >
                        {copiedIndex === `num-${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => toggleNumerical(idx)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <span>{isExpanded ? 'Hide Steps' : 'Show Full Working'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Problem Statement & Given Data */}
                  <div className="p-4 sm:p-5 space-y-3.5 text-xs sm:text-sm">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1">
                        Problem Statement:
                      </span>
                      <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                        {item.problem_statement}
                      </p>
                    </div>

                    {item.given_data && item.given_data.length > 0 && (
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1.5">
                          Given Data Parameters:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {item.given_data.map((g, gIdx) => (
                            <span
                              key={gIdx}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs border border-slate-200 dark:border-slate-700/60 flex items-center gap-1.5"
                            >
                              <Tag className="w-3 h-3 text-indigo-500" />
                              <span>{g}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1">
                        Applied Formula / Theorem:
                      </span>
                      <div className="p-2.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto select-all">
                        {item.formula_or_rule}
                      </div>
                    </div>

                    {/* Step-by-Step Working Accordion */}
                    {isExpanded && item.step_by_step_working && (
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-mono block">
                          Step-by-Step Mathematical & Clinical Reasoning:
                        </span>
                        <div className="space-y-2">
                          {item.step_by_step_working.map((step, sIdx) => (
                            <div
                              key={sIdx}
                              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs leading-relaxed flex items-start gap-2.5"
                            >
                              <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                                {sIdx + 1}
                              </span>
                              <div className="text-slate-800 dark:text-slate-200 font-medium">
                                {step}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Final Boxed Answer */}
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block font-mono">
                          Final Answer (Boxed for Full Credit):
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-emerald-900 dark:text-emerald-200 font-mono">
                          {item.final_answer_boxed}
                        </span>
                      </div>
                    </div>

                    {/* Pakistani Exam Marking Rubric */}
                    {rubrics.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                          <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span>Official Marking Scheme:</span>
                        </div>
                        <ul className="space-y-1 pl-4 list-disc text-xs text-slate-600 dark:text-slate-400">
                          {rubrics.map((r, rIdx) => (
                            <li key={rIdx}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Roman Urdu Calculation Tip */}
                    {item.roman_urdu_tip && (
                      <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/30 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <strong>Urdu Exam Tip: </strong>
                          <span>{item.roman_urdu_tip}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 7. 5-MARK "DIFFERENTIATE BETWEEN X VS Y" MATRICES            */}
      {/* ------------------------------------------------------------- */}
      {differentialMatrices && differentialMatrices.length > 0 && (
        <section className="space-y-4" aria-labelledby="matrices-heading">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="matrices-heading"
                className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
              >
                <span>5-Mark "Differentiate Between X vs Y" Differential Matrices</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-mono font-bold">
                  {differentialMatrices.length} Tables
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rigorous comparative matrices for university SEQs
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {differentialMatrices.map((mat, idx) => {
              const params = mat.parameters || [];
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
                >
                  <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                        5-Mark University SEQ Table #{idx + 1}
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {mat.title}
                      </h4>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="p-3 sm:p-3.5 w-1/4">Parameter / Feature</th>
                          <th className="p-3 sm:p-3.5 w-[37.5%] text-indigo-700 dark:text-indigo-400">
                            {mat.entity_a}
                          </th>
                          <th className="p-3 sm:p-3.5 w-[37.5%] text-purple-700 dark:text-purple-400">
                            {mat.entity_b}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {params.map((p, pIdx) => {
                          const paramName = p.parameter || p.parameter_name || '';
                          const entityAVal = p.entity_a || p.entity_a_val || '';
                          const entityBVal = p.entity_b || p.entity_b_val || '';

                          return (
                            <tr
                              key={pIdx}
                              className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                            >
                              <td className="p-3 sm:p-3.5 font-semibold text-slate-900 dark:text-white bg-slate-50/40 dark:bg-slate-800/20">
                                {paramName}
                              </td>
                              <td className="p-3 sm:p-3.5 text-slate-700 dark:text-slate-300">
                                {entityAVal}
                              </td>
                              <td className="p-3 sm:p-3.5 text-slate-700 dark:text-slate-300">
                                {entityBVal}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {mat.examiner_trap_warning && (
                    <div className="p-3.5 bg-rose-50/70 dark:bg-rose-950/20 border-t border-rose-200 dark:border-rose-900/40 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>Examiner Trap Alert: </strong>
                        <span>{mat.examiner_trap_warning}</span>
                      </div>
                    </div>
                  )}

                  {mat.roman_urdu_memory_tip && (
                    <div className="p-3.5 bg-purple-50/70 dark:bg-purple-950/20 border-t border-purple-200 dark:border-purple-900/40 text-xs text-purple-900 dark:text-purple-200 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>Urdu Memory Tip: </strong>
                        <span>{mat.roman_urdu_memory_tip}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
