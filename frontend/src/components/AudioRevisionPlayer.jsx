import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Headphones } from 'lucide-react';

export default function AudioRevisionPlayer({ title, textToRead }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1.0);
  const synthRef = useRef(window.speechSynthesis || null);
  const utteranceRef = useRef(null);

  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const cleanText = (raw) => {
    if (!raw) return '';
    return raw
      .replace(/#+ /g, '')
      .replace(/\*\*|__/g, '')
      .replace(/\[.*?\]\(.*?\)/g, '')
      .replace(/\|.*?\|/g, '')
      .replace(/`{1,3}.*?`{1,3}/gs, '')
      .replace(/>/g, '')
      .slice(0, 3000);
  };

  const handlePlay = () => {
    if (!synthRef.current) return;

    if (isPaused) {
      synthRef.current.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    synthRef.current.cancel();

    const preparedText = `${title}. ${cleanText(textToRead)}`;
    const utterance = new SpeechSynthesisUtterance(preparedText);
    utterance.rate = rate;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    synthRef.current.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (synthRef.current && isPlaying) {
      synthRef.current.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsPlaying(false);
      setIsPaused(false);
    }
  };

  const changeRate = (newRate) => {
    setRate(newRate);
    if (isPlaying) {
      handleStop();
      setTimeout(() => {
        handlePlay();
      }, 50);
    }
  };

  if (!synthRef.current) return null;

  return (
    <div className="flex items-center gap-2 p-1.5 sm:p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
      <div className="flex items-center gap-1.5 pl-2 pr-1">
        <Headphones className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 hidden md:inline">
          Hands-Free Audio Viva
        </span>
      </div>

      {/* Play/Pause Button */}
      {!isPlaying ? (
        <button
          onClick={handlePlay}
          className="px-2.5 py-1 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-xs"
          title="Listen to Audio Viva"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>{isPaused ? 'Resume' : 'Listen'}</span>
        </button>
      ) : (
        <button
          onClick={handlePause}
          className="px-2.5 py-1 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-xs"
          title="Pause Audio"
        >
          <Pause className="w-3 h-3 fill-current" />
          <span>Pause</span>
        </button>
      )}

      {/* Stop Button */}
      {(isPlaying || isPaused) && (
        <button
          onClick={handleStop}
          className="p-1 rounded-lg text-slate-400 hover:text-rose-500 transition"
          title="Stop Audio"
        >
          <Square className="w-3 h-3 fill-current" />
        </button>
      )}

      {/* Speed Selector */}
      <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-[10px] font-bold">
        {[1.0, 1.25, 1.5].map((spd) => (
          <button
            key={spd}
            onClick={() => changeRate(spd)}
            className={`px-1.5 py-0.5 rounded-md transition ${
              rate === spd
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {spd}x
          </button>
        ))}
      </div>
    </div>
  );
}

