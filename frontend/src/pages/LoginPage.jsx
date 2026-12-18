import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Smartphone, Lock, AlertCircle, ArrowRight, ShieldAlert, KeyRound } from 'lucide-react';

export const LoginPage = () => {
  const { login, sessionAlert, clearSessionAlert } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    clearSessionAlert();

    if (!phone.trim() || !password.trim()) {
      setErrorMsg('Please enter both mobile number and password.');
      return;
    }

    try {
      setIsLoading(true);
      await login(phone.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Invalid login credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const autofill = (p, pwd) => {
    setPhone(p);
    setPassword(pwd);
    setErrorMsg(null);
    clearSessionAlert();
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white flex items-center justify-center mx-auto shadow-md shadow-brand-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            PrepVault PK Portal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sign in with your Pakistani registered mobile number
          </p>
        </div>

        {/* Security / Session Replaced Notice Banner */}
        {sessionAlert && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-600 dark:text-red-300 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
            <div className="space-y-1">
              <p className="font-bold">Single-Device Security Enforced</p>
              <p className="text-[11px] leading-relaxed">{sessionAlert}</p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Mobile Phone Number:
            </label>
            <div className="relative">
              <Smartphone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="03001234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Account Password:
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? <span>Authenticating Session...</span> : <span>Sign In & Bind Device</span>}
          </button>
        </form>

        {/* Demo fast-login: local development only. Never show credentials on a deployed site. */}
        {import.meta.env.DEV && <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
          <p className="text-[11px] font-semibold text-slate-500 text-center flex items-center justify-center gap-1">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Instant Demo Accounts:</span>
          </p>
          <div className="grid grid-cols-1 gap-1.5 text-left">
            <button
              type="button"
              onClick={() => autofill('03011112233', 'student123')}
              className="px-3 py-1.5 text-[11px] rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center justify-between hover:bg-emerald-100 transition"
            >
              <span>Ayesha Fatima (BSN Nursing)</span>
              <span className="font-mono text-[10px]">03011112233</span>
            </button>
            <button
              type="button"
              onClick={() => autofill('03022223344', 'student123')}
              className="px-3 py-1.5 text-[11px] rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 flex items-center justify-between hover:bg-blue-100 transition"
            >
              <span>Hamza Ali Khan (BS CS)</span>
              <span className="font-mono text-[10px]">03022223344</span>
            </button>
            <button
              type="button"
              onClick={() => autofill('03000000000', 'admin123')}
              className="px-3 py-1.5 text-[11px] rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-300 flex items-center justify-between hover:bg-purple-100 transition"
            >
              <span>Dr. Tariq Mahmood (Staff Admin)</span>
              <span className="font-mono text-[10px]">03000000000</span>
            </button>
          </div>
        </div>}

        {/* Footer */}
        <p className="text-center text-xs text-slate-500">
          New to PrepVault?{' '}
          <Link to="/register" className="font-bold text-brand-500 hover:underline">
            Register Student Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

