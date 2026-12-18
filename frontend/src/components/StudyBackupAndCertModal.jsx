import React, { useEffect, useRef, useState } from 'react';
import client from '../api/client';
import { exportNotes, validateNotes } from '../utils/studyBackup';

export default function StudyBackupAndCertModal({ isOpen, onClose, user }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('report');
  const [pending, setPending] = useState(null);
  const fileRef = useRef(null), dialogRef = useRef(null), reportRef = useRef(null);
  const button = 'min-h-11 rounded-xl border px-4 py-2 font-semibold disabled:opacity-50';
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setReport(null); setError(''); setNotice(''); setPending(null); setLoading(true);
    client.get('/learning/progress-report').then(r => { if (active) setReport(r.data); }).catch(() => { if (active) setError('Could not load your progress. Close and reopen to retry.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isOpen, user?.id]);
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement, overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector('button')?.focus();
    const keydown = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const items = [...dialogRef.current.querySelectorAll('button:not(:disabled),input:not([type="file"]),a[href]')].filter(n => n.getClientRects().length);
        if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1)?.focus(); }
        else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0]?.focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keydown); previous?.focus(); };
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  function download() {
    try {
      const data = exportNotes(localStorage, user.id);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'prepvault-study-notes.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice(`Exported ${Object.keys(data.vaultData).length} local note/drawing records. The file is not encrypted.`);
    } catch { setError('Could not export notes from this browser.'); }
  }
  async function selectFile(e) {
    setError(''); setPending(null); setNotice('');
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try {
      if (file.size > 10_000_000) throw new Error('Choose a notes backup smaller than 10 MB.');
      setPending(validateNotes(JSON.parse(await file.text()), user.id));
    } catch (e) { setError(e.message || 'Could not read this backup.'); }
  }
  function restore() {
    const previous = pending.map(([key]) => [key, localStorage.getItem(key)]);
    try {
      pending.forEach(([key, value]) => localStorage.setItem(key, value));
      setNotice(`Restored ${pending.length} local records. Reopen the reader to see them.`); setPending(null);
    } catch {
      try { previous.forEach(([key, value]) => value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value)); } catch { /* Storage unavailable. */ }
      setError('Restore failed, possibly because browser storage is full. Keep your backup file.');
    }
  }
  function printReport() {
    const frame = document.createElement('iframe');
    frame.title = 'Print personal study report'; frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    doc.title = 'Personal study report — not a certificate';
    const style = doc.createElement('style'); style.textContent = 'body{font:16px sans-serif;line-height:1.6;padding:32px;color:#111}h3{font-size:24px}';
    doc.head.appendChild(style); doc.body.appendChild(reportRef.current.cloneNode(true));
    frame.contentWindow.focus(); frame.contentWindow.print();
    setTimeout(() => frame.remove(), 1000);
  }
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3">
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="progress-report-title" className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 dark:bg-slate-900 dark:text-white">
      <div className="flex items-start justify-between gap-3"><h2 id="progress-report-title" className="text-xl font-bold">Study report & notes backup</h2><button className={button} onClick={onClose} aria-label="Close report">Close</button></div>
      <div className="my-4 flex flex-wrap gap-2"><button className={button} aria-pressed={tab === 'report'} onClick={() => setTab('report')}>Personal progress</button><button className={button} aria-pressed={tab === 'backup'} onClick={() => setTab('backup')}>Local notes backup</button></div>
      {error && <p role="alert" className="my-3 text-red-600 dark:text-red-300">{error}</p>}{notice && <p role="status" className="my-3">{notice}</p>}
      {tab === 'report' && <div className="space-y-4">
        <p>Verified achievement certificates are not currently issued. No university endorsement or professional qualification is implied.</p>
        {loading && <p role="status">Loading your server-recorded activity…</p>}
        {report && <><div ref={reportRef} className="space-y-3 rounded-xl border p-4">
          <h3 className="text-lg font-bold">Personal study report — not a certificate</h3>
          <p>{report.student_name}</p><p>Generated: {new Date(report.generated_at).toLocaleString()}</p>
          <p>Published lessons marked complete: {report.lessons_marked_complete}</p>
          <p>Available questions practised: {report.questions_practised}</p>
          <p>Questions last answered correctly: {report.questions_last_correct}</p>
          <p>{report.notice}</p>
        </div><button className={button} onClick={printReport}>Print personal report</button></>}
      </div>}
      {tab === 'backup' && <div className="space-y-4"><p>Export this browser’s sticky notes, notebook pages, drawings and highlights. These local records may include notes made by other people using this browser. The JSON file is not encrypted.</p><p>Login credentials, paid lesson caches, scores, payments and server progress are excluded. Sign in to access your server records on another device.</p>
        <div className="flex flex-wrap gap-2"><button className={button} onClick={download}>Export local notes</button><button className={button} onClick={() => fileRef.current?.click()}>Select notes backup</button></div>
        <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={selectFile} />
        {pending && <div className="space-y-3 rounded-xl border p-3"><p>{pending.length} records are ready to restore. Matching local records will be replaced.</p><button className={button} onClick={restore}>Restore these notes</button><button className={`${button} ml-2`} onClick={() => setPending(null)}>Cancel</button></div>}
      </div>}
    </div>
  </div>;
}
