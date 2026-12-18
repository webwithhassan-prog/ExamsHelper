import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Shield, BookOpen, CheckSquare, Sparkles, Award, ArrowRight,
  HeartPulse, Cpu, CheckCircle2, Lock, Zap, Clock, Users,
  Smartphone, Building2, Flame
} from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';

export const LandingPage = () => {
  const { user, activeTrack, switchTrack } = useAuth();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
            {/* High-Yield Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold tracking-wide">
              <Flame className="w-3.5 h-3.5 animate-pulse text-amber-500" />
              <span>Engineered for UHS, Dow, KMU, FAST, NUST & PU Semester Exams</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Master Your Semester with{' '}
              <span className="bg-gradient-to-r from-brand-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
                PrepVault PK
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              The piracy-protected, high-yield academic platform tailored exclusively for <strong>BS Nursing (BSN)</strong> and <strong>BS Computer Science (BS CS)</strong> students in Pakistan. 3-Tab Study Reader, Original worked practice, and Timed MCQ Simulators.
            </p>

            {/* Track Switcher Hero Pills */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => switchTrack('BSN')}
                className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold border transition-all flex items-center gap-2.5 ${
                  activeTrack === 'BSN'
                    ? 'bg-bsn text-white border-bsn shadow-lg shadow-bsn/25 ring-2 ring-bsn/30'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-bsn/50'
                }`}
              >
                <HeartPulse className="w-4 h-4" />
                <span>BS Nursing (BSN) Curriculum</span>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px]">UHS • PNC</span>
              </button>

              <button
                onClick={() => switchTrack('BSCS')}
                className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold border transition-all flex items-center gap-2.5 ${
                  activeTrack === 'BSCS'
                    ? 'bg-bscs text-white border-bscs shadow-lg shadow-bscs/25 ring-2 ring-bscs/30'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-bscs/50'
                }`}
              >
                <Cpu className="w-4 h-4" />
                <span>BS Computer Science (BS CS)</span>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px]">PU • FAST • NUST</span>
              </button>
            </div>

            <p className="p-3 rounded-xl bg-amber-50 text-amber-900 text-sm max-w-2xl">
              Curriculum and content review is in progress. Some courses have revision lessons; others currently have only an official syllabus link. Complete exam preparation and authenticated past-paper coverage are not yet available.
            </p>
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <Link
                to={user ? '/catalog' : '/register'}
                className="w-full sm:w-auto px-7 py-3.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-xl shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Start Free Preview Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full sm:w-auto px-7 py-3.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Smartphone className="w-4 h-4 text-emerald-500" />
                <span>Unlock Pass (JazzCash / Easypaisa)</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Single-Device Piracy Shield</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Source-linked curriculum versions</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Payment requests reviewed manually</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillar Highlights */}
      <section className="py-16 bg-slate-50/50 dark:bg-surface-darkcard/50 border-y border-slate-200/80 dark:border-surface-darkborder">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Check Your Curriculum and Available Revision Material
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Coverage varies by subject. The catalog distinguishes source-verified placement from available study material.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 flex items-center justify-center mb-4">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                3-Tab Academic Reader
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Seamlessly toggle between <strong>High-Yield Notes</strong>, <strong>Original worked practice</strong> with mark schemes, and <strong>Viva Flashcards</strong> for lab and hospital rounds.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
                <CheckSquare className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                Tutor & Timed Exam MCQ Simulator
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Practice in Tutor Mode for instant rationale breakdowns, or switch to Timed Exam Mode with countdown clocks and question palette drawers.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                Single-Device Anti-Piracy Guard
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Real-time active session validation invalidates rogue logins immediately. Dynamic watermarks with full name, phone number, and ID prevent leaks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* University Exam Coverage */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white shadow-2xl">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-bold font-mono tracking-widest text-indigo-400 uppercase">
              Pakistani Medical & Engineering Universities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Aligned with Official University Question Banks
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Questions tagged with exact recurring frequency badges (e.g. <em>Repeated 6x in UHS Annuals</em> or <em>Repeated 5x in FAST Midterms</em>) so you never spend hours on low-yield minutiae.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                'UHS Lahore', 'DUHS Karachi', 'KMU Peshawar', 'Pakistan Nursing Council (PNC)',
                'FAST-NUCES', 'NUST Islamabad', 'Punjab University (PU)', 'Comsats', 'ITU Lahore'
              ].map((uni) => (
                <span
                  key={uni}
                  className="px-3 py-1 rounded-lg bg-white/10 text-[11px] font-semibold border border-white/10"
                >
                  {uni}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4-Tier Student Pricing Section */}
      <section className="py-16 bg-slate-50/50 dark:bg-surface-darkcard/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Affordable Pakistani EdTech
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Student-First Transparent Pricing
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Pay securely via JazzCash, Easypaisa, or SBP Raast. Instant account verification.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {/* Tier 1: Matric & FSc Board Pass */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    Board Prep
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    50% OFF
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Matric & FSc Board Pass</h3>
                <div className="flex items-baseline gap-1.5 my-3">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">Rs. 499</span>
                  <span className="text-xs text-slate-400 line-through">Rs. 1,000</span>
                  <span className="text-[11px] text-slate-500">/ Class</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-4">BISE Lahore, FBISE, Punjab Boards</p>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>Physics, Chemistry, Bio & Math Notes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>Available worked revision exercises</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>Chapterwise Board Past Questions</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition"
              >
                Get Board Pass (Rs. 499)
              </button>
            </div>

            {/* Tier 2: BS Semester Pass */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-brand-500 shadow-md flex flex-col justify-between relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand-500 text-white font-mono font-bold text-[10px]">
                MOST POPULAR
              </div>
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] font-extrabold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                    BSN or BS CS
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
                    60% OFF
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">BS Semester Pass</h3>
                <div className="flex items-baseline gap-1.5 my-3">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">Rs. 799</span>
                  <span className="text-xs text-slate-400 line-through">Rs. 1,999</span>
                  <span className="text-[11px] text-slate-500">/ Semester</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-4">Any 1 of 8 Semesters (UHS / FAST / PU)</p>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                    <span>Complete 4-Tab Study Reader</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                    <span>Original revision exercises</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                    <span>Viva 3D Flip Cards & Cheat Sheets</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                    <span>Interactive Semester MCQ Simulator</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                Get Semester Pass (Rs. 799)
              </button>
            </div>

            {/* Tier 3: MDCAT / ECAT Entry Pass */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] font-extrabold text-red-600 dark:text-red-400 uppercase tracking-wider">
                    Entry Tests
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300">
                    55% OFF
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">MDCAT / ECAT / NET Pass</h3>
                <div className="flex items-baseline gap-1.5 my-3">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">Rs. 1,299</span>
                  <span className="text-xs text-slate-400 line-through">Rs. 3,000</span>
                  <span className="text-[11px] text-slate-500">/ Season</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-4">PMDC, UET, NUST & FAST Entry</p>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                    <span>Published practice questions with explanations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                    <span>Timed original practice with explained answers</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                    <span>Past 10 Years Real Entry Papers</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                    <span>Mistake Notebook Tracking</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-red-600 hover:text-white text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition"
              >
                Get Entry Pass (Rs. 1,299)
              </button>
            </div>

            {/* Tier 4: All-Access Pro Pass */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-indigo-900/10 to-purple-900/10 dark:from-indigo-950/40 dark:to-purple-950/40 border-2 border-purple-500 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                    Full Platform
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    BEST VALUE
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">All-Access Pro Pass</h3>
                <div className="flex items-baseline gap-1.5 my-3">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">Rs. 2,499</span>
                  <span className="text-xs text-slate-400 line-through">Rs. 6,000</span>
                  <span className="text-[11px] text-slate-500">/ 365 Days</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-4">Complete Access to All Programs</p>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                    <span>Unlocks All 8 Semesters (BSN & CS)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                    <span>All MDCAT, ECAT & NET Materials</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                    <span>PNC & PPSC Licensing Prep Banks</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                    <span>Priority WhatsApp Academic Support</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                Get Pro Pass (Rs. 2,499)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        defaultTrack={activeTrack}
      />
    </div>
  );
};

export default LandingPage;

