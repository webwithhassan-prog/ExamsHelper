import { Link } from 'react-router-dom';
import {
  BookOpen, Sparkles, CheckSquare, Table, Award, PenTool, LineChart, Brain
} from 'lucide-react';
import MarkdownViewer from '../StudyMarkdown';
import MechanismStepper from '../MechanismStepper';
import InlineCheckpoint from '../InlineCheckpoint';
import EncyclopedicUnitPanels from '../EncyclopedicUnitPanels';
import CognitiveStudyTools from '../CognitiveStudyTools';
import BlankStudyNotebook from '../BlankStudyNotebook';
import UnitExecutiveSummaryCard from './UnitExecutiveSummaryCard';

const NotesTab = ({ unit, splitMode, radarMode, recallBlur, isVisualMode, fontSizeClass }) => {
  return (
    <div className={splitMode ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 items-start' : 'space-y-8'}>
      <div className="space-y-8 min-w-0">
        {/* Top Quick-Jump Navigation Pills for Notes */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] shrink-0 font-mono">Quick Jump:</span>
          <button
            onClick={() => window.scrollTo({ top: 350, behavior: 'smooth' })}
            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
          >
            Master Notes
          </button>
          <button
            onClick={() => {
              const el = document.querySelector('table');
              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0"
          >
            Comparison Tables
          </button>
          <button
            onClick={() => {
              const el = document.querySelector('.border-emerald-500');
              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold transition shrink-0 flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>Roman Urdu Summary</span>
          </button>
          <button
            onClick={() => {
              const el = document.getElementById('unit-cheat-sheet');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold transition shrink-0 flex items-center gap-1"
          >
            <Table className="w-3 h-3 text-indigo-500" />
            <span>1-Page Cheat Sheet</span>
          </button>
          <button
            onClick={() => {
              const el = document.getElementById('encyclopedic-section');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 font-bold transition shrink-0 flex items-center gap-1"
          >
            <LineChart className="w-3 h-3 text-purple-500" />
            <span>Visual Mind-Map &amp; Graphs</span>
          </button>
          <button
            onClick={() => {
              const el = document.getElementById('encyclopedic-section');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold transition shrink-0 flex items-center gap-1"
          >
            <BookOpen className="w-3 h-3 text-blue-500" />
            <span>Worked Problems &amp; Sub-Topics</span>
          </button>
          <button
            onClick={() => {
              const el = document.getElementById('cognitive-study-pack-section');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-bold transition shrink-0 flex items-center gap-1"
          >
            <Brain className="w-3 h-3 text-amber-500" />
            <span>Cognitive 5-Whys &amp; Memory Palace</span>
          </button>
        </div>

        {/* Executive Summary Card (5 Must-Know Points, Mnemonic, Core Rule, Pathway) */}
        <UnitExecutiveSummaryCard summary={unit.executive_summary} />

        {/* Interactive 5-Step Mechanism Stepper */}
        {unit.mechanism_steps && unit.mechanism_steps.length > 0 && (
          <MechanismStepper steps={unit.mechanism_steps} />
        )}

        <div id="notes-content-area">
          <MarkdownViewer
            content={unit.notes_markdown}
            fontSizeClass={fontSizeClass}
            radarMode={radarMode}
            recallBlur={recallBlur}
          />
        </div>

        {/* Inline Micro-Checkpoints (+15 XP) */}
        {unit.inline_checks && unit.inline_checks.length > 0 && (
          <div className="my-8 space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-mono">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Inline Brain Checkpoints (+15 XP per Checkpoint)</span>
            </div>
            {unit.inline_checks.map((chk) => (
              <InlineCheckpoint
                key={chk.checkpoint_id}
                checkpoint={chk}
              />
            ))}
          </div>
        )}

        {unit.cheat_sheet_markdown && (
          <div id="unit-cheat-sheet" className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
            <div className="mb-4 flex items-center gap-2">
              <Table className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">High-Yield Cheat Sheet &amp; Formulas</h3>
            </div>
            <MarkdownViewer
              content={unit.cheat_sheet_markdown}
              fontSizeClass={fontSizeClass}
              radarMode={radarMode}
              recallBlur={recallBlur}
            />
          </div>
        )}

        {/* Encyclopedic Deep-Content Expansion (Worked Numericals, Sub-Topics 1.1-1.6, 5-Mark Matrices, Visual Mental Models) */}
        <div id="encyclopedic-section" className="scroll-mt-36">
          <EncyclopedicUnitPanels
            workedNumericals={unit.worked_numericals_and_cases}
            subtopics={unit.subtopics_encyclopedia}
            differentialMatrices={unit.differential_matrices}
            visualMentalModels={unit.visual_mental_models}
            unitNumber={unit.unit_number}
            unitTitle={unit.title}
            subjectCode={unit.subject_code}
            isVisualMode={isVisualMode}
          />
        </div>

        {/* Cognitive Learning Science Upgrade (Phase 42 & 43: 5-Whys Ladder, Memory Palace, Confusable Twins, Pre-Test Primer, Red-Pen Hunt) */}
        {(unit.cognitive_study_pack || unit.visual_and_cognitive_suite) && (
          <div id="cognitive-study-pack-section" className="scroll-mt-36">
            <CognitiveStudyTools
              cognitivePack={unit.cognitive_study_pack}
              visualAndCognitiveSuite={unit.visual_and_cognitive_suite}
              unitTitle={unit.title}
            />
          </div>
        )}

        {/* Bottom Practice MCQs Button */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <Link
            to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl shadow-xs transition flex items-center gap-2 text-xs active:scale-95"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Practice Unit MCQs →</span>
          </Link>
        </div>
      </div>

      {/* Blank Study Notebook (Split Screen Mode right column) */}
      {splitMode && (
        <div className="sticky top-28 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <PenTool className="w-3.5 h-3.5 text-brand-500" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Study Scratchpad &amp; Blank Page</span>
          </div>
          <BlankStudyNotebook unitId={unit.id} mode="panel" />
        </div>
      )}
    </div>
  );
};

export default NotesTab;
