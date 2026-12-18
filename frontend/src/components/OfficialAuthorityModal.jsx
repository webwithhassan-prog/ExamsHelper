import React from 'react';
import { X } from 'lucide-react';

export default function OfficialAuthorityModal({ isOpen, onClose, activeTrack }) {
  if (!isOpen) return null;
  const sources = activeTrack === 'BSN' ? [
    ['UHS COMPASS 2025 curriculum', 'https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf'],
  ] : [
    ['Punjab University published scheme', 'https://pu.edu.pk/home/bos2_pro/267/160'],
    ['FAST-NUCES tentative study plan', 'https://www.nu.edu.pk/Program/BS(CS)'],
  ];
  return <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="curriculum-source-title">
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-xl w-full space-y-4">
      <button onClick={onClose} aria-label="Close curriculum sources" className="float-right"><X /></button>
      <h2 id="curriculum-source-title" className="text-xl font-bold">Curriculum sources</h2>
      <p>Choose the version used by your college and admission batch. A published university scheme does not mean this app is endorsed by that university.</p>
      {sources.map(([name, url]) => <a key={url} href={url} target="_blank" rel="noreferrer" className="block text-indigo-600 underline">{name}</a>)}
      <p className="text-sm text-slate-500">Checked 15 November 2026. Exam rules, clinical requirements and elective selections must be confirmed with your institution. Lesson availability is shown separately from syllabus placement.</p>
    </div>
  </div>;
}
