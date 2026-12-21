import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen, CheckSquare, RotateCcw, CalendarCheck, ArrowRight,
  HeartPulse, Cpu, CheckCircle2, Smartphone, Info
} from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';

// The study loop the product is built around. Each step links to the page that does it.
const LOOP_STEPS = [
  { icon: BookOpen, title: 'Read the lesson', text: 'Short revision notes for each unit, with the source of the course outline shown.', to: '/explore' },
  { icon: CheckSquare, title: 'Practise MCQs', text: 'Tutor mode explains every option. Timed mode when you are ready.', to: '/bsn-mcqs' },
  { icon: RotateCcw, title: 'Review mistakes', text: 'Questions you got wrong are kept in your mistake notebook with the linked lesson.', to: '/simulator?mode=mistakes' },
  { icon: CalendarCheck, title: 'Plan the next day', text: 'Set your exam date and daily minutes; the plan lists what fits before it.', to: '/learning-plan' },
];

const FREE_ITEMS = ['Units 1–3 of every finished course', 'All MCQs of those units, with explanations', 'Tutor mode and timed mode', 'Mistake notebook and study plan', 'Join a class room made by a classmate', 'Calculators, flashcards and self-practice viva'];

const PLANS = [
  { name: 'BS Semester Pass', price: 'Rs. 799', period: 'per semester', scope: 'One semester of BSN or BS CS', items: ['Every published unit in that semester', 'Printable practice papers with an answer key', 'Create class rooms for your classmates'], featured: true },
  { name: 'All-Access Pass', price: 'Rs. 2,499', period: 'for 365 days', scope: 'All programmes on PrepVault', items: ['Every published BSN and BS CS semester', 'MDCAT, ECAT and board material that is published', 'Printable practice papers and class rooms'] },
  { name: 'MDCAT / ECAT / NET Pass', price: 'Rs. 1,299', period: 'per season', scope: 'Entry-test preparation', items: ['Published practice questions with explanations', 'Timed practice sets', 'Mistake notebook'] },
  { name: 'Matric & FSc Board Pass', price: 'Rs. 499', period: 'per class', scope: 'BISE / FBISE boards', items: ['Published Physics, Chemistry, Biology and Maths notes', 'Worked revision exercises'] },
];

