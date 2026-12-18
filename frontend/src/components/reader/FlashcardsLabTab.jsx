import { Link } from 'react-router-dom';
import {
  Sparkles, Activity, CheckSquare, FlaskConical, LineChart
} from 'lucide-react';
import InteractiveDomainSim from '../InteractiveDomainSim';
import VisualDiagramQuiz from '../VisualDiagramQuiz';
import ClinicalCodeVisualizer from '../ClinicalCodeVisualizer';
import VisualConceptGraphs from '../VisualConceptGraphs';
import InteractiveFlashcardDeck from './InteractiveFlashcardDeck';

const FlashcardsLabTab = ({ unit, effectiveId }) => {
  return (
    <div className="space-y-12">
      {/* Top Quick-Jump Navigation Pills for Flashcards & Lab */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
        <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] shrink-0 font-mono">Quick Jump:</span>
        <button
          onClick={() => {
            const el = document.getElementById('viva-deck-section');
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition shrink-0 flex items-center gap-1"
        >
          <Sparkles className="w-3 h-3 text-brand-500" />
          <span>3D Viva Deck</span>
        </button>
        <button
          onClick={() => {
            const el = document.getElementById('interactive-lab-section');
            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold transition shrink-0 flex items-center gap-1"
        >
          <FlaskConical className="w-3 h-3 text-indigo-500" />
          <span>Interactive Clinical / CS Workbench</span>
        </button>
        <button
          onClick={() => {
            const el = document.getElementById('interactive-concept-graphs-section');
            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="px-3 py-1 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300 font-bold transition shrink-0 flex items-center gap-1"
        >
          <LineChart className="w-3 h-3 text-cyan-500" />
          <span>Interactive Concept Graphs</span>
        </button>
      </div>

      <div id="viva-deck-section" className="scroll-mt-36">
        <div className="mb-6 flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Interactive Viva Flashcards
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {unit.flashcards?.length || 0} Cards Available
          </span>
        </div>
        <InteractiveFlashcardDeck flashcards={unit.flashcards} unitId={effectiveId} />
      </div>

      <div id="interactive-lab-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
        <div className="mb-6 flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Live ICU Monitor &amp; Digital Logic Workbench
          </h3>
        </div>
        <InteractiveDomainSim
          isMedical={unit.subject_code?.startsWith('ANAT') || unit.subject_code?.startsWith('FON') || unit.subject_code?.startsWith('MICR') || unit.subject_code?.startsWith('PHARM')}
          subjectCode={unit.subject_code || 'ANAT-101'}
        />
      </div>

      {/* Interactive SVG Image-Occlusion / Pin-Drop Diagram Lab */}
      <div id="diagram-quiz-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
        <div className="mb-6 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Interactive Visual Diagram &amp; Image-Occlusion Lab
          </h3>
        </div>
        <VisualDiagramQuiz
          defaultTrack={unit.subject_code?.startsWith('CS') || unit.subject_code?.startsWith('EE') ? 'BS CS' : 'BSN'}
        />
      </div>

      {/* Web-Audio ECG & Algorithm Memory Debugger */}
      <div id="clinical-code-visualizer-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
        <div className="mb-6 flex items-center gap-2">
          <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Web-Audio ECG/Auscultation &amp; Algorithm Memory Debugger
          </h3>
        </div>
        <ClinicalCodeVisualizer
          defaultDomain={unit.subject_code?.startsWith('CS') || unit.subject_code?.startsWith('EE') ? 'cs' : 'medical'}
        />
      </div>

      {/* Interactive Cause-and-Effect Concept Graphs (Phase 42) */}
      <div id="interactive-concept-graphs-section" className="pt-8 border-t border-slate-200 dark:border-slate-800 scroll-mt-36">
        <VisualConceptGraphs
          isMedical={unit.subject_code?.startsWith('ANAT') || unit.subject_code?.startsWith('FON') || unit.subject_code?.startsWith('MICR') || unit.subject_code?.startsWith('PHARM') || unit.subject_code?.startsWith('NURS')}
          subjectCode={unit.subject_code || 'ANAT-101'}
          unitTitle={unit.title}
        />
      </div>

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
  );
};

export default FlashcardsLabTab;
