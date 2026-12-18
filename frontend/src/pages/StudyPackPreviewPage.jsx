import React, { useState } from 'react';
import StudyMarkdown from '../components/StudyMarkdown';

export default function StudyPackPreviewPage() {
  const [pack, setPack] = useState(null);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState('notes_markdown');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  async function load(event) {
    setError(''); setPack(null);
    try {
      const file = event.target.files?.[0];
      if (!file) return;
      if (file.size > 12000000) throw new Error('Choose a JSON file under 12 MB.');
      const data = JSON.parse(await file.text());
      if (data.manifest?.schema_version !== 'prepvault-content-v1' || !Array.isArray(data.lessons) || !data.lessons.length) throw new Error('Choose the generated bundle.json file.');
      for (const lesson of data.lessons) {
        if (lesson.curriculum_id !== data.manifest.curriculum_id || lesson.course_code !== data.manifest.course_code || lesson.publication_status !== 'review_required'
          || !['notes_markdown', 'practice_markdown', 'cheat_sheet_markdown', 'roman_urdu_support_markdown'].every(key => typeof lesson[key] === 'string')
          || !['mcqs', 'flashcards', 'sources'].every(key => Array.isArray(lesson[key]))) throw new Error('Lesson identity, draft status or content is invalid.');
        if (typeof lesson.title !== 'string' || typeof lesson.lesson_id !== 'string'
          || lesson.mcqs.some(q => !q || !['id','stem','option_a','option_b','option_c','option_d','explanation','difficulty','correct_option'].every(k=>typeof q[k]==='string'))
          || lesson.flashcards.some(c=>!c || typeof c.q!=='string' || typeof c.a!=='string')
          || lesson.sources.some(s=>!s || !['id','url','title','locator'].every(k=>typeof s[k]==='string'))) throw new Error('Malformed lesson, question, flashcard or source.');
      }
      setPack(data);setIndex(0);setSearch('');setDifficulty('All');setTab('notes_markdown');
    } catch (e) { setError(e.message || 'Unable to read study pack.'); }
  }
  const lesson = pack?.lessons[index];
  const matches = pack?.lessons.map((l,i)=>({l,i})).filter(({l})=>`${l.lesson_id} ${l.title} ${l.notes_markdown}`.toLowerCase().includes(search.trim().toLowerCase())) || [];
  const questions = lesson?.mcqs.filter(q=>difficulty==='All' || q.difficulty===difficulty) || [];
  const totals = pack?.lessons.reduce((sum,l)=>({questions:sum.questions+l.mcqs.length,cards:sum.cards+l.flashcards.length}),{questions:0,cards:0});
  function selectLesson(i) { setIndex(i);setDifficulty('All'); }
  return <section className="max-w-5xl mx-auto min-w-0 p-4">
    <h1 className="text-2xl font-bold">Study pack review</h1>
    <p className="my-3">Local preview only. Files stay in this browser; loading a pack does not import, publish or approve it.</p>
    <label className="block my-4">Review bundle <input className="block max-w-full" type="file" accept=".json,application/json" onChange={load} /></label>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {lesson && <>
      <p className="bg-amber-100 text-amber-900 p-3 rounded">Review required · {pack.manifest.curriculum_id} · {pack.manifest.course_code}</p>
      <p className="my-3" role="status">{pack.lessons.length} lessons · {totals.questions} MCQs · {totals.cards} flashcards · Academic approval pending</p>
      <label className="block my-3">Search lesson content<input type="search" className="block w-full border rounded p-2 text-black" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Try insulin, inheritance or L015" /></label>
      {search.trim() && <div className="border rounded p-3 max-h-48 overflow-y-auto" aria-label="Search results"><p>{matches.length} matching lessons</p>{matches.map(({l,i})=><button className="block text-left underline py-2" key={l.lesson_id} onClick={()=>{selectLesson(i);setSearch('');}}>{l.lesson_id} — {l.title}</button>)}</div>}
      <label className="block my-4">Lesson <select aria-label="Lesson" className="block w-full border p-2 text-black" value={index} onChange={e=>selectLesson(Number(e.target.value))}>{pack.lessons.map((l,i)=><option key={l.lesson_id} value={i}>{l.lesson_id} — {l.title}</option>)}</select></label>
      <div className="flex justify-between gap-3"><button className="border rounded px-3 py-2 disabled:opacity-40" disabled={index===0} onClick={()=>selectLesson(index-1)}>Previous lesson</button><button className="border rounded px-3 py-2 disabled:opacity-40" disabled={index===pack.lessons.length-1} onClick={()=>selectLesson(index+1)}>Next lesson</button></div>
      <nav className="flex flex-wrap gap-2 my-4" aria-label="Preview sections">{Object.entries({notes_markdown:'Notes',practice_markdown:'Exercises',cheat_sheet_markdown:'Revision',roman_urdu_support_markdown:'Roman Urdu',mcqs:'MCQs',flashcards:'Flashcards',sources:'Sources'}).map(([key,title])=><button key={key} aria-pressed={tab===key} onClick={()=>setTab(key)} className="border rounded px-3 py-2 aria-pressed:bg-indigo-100">{title}</button>)}</nav>
      <h2 className="font-bold text-xl">{lesson.title}</h2>
      {tab==='mcqs' && <label className="block my-3">Question difficulty<select className="border rounded p-2 mx-2 text-black" value={difficulty} onChange={e=>setDifficulty(e.target.value)}>{['All',...new Set(lesson.mcqs.map(q=>q.difficulty))].map(v=><option key={v}>{v}</option>)}</select><span>{questions.length} questions</span></label>}
      {typeof lesson[tab] === 'string' ? <StudyMarkdown key={`${lesson.lesson_id}-${tab}`} content={lesson[tab]} /> : tab === 'mcqs' ? questions.map(q=><article className="border p-4 my-4 rounded" key={q.id}><h3>{q.id} · {q.difficulty}</h3><StudyMarkdown content={q.stem}/><ol>{'abcd'.split('').map(k=><li key={k}>{k.toUpperCase()}. <StudyMarkdown content={q[`option_${k}`]}/></li>)}</ol><details><summary>Answer and rationale</summary><p>Answer: {q.correct_option}</p><StudyMarkdown content={q.explanation}/></details></article>) : tab==='flashcards' ? lesson.flashcards.map((c,i)=><details key={i} className="border p-3 my-2"><summary>{c.q}</summary><StudyMarkdown content={c.a}/></details>) : lesson.sources.map(s=><p key={s.id} className="my-3 break-words">{s.id}: <a className="underline" href={/^https?:\/\//.test(s.url) ? s.url : undefined} target="_blank" rel="noopener noreferrer">{s.title}</a> — {s.locator} · {s.checked_on ? `Checked ${s.checked_on} (scope stated above)` : 'Verification pending'}</p>)}
    </>}
  </section>;
}
