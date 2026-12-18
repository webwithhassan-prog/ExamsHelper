import React, { useState, useEffect } from 'react';
import { paymentsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  X, Check, Copy, Send, ExternalLink, ShieldCheck,
  CreditCard, Smartphone, Building2, AlertCircle, Sparkles, Crown, Zap, Lightbulb
} from 'lucide-react';

export const CheckoutModal = ({ isOpen, onClose, defaultTrack = 'BS_SEMESTER', onSuccess }) => {
  const { user, refreshUser } = useAuth();
  
  const [methods, setMethods] = useState(null);
  useEffect(() => {
    if (isOpen) paymentsAPI.getMethods().then(res => setMethods(res.data)).catch(() => setMethods(null));
  }, [isOpen]);
  const merchants = methods?.merchants || [];
  const jazzcash = merchants.find(m => m.id === 'jazzcash');
  const easypaisa = merchants.find(m => m.id === 'easypaisa');
  const raast = merchants.find(m => m.id === 'raast');
  const merchantTitle = jazzcash?.title || easypaisa?.title || raast?.title || 'Not configured';
  const jazzcashNo = jazzcash?.account_number || 'Not configured';
  const jazzcashRaw = (jazzcash?.account_number || '').replace(/\D/g, '');
  const easypaisaNo = easypaisa?.account_number || 'Not configured';
  const easypaisaRaw = (easypaisa?.account_number || '').replace(/\D/g, '');
  const raastId = raast?.raast_id || 'Not configured';
  const raastIban = raast?.iban || 'Not configured';
  const cleanWhatsApp = (methods?.support_whatsapp || '').replace(/\D/g, '');

  // Available tiers: 'MATRIC_FSC', 'BS_SEMESTER', 'ENTRY_TEST', 'PRO_ALL_ACCESS'
  const [selectedTier, setSelectedTier] = useState('BS_SEMESTER');
  const [bsSubTrack, setBsSubTrack] = useState('BSN'); // 'BSN' or 'BSCS'
  const [selectedSemester, setSelectedSemester] = useState(Math.min(8, Math.max(1, user?.semester || 1)));
  const [selectedMethod, setSelectedMethod] = useState('JazzCash');
  const [senderMobile, setSenderMobile] = useState(user?.phone_number || '');
  const [tid, setTid] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [submittedPayment, setSubmittedPayment] = useState(null);

  // Sync defaultTrack if it changes
  useEffect(() => {
    if (defaultTrack === 'BSCS') {
      setSelectedTier('BS_SEMESTER');
      setBsSubTrack('BSCS');
    } else if (defaultTrack === 'BSN') {
      setSelectedTier('BS_SEMESTER');
      setBsSubTrack('BSN');
    } else if (defaultTrack === 'MATRIC_FSC' || defaultTrack === 'FSC') {
      setSelectedTier('MATRIC_FSC');
    } else if (defaultTrack === 'ENTRY_TEST' || defaultTrack === 'ENTRY') {
      setSelectedTier('ENTRY_TEST');
    } else if (defaultTrack === 'PRO' || defaultTrack === 'PRO_ALL_ACCESS') {
      setSelectedTier('PRO_ALL_ACCESS');
    }
  }, [defaultTrack]);

  if (!isOpen) return null;

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getPlanDetails = () => {
    switch (selectedTier) {
      case 'MATRIC_FSC':
        return {
          tier: 'MATRIC_FSC',
          track: 'MATRIC_FSC',
          name: 'Matric & FSc Board Pass (9th–12th)',
          price: 499,
          original: 1000,
          badge: 'Annual Board Exam'
        };
      case 'BS_SEMESTER':
        return {
          tier: 'BS_SEMESTER',
          track: bsSubTrack, // 'BSN' or 'BSCS'
          name: `BS ${bsSubTrack === 'BSN' ? 'Nursing (BSN)' : 'Computer Science (BS CS)'} Semester ${selectedSemester} Pass`,
          price: 799,
          original: 1999,
          badge: '180 Days Access'
        };
      case 'ENTRY_TEST':
        return {
          tier: 'ENTRY_TEST',
          track: 'ENTRY',
          name: 'MDCAT / ECAT / NET Entry Pass',
          price: 1299,
          original: 3000,
          badge: 'Original practice simulator'
        };
      case 'PRO_ALL_ACCESS':
      default:
        return {
          tier: 'PRO_ALL_ACCESS',
          track: 'ALL',
          name: 'All-Access Pro Pass (All 8 Semesters + Entry)',
          price: 2499,
          original: 6000,
          badge: 'Best Value • 365 Days'
        };
    }
  };

  const currentPlan = getPlanDetails();
  const paymentEnabled = methods?.enabled_methods?.includes(selectedMethod);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!paymentEnabled) {
      setErrorMsg('Payments are unavailable until the owner configures this payment channel. Please do not transfer money.');
      return;
    }

    if (!tid.trim()) {
      setErrorMsg('Please enter your 11/12-digit Transaction ID (TID).');
      return;
    }
    if (!senderMobile.trim()) {
      setErrorMsg('Please enter the sender mobile number used to make the payment.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await paymentsAPI.submitTID({
        track: selectedTier,
        scope_track_id: selectedTier === 'BS_SEMESTER' ? (bsSubTrack === 'BSN' ? 6 : 7) : undefined,
        scope_level: selectedTier === 'BS_SEMESTER' ? selectedSemester : undefined,
        amount_pkr: currentPlan.price,
        payment_method: selectedMethod,
        sender_mobile: senderMobile.trim(),
        transaction_tid: tid.trim().toUpperCase(),
        screenshot_url: screenshotUrl.trim() || undefined,
      });

      setSubmittedPayment(res.data);
      await refreshUser();
      if (onSuccess) onSuccess(res.data);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to submit Transaction ID. Please verify the TID.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp verification message generator
  const getWhatsAppLink = () => {
    if (!submittedPayment || !cleanWhatsApp) return '#';
    const text = `Assalam-o-Alaikum PrepVault PK Team!
I have completed the payment of PKR ${submittedPayment.amount_pkr} via ${submittedPayment.payment_method}.
• Transaction ID (TID): ${submittedPayment.transaction_tid}
• Plan Selected: ${currentPlan.name}
• Student Name: ${user?.full_name || 'Student'}
• Registered Phone: ${user?.phone_number || ''}
• Sender Mobile: ${submittedPayment.sender_mobile}
• Track Code: ${submittedPayment.track}

Kindly verify and unlock my portal. Thank you!`;
    return `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-surface-darkborder bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-brand-500 text-white rounded-xl shadow-md shadow-brand-500/20">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Secure Pakistani Wallet Checkout
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                JazzCash • Easypaisa • Raast • Manual payment verification
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 max-h-[82vh] overflow-y-auto space-y-6">
          {submittedPayment ? (
            /* Post-Submission Success Screen */
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Check className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                Payment Verification Ticket Generated!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Your Transaction ID <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{submittedPayment.transaction_tid}</span> has been logged into the verification queue.
              </p>

              {/* Order summary box */}
              <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-left text-xs space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Plan:</span>
                  <span className="font-bold text-slate-900 dark:text-white font-sans">{currentPlan.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Amount Payable:</span>
                  <span className="font-bold text-emerald-600 text-sm">PKR {submittedPayment.amount_pkr}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Method:</span>
                  <span className="text-slate-700 dark:text-slate-300 font-sans">{submittedPayment.payment_method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Sender Mobile:</span>
                  <span className="text-slate-700 dark:text-slate-300">{submittedPayment.sender_mobile}</span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 font-sans">Status:</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-sans font-bold text-[11px]">
                    Pending Verification
                  </span>
                </div>
              </div>

              {/* Fast-Track WhatsApp Verification Button */}
              <div className="pt-2">
                <a
                  href={getWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/25 transition-all text-xs"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Verify Faster on WhatsApp (+{cleanWhatsApp})</span>
                  <ExternalLink className="w-4 h-4 ml-1" />
                </a>
                <p className="text-[11px] text-slate-500 mt-2">
                  Staff verifies manual JazzCash/Easypaisa/Raast payments within ~15 minutes.
                </p>
              </div>

              <button
                onClick={onClose}
                className="w-full py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Close & Return to Portal
              </button>
            </div>
          ) : (
            /* Normal Checkout Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 1. 4-Tier Plan Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2.5">
                  1. Choose Your Academic Pass Tier:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Matric & FSc */}
                  <div
                    onClick={() => setSelectedTier('MATRIC_FSC')}
                    className={`cursor-pointer p-3.5 rounded-2xl border transition-all relative ${
                      selectedTier === 'MATRIC_FSC'
                        ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10 ring-2 ring-brand-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Class 9–12 Boards
                      </span>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        Rs. 499
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                      Matric & FSc Board Pass
                    </p>
                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span className="text-slate-500 line-through">Rs. 1,000</span>
                      <span className="text-emerald-600 font-bold">50% OFF</span>
                    </div>
                  </div>

                  {/* BS Semester Pass */}
                  <div
                    onClick={() => setSelectedTier('BS_SEMESTER')}
                    className={`cursor-pointer p-3.5 rounded-2xl border transition-all relative ${
                      selectedTier === 'BS_SEMESTER'
                        ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/10 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        BS University Pass
                      </span>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        Rs. 799
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                      BS Semester Pass (BSN / BS CS)
                    </p>
                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span className="text-slate-500 line-through">Rs. 1,999</span>
                      <span className="text-emerald-600 font-bold">60% OFF</span>
                    </div>
                  </div>

                  {/* Entry Test Pass */}
                  <div
                    onClick={() => setSelectedTier('ENTRY_TEST')}
                    className={`cursor-pointer p-3.5 rounded-2xl border transition-all relative ${
                      selectedTier === 'ENTRY_TEST'
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-500/10 ring-2 ring-amber-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        MDCAT / ECAT / NET
                      </span>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        Rs. 1,299
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                      Entry Tests Season Pass
                    </p>
                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span className="text-slate-500 line-through">Rs. 3,000</span>
                      <span className="text-emerald-600 font-bold">57% OFF</span>
                    </div>
                  </div>

                  {/* All-Access Pro Pass */}
                  <div
                    onClick={() => setSelectedTier('PRO_ALL_ACCESS')}
                    className={`cursor-pointer p-3.5 rounded-2xl border transition-all relative ${
                      selectedTier === 'PRO_ALL_ACCESS'
                        ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/10 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-white font-black text-[9px] uppercase tracking-wider shadow">
                      Best Value
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Full Catalog (1 Year)
                      </span>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        Rs. 2,499
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                      All-Access Pro Pass
                    </p>
                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span className="text-slate-500 line-through">Rs. 6,000</span>
                      <span className="text-emerald-600 font-bold">Unlocks All 8 Semesters</span>
                    </div>
                  </div>
                </div>

                {/* Sub-track toggle if BS Semester selected */}
                {selectedTier === 'BS_SEMESTER' && (
                  <div className="mt-3 p-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                      Select University Track:
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBsSubTrack('BSN')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                          bsSubTrack === 'BSN'
                            ? 'bg-bsn text-white shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        BS Nursing (UHS/Dow)
                      </button>
                      <button
                        type="button"
                        onClick={() => setBsSubTrack('BSCS')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                          bsSubTrack === 'BSCS'
                            ? 'bg-bscs text-white shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        BS CS (PU/FAST/NUST)
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {selectedTier === 'BS_SEMESTER' && (
                <label className="block text-sm font-medium">Semester included in this purchase
                  <select value={selectedSemester} onChange={e => setSelectedSemester(Number(e.target.value))} className="ml-3 p-2 border rounded-lg dark:bg-slate-900">
                    {Array.from({ length: 8 }, (_, i) => <option key={i + 1} value={i + 1}>Semester {i + 1}</option>)}
                  </select>
                  <p className="text-xs mt-2 text-slate-500">This pass covers the selected program and semester for 180 days. Changing your profile does not change this purchase.</p>
                </label>
              )}
              {/* 2. Merchant Payment Methods */}
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2.5">
                  2. Select Pakistani Payment Channel:
                </label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {['JazzCash', 'Easypaisa', 'Raast'].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setSelectedMethod(m)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all text-center ${
                        selectedMethod === m
                          ? 'bg-brand-500 text-white border-brand-500 shadow-md shadow-brand-500/20'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {/* Merchant Details Card */}
                <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-3">
                  {selectedMethod === 'JazzCash' && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Account Title:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{merchantTitle}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">JazzCash Mobile Number:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-brand-600 dark:text-brand-400 text-sm">{jazzcashNo}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(jazzcashRaw, 'jc')}
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500"
                            title="Copy Number"
                          >
                            {copiedKey === 'jc' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {selectedMethod === 'Easypaisa' && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Account Title:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{merchantTitle}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Easypaisa Mobile Number:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-brand-600 dark:text-brand-400 text-sm">{easypaisaNo}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(easypaisaRaw, 'ep')}
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500"
                            title="Copy Number"
                          >
                            {copiedKey === 'ep' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {selectedMethod === 'Raast' && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Account Title:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{merchantTitle} (SBP Raast)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Raast ID (Mobile):</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{raastId}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(raastId, 'raast_id')}
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500"
                          >
                            {copiedKey === 'raast_id' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Raast IBAN:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{raastIban}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(raastIban, 'iban')}
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500"
                          >
                            {copiedKey === 'iban' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500 inline mr-1 shrink-0" />
                    <span>Transfer exact amount of <strong className="text-emerald-600 dark:text-emerald-400">Rs. {currentPlan.price}</strong>. Copy the 11/12-digit TID from your SMS receipt.</span>
                  </div>
                </div>
              </div>

              {/* 3. Transaction ID & Sender Mobile Inputs */}
              <div className="space-y-4">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  3. Enter Transaction Proof:
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1 font-medium">
                      11/12-Digit Transaction ID (TID)*:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 028819482101"
                      value={tid}
                      onChange={(e) => setTid(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1 font-medium">
                      Sender Mobile Number*:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 03001234567"
                      value={senderMobile}
                      onChange={(e) => setSenderMobile(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-500 mb-1 font-medium">
                    Receipt Image URL or Cloud Link (Optional):
                  </label>
                  <input
                    type="url"
                    placeholder="https://imgur.com/your-receipt.png"
                    value={screenshotUrl}
                    onChange={(e) => setScreenshotUrl(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-2xl text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {!paymentEnabled && <p role="status" className="text-sm p-3 rounded-xl bg-amber-50 text-amber-900">This payment channel is not configured. Please do not transfer money. Free published lessons remain available.</p>}
              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !paymentEnabled}
                className="w-full py-3.5 px-4 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span>Submitting Verification Request...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit TID for {currentPlan.name} (Rs. {currentPlan.price})</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
