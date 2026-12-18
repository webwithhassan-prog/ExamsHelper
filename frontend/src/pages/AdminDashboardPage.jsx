import React, { useState, useEffect } from 'react';
import { adminAPI, catalogAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import EnrollmentScopeReview from '../components/EnrollmentScopeReview';
import AcademicReviewPanel from '../components/AcademicReviewPanel';
import {
  ShieldAlert, CheckCircle2, XCircle, Users, CreditCard,
  BookOpen, Sparkles, RefreshCw, KeyRound, Smartphone, Plus,
  DollarSign, Clock, AlertCircle, FileText, Upload, Code2, Database,
  MessageCircle
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [payments, setPayments] = useState([]);
  const [paymentScopes, setPaymentScopes] = useState({});
  const approvalScope = p => ['BS_SEMESTER','BSN','BSCS'].includes(p?.track) ? {
    scope_track_id: p.scope_track_id ?? Number(paymentScopes[p.id]?.track),
    scope_level: p.scope_level ?? Number(paymentScopes[p.id]?.level),
  } : {};
  const [students, setStudents] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [activeTab, setActiveTab] = useState('payments'); // 'payments', 'students', 'bulk', 'publisher'
  const [isLoading, setIsLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState(null);

  // Bulk Importer State
  const [bulkJsonText, setBulkJsonText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  // Quick Chapter Publisher State
  const [newChapter, setNewChapter] = useState({
    subject_id: '',
    unit_number: 1,
    title: '',
    estimated_read_time: '25 mins',
    exam_frequency_tag: 'Original practice',
    is_high_yield: false,
    is_free_preview: false,
    notes_markdown: '# High-Yield Notes\n\n### Clinical / Architectural Highlights\n* Point 1...',
    past_papers_markdown: '# Original practice\n\nAdd a question, worked answer and source. Do not attribute an exam paper without its verified provenance.',
    cheat_sheet_markdown: '# Rapid Formula & Syntax Cheat Sheet\n\n| Item | Value / Syntax |\n|---|---|\n| Normal pH | 7.35 - 7.45 |',
    viva_flashcards: [
      { question: 'What is the primary hallmark?', answer: 'It ensures high-yield recall.' }
    ]
  });

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, payRes, stuRes, tracksRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getPayments(),
        adminAPI.getStudents(),
        catalogAPI.getTracks(),
      ]);
      setStats(statsRes.data);
      setPayments(payRes.data);
      setStudents(stuRes.data);
      setTracks(tracksRes.data);

      if (tracksRes.data.length > 0) {
        // Fetch subjects for first track to populate dropdown
        const subRes = await catalogAPI.getSubjects({ track_id: tracksRes.data[0].id });
        setSubjects(subRes.data);
        if (subRes.data.length > 0 && !newChapter.subject_id) {
          setNewChapter((prev) => ({ ...prev, subject_id: subRes.data[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const normalizeWhatsAppPhone = (phone) => {
    if (!phone) return '';
    let digits = phone.replace(/\D/g, '');
    if (digits.startsWith('0')) {
      digits = '92' + digits.substring(1);
    } else if (digits.startsWith('3') && digits.length === 10) {
      digits = '92' + digits;
    }
    return digits;
  };

  const handleVerifyPayment = async (paymentId, status) => {
    try {
      await adminAPI.verifyPayment(paymentId, {
        ...(status === 'approved' ? approvalScope(payments.find(p => p.id === paymentId)) : {}),
        status,
        admin_notes: `Manual verification by Admin (${user?.full_name})`,
      });
      setActionNotice(`Payment #${paymentId} marked as ${status.toUpperCase()}! Review saved.`);
      loadData();
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      alert(err.response?.data?.detail || 'Verification action failed');
    }
  };

  const handleApproveAndNotifyWhatsApp = async (p) => {
    try {
      await adminAPI.verifyPayment(p.id, {
        ...approvalScope(p),
        status: 'approved',
        admin_notes: `Manual verification by Admin (${user?.full_name}) & WhatsApp receipt draft opened`,
      });
      setActionNotice(`Payment #${p.id} approved! Opening WhatsApp receipt...`);
      loadData();
      setTimeout(() => setActionNotice(null), 4000);

      const cleanPhone = normalizeWhatsAppPhone(p.sender_mobile);
      const text = `Assalam-o-Alaikum ${p.user_name}!\n\nYour payment of PKR ${p.amount_pkr} (TID: ${p.transaction_tid}) for the PrepVault PK ${p.track} Pass has been APPROVED!\n\nYour approved purchase covers the published material within the program and semester shown on your receipt. Course coverage is listed in the study plan.\n\nLogin: https://prepvault.pk/login\nStudy hard and best of luck in your exams!`;
      const url = cleanPhone
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
        : `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      alert(err.response?.data?.detail || 'Verification action failed');
    }
  };

  const handleResetDevice = async (studentId, studentName) => {
    if (!window.confirm(`Reset device lock and switch counter for student ${studentName}?`)) return;
    try {
      await adminAPI.resetDevice(studentId);
      setActionNotice(`Device lock cleared for ${studentName}. Student can now bind a new device.`);
      loadData();
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      alert('Failed to reset device lock');
    }
  };

  const handleLoadSampleJson = () => {
    const sample = {
      subjects: [
        {
          track_id: tracks[0]?.id || 1,
          level_number: 1,
          code: 'CS-101',
          name: 'Introduction to Computing',
          credit_hours: 3,
          total_units: 1,
          is_high_demand: true,
          description: 'Foundations of computing systems, binary representation, and boolean logic.',
          icon: 'Cpu',
          units: [
            {
              unit_number: 1,
              title: 'Binary Number Systems & Two\'s Complement',
              estimated_read_time: '20 mins',
              exam_frequency_tag: 'Repeated 6x in FAST & PU',
              is_high_yield: false,
              is_free_preview: true,
              notes_markdown: '# Binary Representation\n\nIn binary arithmetic, negative integers are represented using Two\'s Complement: Invert bits (1\'s complement) and add 1.',
              past_papers_markdown: '# Solved Question\n**Q: Find 2\'s complement of 0101_2.**\n* Invert bits: `1010`\n* Add 1: `1011`\n* Result: `-5` in 4-bit representation.',
              cheat_sheet_markdown: '| Decimal | Binary | 2\'s Complement |\n|---|---|---|\n| +5 | 0101 | 1011 |',
              flashcards: [
                { question: 'What is 1\'s complement?', answer: 'Inversion of every bit (0 -> 1, 1 -> 0).' },
                { question: 'How is 2\'s complement formed?', answer: '1\'s complement + 1.' }
              ]
            }
          ],
          mcqs: [
            {
              stem: 'What is the Two\'s complement of 8-bit binary `00001010` (+10)?',
              option_a: '11110101',
              option_b: '11110110',
              option_c: '11110000',
              option_d: '00001011',
              correct_option: 'B',
              explanation: 'First take 1\'s complement: 11110101. Then add 1: 11110110.',
              past_paper_ref: 'PU Annual 2023',
              difficulty: 'Medium',
              is_high_yield: false
            }
          ]
        }
      ]
    };
    setBulkJsonText(JSON.stringify(sample, null, 2));
  };

  const handleRunBulkImport = async () => {
    setImportResult(null);
    if (!bulkJsonText.trim()) {
      alert('Please paste or load JSON curriculum data first.');
      return;
    }
    try {
      setIsImporting(true);
      const parsed = JSON.parse(bulkJsonText);
      const res = await adminAPI.bulkImport(parsed);
      setImportResult(res.data);
      setActionNotice(res.data.message || 'Bulk import completed successfully!');
      loadData();
      setTimeout(() => setActionNotice(null), 5000);
    } catch (err) {
      alert(err.response?.data?.detail || 'JSON parsing or import failed. Please verify the JSON schema.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-16 space-y-8">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-red-500 text-white rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold uppercase text-red-400 tracking-wider">
              Admin Command Center
            </span>
          </div>
          <h1 className="text-2xl font-black">
            PrepVault PK Academic Administration
          </h1>
          <p className="text-xs text-slate-400">
            1-Click Payment Approval (JazzCash/Easypaisa/Raast), Device Locks & Bulk Curriculum Engine
          </p>
        </div>

        <button
          onClick={loadData}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition flex items-center gap-2 w-fit shadow"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Live Queue</span>
        </button>
      </div>

      {actionNotice && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2 shadow-sm animate-pulse">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Enrolled Students</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {stats?.total_students || 0}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">
            {stats?.active_subscriptions || 0} Active Subscriptions
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Pending Approvals</span>
          <div className="text-2xl font-black text-amber-600">
            {stats?.pending_payments_count || 0}
          </div>
          <span className="text-[10px] text-amber-500 font-medium">Needs Verification</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Total Revenue (PKR)</span>
          <div className="text-2xl font-black text-emerald-600">
            Rs. {stats?.total_revenue_pkr?.toLocaleString() || 0}
          </div>
          <span className="text-[10px] text-emerald-500">From Verified Passes</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Total Bank Assets</span>
          <div className="text-2xl font-black text-brand-600">
            {stats?.total_subjects || 0} Subs
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {stats?.total_units || 0} Units • {stats?.total_mcqs || 0} MCQs
          </span>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-slate-200 dark:border-surface-darkborder gap-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('payments')}
          className={`py-2 px-1 text-xs font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'payments'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Payment Queue ({payments.filter((p) => p.status === 'pending').length} Pending)
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`py-2 px-1 text-xs font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'students'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Students & Hardware Locks ({students.length})
        </button>

        <button
          onClick={() => setActiveTab('bulk')}
          className={`py-2 px-1 text-xs font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'bulk'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Bulk JSON / Markdown Importer
        </button>
      </div>

      {/* TAB 1: 1-Click Payment Approval Table */}
      {activeTab === 'bulk' && <><a className="inline-block underline text-indigo-600 my-3" href="/admin/study-pack-preview">Preview a study pack locally</a><AcademicReviewPanel /></>}
      {activeTab === 'payments' && <EnrollmentScopeReview />}
      {activeTab === 'payments' && (
        <div className="bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-surface-darkborder flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Student Transaction Submissions (JazzCash / Easypaisa / Raast)
            </h3>
            <span className="text-xs text-slate-400">Click Approve to unlock access instantly</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="p-3.5">Student / Sender</th>
                  <th className="p-3.5">Academic Pass</th>
                  <th className="p-3.5">Amount</th>
                  <th className="p-3.5">Method</th>
                  <th className="p-3.5">Transaction ID (TID)</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-surface-darkborder text-slate-700 dark:text-slate-300">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-400">
                      No payment requests submitted yet.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 dark:text-white">{p.user_name}</div>
                        <div className="font-mono text-[11px] text-slate-500">{p.sender_mobile}</div>
                      </td>
                      <td className="p-3.5 font-bold">{p.track} Pass</td>
                      <td className="p-3.5 font-mono font-bold text-emerald-600">PKR {p.amount_pkr}</td>
                      <td className="p-3.5">{p.payment_method}</td>
                      <td className="p-3.5 font-mono font-bold text-brand-600 dark:text-brand-400">
                        {p.transaction_tid}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                              : p.status === 'pending'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300'
                              : 'bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-300'
                          }`}
                        >
                          {p.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {p.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            {['BS_SEMESTER','BSN','BSCS'].includes(p.track) && (!p.scope_track_id || !p.scope_level) && <div className="flex w-full items-center justify-end gap-2">
                              <select aria-label={`Verified program for payment ${p.id}`} value={paymentScopes[p.id]?.track || ''} onChange={e=>setPaymentScopes({...paymentScopes,[p.id]:{...paymentScopes[p.id],track:e.target.value}})} className="rounded border bg-transparent p-1"><option value="">Verified program</option><option value="6">BS Nursing</option><option value="7">BS Computer Science</option></select>
                              <select aria-label={`Verified semester for payment ${p.id}`} value={paymentScopes[p.id]?.level || ''} onChange={e=>setPaymentScopes({...paymentScopes,[p.id]:{...paymentScopes[p.id],level:e.target.value}})} className="rounded border bg-transparent p-1"><option value="">Verified semester</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n}</option>)}</select>
                            </div>}
                            <button
                              onClick={() => handleApproveAndNotifyWhatsApp(p)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition flex items-center gap-1 text-xs active:scale-95"
                              title="Approve payment & open WhatsApp confirmation receipt"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Approve &amp; WA</span>
                            </button>
                            <button
                              onClick={() => handleVerifyPayment(p.id, 'approved')}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg shadow-sm transition text-xs"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleVerifyPayment(p.id, 'rejected')}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-sm transition text-xs"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">Verified</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Student Accounts & Anti-Piracy Hardware Locks */}
      {activeTab === 'students' && (
        <div className="bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-surface-darkborder flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Registered Students & Anti-Piracy Hardware Locks
            </h3>
            <span className="text-xs text-slate-400">
              Clear lock when a student legitimately switches smartphones
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="p-3.5">Student Name</th>
                  <th className="p-3.5">Phone Number</th>
                  <th className="p-3.5">Discipline / Sem</th>
                  <th className="p-3.5">Device Switches</th>
                  <th className="p-3.5">Access Pass</th>
                  <th className="p-3.5 text-right">Reset Lock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-surface-darkborder text-slate-700 dark:text-slate-300">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-bold text-slate-900 dark:text-white">{s.full_name}</td>
                    <td className="p-3.5 font-mono">{s.phone_number}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800">
                        {s.track} (Sem {s.semester})
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-mono font-bold text-amber-600">
                        {s.device_switch_count} switches
                      </span>
                    </td>
                    <td className="p-3.5">
                      {s.has_active_subscription ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{s.subscription_plan || 'Active Pass'}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">Free Preview</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleResetDevice(s.id, s.full_name)}
                        className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/60 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-900 hover:bg-brand-500 hover:text-white font-bold rounded-lg transition"
                      >
                        Reset Device Lock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Bulk JSON / Markdown Curriculum Importer */}
      {activeTab === 'bulk' && (
        <div className="p-6 bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder rounded-3xl shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-brand-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Bulk JSON / Markdown Curriculum Importer
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Import complete subjects, multi-unit textbook Markdown notes, solved papers, cheat sheets, and MCQ question banks in one click.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleLoadSampleJson}
                className="px-3 py-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 rounded-xl hover:bg-brand-100 transition flex items-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Load Sample Syllabus JSON</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Paste Curriculum JSON Payload:
            </label>
            <textarea
              rows={14}
              value={bulkJsonText}
              onChange={(e) => setBulkJsonText(e.target.value)}
              placeholder='{\n  "subjects": [\n    {\n      "track_id": 1,\n      "level_number": 1,\n      "code": "CS-101",\n      "name": "Intro to Computing",\n      "units": [...],\n      "mcqs": [...]\n    }\n  ]\n}'
              className="w-full p-4 font-mono text-xs rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {importResult && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{importResult.message}</span>
              </div>
              <div className="text-[11px] font-mono">
                • Imported Subjects: {importResult.imported_subjects} | • Study Units: {importResult.imported_units} | • MCQs: {importResult.imported_mcqs}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleRunBulkImport}
            disabled={isImporting}
            className="w-full sm:w-auto px-6 py-3 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-500/25 transition flex items-center justify-center gap-2"
          >
            {isImporting ? (
              <span>Importing Curriculum Assets...</span>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Execute Bulk Import</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
