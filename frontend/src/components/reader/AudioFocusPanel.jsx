import {
  Headphones, MessageSquare
} from 'lucide-react';
import { toggleFocusSynth } from '../../utils/audioSynth';
import AudioRevisionPlayer from '../AudioRevisionPlayer';

const AudioFocusPanel = ({ isFocusPlaying, setIsFocusPlaying, unit, handleExplainUnit }) => {
  return (
    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
        Audio &amp; Focus
      </span>
      <div className="space-y-1.5">
        <button
          onClick={() => {
            const active = toggleFocusSynth();
            setIsFocusPlaying(active);
          }}
          className={`w-full p-2 rounded-xl border text-xs font-bold transition flex items-center justify-between ${
            isFocusPlaying
              ? 'bg-emerald-600 text-white border-emerald-600 animate-pulse'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Headphones className="w-3.5 h-3.5" />
            <span>40Hz Binaural Gamma Focus Synth</span>
          </span>
          <span className="text-[10px] font-mono opacity-80">{isFocusPlaying ? 'ON' : 'OFF'}</span>
        </button>

        {unit && (
          <div className="p-1 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <AudioRevisionPlayer
              title={unit.title}
              textToRead={unit.notes_markdown}
            />
          </div>
        )}

        <button
          onClick={handleExplainUnit}
          className="w-full p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-brand-600 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
          <span>Explain in Roman Urdu (AI Tutor)</span>
        </button>
      </div>
    </div>
  );
};

export default AudioFocusPanel;
