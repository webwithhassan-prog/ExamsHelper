import React, { useState, useEffect } from 'react';
import { 
  Trophy, Flame, Award, Building2, Users, ArrowUpRight, 
  Check, X, Sparkles, ChevronRight, ShieldCheck, Landmark, Zap
} from 'lucide-react';
import { gamificationAPI } from '../api/client';
import { soundSynth } from '../utils/audioSynth';

const CAMPUSES = [
  "Punjab University (PU CIT / Hailey)",
  "UHS Lahore (Allied Health & Nursing)",
  "FAST-NUCES (Lahore / ISB / KHI)",
  "NUST (SEECS / AMC)",
  "Dow University (DUHS Karachi)",
  "Khyber Medical University (KMU)"
];

export default function UniversityWarsModal({ isOpen, onClose, onProfileUpdated }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [selectedCampus, setSelectedCampus] = useState('');
  const [isUpdatingCampus, setIsUpdatingCampus] = useState(false);
  const [activeTab, setActiveTab] = useState('wars'); // 'wars' | 'individual'

  useEffect(() => {
    if (!isOpen) return;
    fetchLeaderboard();
  }, [isOpen]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const [lbRes, profRes] = await Promise.all([
        gamificationAPI.getLeaderboard(),
        gamificationAPI.getProfile()
      ]);
      setData(lbRes.data);
      setProfile(profRes.data);
      setSelectedCampus(profRes.data.university_name);
    } catch (err) {
      console.error("Failed to load leaderboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCampus = async (campus) => {
    setIsUpdatingCampus(true);
    try {
      await gamificationAPI.updateUniversity(campus);
      setSelectedCampus(campus);
      soundSynth.playSuccess();
      await fetchLeaderboard();
      if (onProfileUpdated) onProfileUpdated();
    } catch (err) {
      console.error("Failed to update campus:", err);
    } finally {
      setIsUpdatingCampus(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header with Trophy Banner */}
        <div className="relative p-6 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 text-white overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-15">
            <Trophy className="w-48 h-48" />
          </div>

          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-900 shadow-sm">
                  Season 2 Live
                </span>
                <span className="text-xs text-indigo-100 font-medium">Inter-University Exam Cup</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <Landmark className="w-5 h-5 shrink-0" />
                <span>University Wars Leaderboard</span>
              </h2>
              <p className="text-xs text-indigo-100 mt-1 max-w-md">
                Every chapter read, past paper solved, and 60-second Blitz won earns XP for your campus!
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Student's Current Standings Strip */}
          {profile && (
            <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 font-bold text-amber-300">
                  <Flame className="w-4 h-4 fill-amber-300 text-amber-300 animate-pulse" />
                  {profile.streak_days} Day Streak
                </span>
                <span className="bg-white/20 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>{profile.xp_points} Total XP</span>
                </span>
                <span className="bg-white/20 px-2 py-0.5 rounded-md font-semibold text-emerald-200 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>{profile.rank_title}</span>
                </span>
              </div>
              <div className="text-indigo-200 font-medium">
                Campus: <strong className="text-white">{profile.university_name}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-6 pt-2">
          <button
            onClick={() => setActiveTab('wars')}
            className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'wars'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Building2 className="w-4 h-4" />
            University Wars (Campus Aggregate)
          </button>
          <button
            onClick={() => setActiveTab('individual')}
            className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'individual'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Award className="w-4 h-4" />
            Top Individual Scorers
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-mono text-slate-500">Calculating Campus XP & Ranks...</span>
            </div>
          ) : activeTab === 'wars' ? (
            <>
              {/* Campus Standings List */}
              <div className="space-y-3">
                {data?.university_wars?.map((uni, idx) => {
                  const isTop = idx === 0;
                  const isMyCampus =
                    profile &&
                    (profile.university_name.toLowerCase().includes(uni.university_name.toLowerCase()) ||
                     uni.university_name.toLowerCase().includes(profile.university_name.toLowerCase()));

                  return (
                    <div
                      key={uni.rank}
                      className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                        isMyCampus
                          ? 'border-brand-500/80 bg-brand-50/50 dark:bg-brand-950/30 shadow-md ring-1 ring-brand-500/40'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                            idx === 0
                              ? 'bg-amber-400 text-slate-900 shadow-sm'
                              : idx === 1
                              ? 'bg-slate-300 text-slate-900'
                              : idx === 2
                              ? 'bg-amber-700 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          #{uni.rank}
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                              {uni.university_name}
                            </span>
                            {isMyCampus && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-brand-500 text-white shrink-0">
                                My Campus
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {uni.student_count} Students
                            </span>
                            <span>•</span>
                            <span className="text-amber-600 dark:text-amber-400 font-medium">
                              Top: {uni.top_contributor}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm sm:text-base font-black text-brand-600 dark:text-brand-400 font-mono">
                          {uni.total_xp.toLocaleString()} XP
                        </span>
                        <div className="text-[10px] text-slate-400 font-semibold uppercase">
                          {uni.badge}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Campus Selector Switcher */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Representing Another Campus? Switch Your University:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CAMPUSES.map((c) => (
                    <button
                      key={c}
                      onClick={() => handleUpdateCampus(c)}
                      disabled={isUpdatingCampus || selectedCampus === c}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold text-left border flex items-center justify-between transition-all ${
                        selectedCampus === c
                          ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300'
                          : 'border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="truncate">{c}</span>
                      {selectedCampus === c && <Check className="w-3.5 h-3.5 text-brand-500 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Individual Top Scorers */
            <div className="space-y-2.5">
              {data?.individual_leaderboard?.map((student, idx) => (
                <div
                  key={student.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                    student.is_current_user
                      ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 font-bold ring-1 ring-brand-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-center font-bold text-slate-400">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {student.full_name}
                        </span>
                        {student.is_current_user && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-brand-500 text-white">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {student.university_name} • {student.rank_title}
                      </span>
                    </div>
                  </div>

                  <div className="text-right font-mono font-bold text-brand-600 dark:text-brand-400">
                    {student.xp_points} XP
                    {student.blitz_high_score > 0 && (
                      <div className="text-[9px] text-amber-500 font-sans">
                        Blitz: {student.blitz_high_score} pts
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-500">
            Tip: Complete a 60-Second Blitz to boost your campus by up to <strong>+120 XP</strong>!
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