export const LandingPage = () => {
  const { user, activeTrack, switchTrack } = useAuth();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const startLink = user ? '/bsn-mcqs' : '/register';

  return (
    <div className="min-h-screen">
      {/* Hero: BSN MCQ preparation first, honest about scope */}
      <section className="pt-4 pb-12 lg:pt-12 lg:pb-16">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div className="space-y-5">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-bsn-dark dark:text-bsn-accent">
              <HeartPulse className="w-4 h-4" aria-hidden="true" />
              UHS BS Nursing finals move to MCQs from 2026
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Learn each unit, then prove it with MCQs.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              PrepVault is a study and MCQ practice app for BS Nursing and BS Computer Science students in Pakistan.
              Read a short lesson, practise questions that explain every option, and come back to the ones you got wrong.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                to={startLink}
                className="min-h-11 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <span>{user ? 'Open BSN MCQ practice' : 'Create a free account'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="min-h-11 px-6 py-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm rounded-xl transition flex items-center justify-center gap-2"
              >
                <Smartphone className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>See plans (JazzCash / Easypaisa)</span>
              </button>
            </div>
          </div>

          {/* Honest status card */}
          <aside aria-label="What is available today" className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">What is available today</h2>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex gap-2.5"><CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />Original practice MCQs for BSN courses, each with an explanation</li>
              <li className="flex gap-2.5"><CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />Revision lessons for some units, linked to the published course outline</li>
              <li className="flex gap-2.5"><CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />A mistake notebook and a day-by-day study plan</li>
              <li className="flex gap-2.5"><Info className="w-4 h-4 mt-0.5 text-amber-600 shrink-0" aria-hidden="true" />Coverage varies by course. Questions are original, not past papers, and not an official UHS mock.</li>
            </ul>
          </aside>
        </div>
      </section>

      {/* The study loop */}
      <section aria-labelledby="loop-heading" className="max-w-5xl mx-auto py-10 sm:py-12 px-5 sm:px-8 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder">
        <div className="max-w-5xl mx-auto">
          <h2 id="loop-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">One loop, every study day</h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Most of the app exists to keep you moving around these four steps.
          </p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LOOP_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="relative p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-100 flex items-center justify-center text-sm font-bold" aria-hidden="true">{i + 1}</span>
                    <Icon className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Programmes */}
      <section aria-labelledby="programmes-heading" className="py-12">
        <div className="max-w-5xl mx-auto">
          <h2 id="programmes-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Choose your programme</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Course lists follow each university's published scheme. Confirm your own college and batch; electives differ between colleges.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              { code: 'BSN', icon: HeartPulse, title: 'BS Nursing', note: 'UHS COMPASS scheme · PNC', text: 'MCQ practice for every semester that has questions, plus revision lessons.', active: 'border-bsn ring-2 ring-bsn/30', iconColor: 'text-bsn' },
              { code: 'BSCS', icon: Cpu, title: 'BS Computer Science', note: 'PU · FAST · NUST schemes', text: 'Lessons, worked examples and practice questions where published.', active: 'border-bscs ring-2 ring-bscs/30', iconColor: 'text-bscs' },
            ].map((p) => {
              const Icon = p.icon;
              const selected = activeTrack === p.code;
              return (
                <button
                  key={p.code}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => switchTrack(p.code)}
                  className={`text-left p-5 rounded-2xl bg-white dark:bg-slate-900 border transition ${selected ? p.active : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  <span className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Icon className={`w-5 h-5 ${p.iconColor}`} aria-hidden="true" />{p.title}
                  </span>
                  <span className="block mt-1 text-xs font-semibold text-slate-500">{p.note}</span>
                  <span className="block mt-3 text-sm text-slate-600 dark:text-slate-400">{p.text}</span>
                  {selected && <span className="block mt-3 text-xs font-bold text-slate-700 dark:text-slate-300">Selected</span>}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section aria-labelledby="pricing-heading" className="max-w-5xl mx-auto mb-10 py-10 sm:py-12 px-5 sm:px-8 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder">
        <div className="max-w-5xl mx-auto">
          <h2 id="pricing-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Plans</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Pay with JazzCash, Easypaisa or Raast, then submit your transaction ID. Each payment is checked by hand before access opens.
            A plan covers material that is published; it does not include past papers.
          </p>
          <div className="mt-6 p-5 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40">
            <h3 className="font-bold text-slate-900 dark:text-white">Free, no payment</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-sm text-slate-700 dark:text-slate-300">
              {FREE_ITEMS.map((item) => (
                <li key={item} className="flex gap-2"><CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />{item}</li>
              ))}
            </ul>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {PLANS.map((plan) => (
              <div key={plan.name} className={`p-5 rounded-2xl flex flex-col bg-slate-50 dark:bg-slate-900 border ${plan.featured ? 'border-brand-500' : 'border-slate-200 dark:border-slate-800'}`}>
                <h3 className="font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{plan.scope}</p>
                <p className="mt-3"><span className="text-2xl font-extrabold text-slate-900 dark:text-white">{plan.price}</span> <span className="text-sm text-slate-500">{plan.period}</span></p>
                <ul className="mt-4 mb-5 space-y-2 text-sm text-slate-700 dark:text-slate-300 flex-1">
                  {plan.items.map((item) => (
                    <li key={item} className="flex gap-2"><CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />{item}</li>
                  ))}
                </ul>
                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  className={`min-h-11 w-full rounded-xl text-sm font-bold transition ${plan.featured ? 'bg-brand-500 hover:bg-brand-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-400'}`}
                >
                  Choose {plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        defaultTrack={activeTrack}
      />
    </div>
  );
};

export default LandingPage;
