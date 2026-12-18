import React, { useState, useEffect } from 'react';
import {
  PlayCircle, Play, ListVideo, ExternalLink, CheckCircle2,
  Clock, Sparkles, Award, AlertTriangle, Check, BookOpen,
  X, Columns, Layers, Flame, FileCheck, ArrowUpRight
} from 'lucide-react';
import { playSuccessChime, triggerConfettiBurst } from '../utils/audioSynth';
import { gamificationAPI } from '../api/client';

export const VideoStudyGuideView = ({ unit, onOpenNotebook }) => {
  const [activeVideoModal, setActiveVideoModal] = useState(null);
  const [checklist, setChecklist] = useState([false, false, false]);
  const [isClaimed, setIsClaimed] = useState(false);

  const guideData = unit?.video_and_study_guide;
  const videos = guideData?.curated_videos || [];
  const mastery = guideData?.subject_mastery_guide;

  // Restore workflow state from localStorage
  useEffect(() => {
    if (!unit?.id) return;
    try {
      const stored = localStorage.getItem(`prepvault_chapter_workflow_${unit.id}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        setChecklist(parsed.checklist || [false, false, false]);
        setIsClaimed(parsed.isClaimed || false);
      } else {
        setChecklist([false, false, false]);
        setIsClaimed(false);
      }
    } catch {
      setChecklist([false, false, false]);
      setIsClaimed(false);
    }
  }, [unit?.id]);

  const handleToggleCheck = async (index) => {
    const updated = [...checklist];
    updated[index] = !updated[index];
    setChecklist(updated);

    const allCompleted = updated.every(Boolean);
    let newlyClaimed = isClaimed;

    if (allCompleted && !isClaimed) {
      newlyClaimed = true;
      setIsClaimed(true);
      playSuccessChime();
      triggerConfettiBurst();

      try {
        await gamificationAPI.awardPoints({
          points: 25,
          reason: `Completed 45-Min Mastery Workflow for Unit ${unit?.unit_number}: ${unit?.title}`
        });
      } catch {
        // Points awarded locally
      }
    }

    try {
      localStorage.setItem(
        `prepvault_chapter_workflow_${unit?.id}`,
        JSON.stringify({ checklist: updated, isClaimed: newlyClaimed })
      );
    } catch {}
  };

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-linear-to-r from-rose-500/10 via-brand-500/10 to-indigo-500/10 border border-rose-200/60 dark:border-rose-900/40 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400">
              <PlayCircle className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Curated Video Vault &amp; A+ Mastery Guide
            </span>
          </div>

          {mastery?.unit_priority_tier && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60">
              {mastery.unit_priority_tier}
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-heading">
          Gold-Standard Video Lectures &amp; University Paper Presentation Guide
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          Watch top-ranked educators without YouTube recommendation distractions, then follow our verified 5/5 marks paper presentation rules for UHS, PU, and FAST university exams.
        </p>
      </div>

      {/* 2. Curated Video Cards (3 to 4 Videos / Playlists) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListVideo className="w-4 h-4 text-rose-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono">
              Curated Lectures &amp; Full Course Playlists
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {videos.length} Lectures Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.map((vid, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-surface-darkcard border border-slate-200/90 dark:border-surface-darkborder shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2">
                {/* Top Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-900/40">
                    {vid.channel}
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {vid.type}
                  </span>
                </div>

                {/* Video Title */}
                <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-snug group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  {vid.title}
                </h4>

                {/* Duration & Watch Tip */}
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{vid.duration}</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    Recommended: {vid.recommended_speed} Speed
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={() => setActiveVideoModal(vid)}
                  className="flex-1 py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Open Lecture</span>
                </button>

                <a
                  href={vid.playlist_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shrink-0"
                  title="Open Full Semester Course Playlist on YouTube"
                >
                  <ListVideo className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Full Playlist</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Subject Mastery Guide ("How to Score an A+ in This Subject") */}
      {mastery && (
        <div className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono">
              How to Score an A+ in This Subject (45-Minute Chapter Workflow)
            </h3>
          </div>

          {/* 3.1 The 45-Minute Chapter Workflow Checklist */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200/90 dark:border-surface-darkborder shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Daily Revision Protocol (+25 XP Reward)
                </span>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  The 45-Minute Chapter Mastery Checklist
                </h4>
              </div>

              {isClaimed && (
                <div className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-mono text-[11px] font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>+25 XP Claimed</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {(mastery.study_roadmap || []).map((step, sIdx) => {
                const checked = checklist[sIdx] || false;
                return (
                  <div
                    key={sIdx}
                    onClick={() => handleToggleCheck(sIdx)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer select-none flex items-start gap-3 ${
                      checked
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg border mt-0.5 shrink-0 flex items-center justify-center transition-all ${
                        checked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div className="space-y-0.5">
                      <p className={`text-xs sm:text-sm font-medium leading-relaxed ${checked ? 'line-through opacity-80' : ''}`}>
                        {step}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3.2 5/5 Marks Paper Presentation Rules */}
          {mastery.paper_presentation_rules && mastery.paper_presentation_rules.length > 0 && (
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200/90 dark:border-surface-darkborder shadow-xs space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <FileCheck className="w-4 h-4 text-brand-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono">
                  5/5 Marks University Paper Presentation Rules
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {mastery.paper_presentation_rules.map((rule, rIdx) => (
                  <div
                    key={rIdx}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800/70 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed space-y-1"
                  >
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 font-mono text-[11px] text-brand-600 dark:text-brand-400">
                      <span>Presentation Rule #{rIdx + 1}</span>
                    </div>
                    <p>{rule}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3.3 Common Study Mistakes to Avoid */}
          {mastery.common_study_mistakes && mastery.common_study_mistakes.length > 0 && (
            <div className="p-5 sm:p-6 rounded-3xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-amber-200/50 dark:border-amber-900/40">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-950 dark:text-amber-200 font-mono">
                  3 Time-Wasting Habits to Avoid in This Subject
                </h4>
              </div>

              <div className="space-y-2">
                {mastery.common_study_mistakes.map((mistake, mIdx) => (
                  <div key={mIdx} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-amber-900 dark:text-amber-300 leading-relaxed">
                    <span className="shrink-0 w-5 h-5 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-200 text-[10px] font-black flex items-center justify-center mt-0.5 font-mono">
                      {mIdx + 1}
                    </span>
                    <span>{mistake}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Distraction-Free In-App Video Modal */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-4 px-5 bg-slate-850 border-b border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-md">
                  {activeVideoModal.channel} • Distraction-Free Player
                </span>
                <h3 className="text-sm font-bold text-white truncate mt-1">
                  {activeVideoModal.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onOpenNotebook && (
                  <button
                    onClick={() => {
                      onOpenNotebook();
                      setActiveVideoModal(null);
                    }}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                    title="Open Notes alongside Video"
                  >
                    <Columns className="w-4 h-4" />
                  </button>
                )}

                <a
                  href={activeVideoModal.youtube_search_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                  title="Open in YouTube"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  onClick={() => setActiveVideoModal(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-white transition"
                  title="Close Player"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Video Player Frame */}
            <div className="aspect-video w-full bg-black relative flex items-center justify-center">
              <iframe
                title={activeVideoModal.title}
                src={`https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(activeVideoModal.embed_query)}&autoplay=1`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Modal Footer */}
            <div className="p-3.5 px-5 bg-slate-850 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-rose-400" />
                <span>
                  Study Tip: Recommended watching at <strong>{activeVideoModal.recommended_speed}</strong> speed. Tick off Step 1 once finished.
                </span>
              </div>

              <a
                href={activeVideoModal.youtube_search_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
              >
                <span>External YouTube Backup</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoStudyGuideView;
