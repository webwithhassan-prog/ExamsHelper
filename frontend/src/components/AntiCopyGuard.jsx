import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, EyeOff } from 'lucide-react';

const isInputElement = (target) => {
  if (!target) return false;
  const tag = target.tagName ? target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (target.getAttribute && target.getAttribute('contenteditable') === 'true') return true;
  if (typeof target.closest === 'function') {
    return !!target.closest('input, textarea, select, [contenteditable="true"]');
  }
  return false;
};

/**
 * AntiCopyGuard: Production-Grade Anti-Piracy Guard
 * - Prevents copy, cut, contextmenu, drag, devtool shortcuts on proprietary notes
 * - Never blocks typing, selecting, or pasting inside inputs, textareas, or contenteditable fields
 * - Renders dynamic diagonal watermarks with Student Name, Phone, and User ID
 * - MutationObserver detects DevTools element deletion or attribute hiding
 * - Window blur detection obscures screen when switching applications or snipping
 */
export const AntiCopyGuard = ({ children, isProtected = true, allowPrint = false }) => {
  const { user } = useAuth();
  const [isWindowBlurred, setIsWindowBlurred] = useState(false);
  const [isTampered, setIsTampered] = useState(false);
  const [warningToast, setWarningToast] = useState(null);
  
  const watermarkContainerRef = useRef(null);
  const toastTimeoutRef = useRef(null);

  const showSecurityNotice = (msg) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setWarningToast(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setWarningToast(null);
    }, 2500);
  };

  useEffect(() => {
    if (!isProtected) return;

    // 1. Prevent context menu (right click) on proprietary reading content
    const handleContextMenu = (e) => {
      if (isInputElement(e.target)) return;
      e.preventDefault();
      showSecurityNotice('Right-click is disabled to protect proprietary exam material.');
    };

    // 2. Prevent copy, cut, drag on reading text while preserving inputs
    const handleCopy = (e) => {
      if (isInputElement(e.target)) return;
      e.preventDefault();
      showSecurityNotice('Text copying is restricted under PrepVault Anti-Piracy policy.');
    };

    const handleCut = (e) => {
      if (isInputElement(e.target)) return;
      e.preventDefault();
      showSecurityNotice('Clipboard operations are restricted.');
    };

    const handleDragStart = (e) => {
      if (isInputElement(e.target)) return;
      e.preventDefault();
    };

    // 3. Block common keyboard shortcuts outside inputs
    const handleKeyDown = (e) => {
      if (isInputElement(e.target)) {
        // Allow all typing, editing, copy, cut, paste, and select inside inputs and textareas
        return;
      }
      const isPrintAllowed = allowPrint || window.__prepvault_allow_print;
      if (
        (e.ctrlKey && ['c', 'u', 's', 'a'].includes(e.key.toLowerCase())) ||
        (e.metaKey && ['c', 'u', 's', 'a'].includes(e.key.toLowerCase())) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p' && !isPrintAllowed) ||
        (e.key === 'PrintScreen' && !isPrintAllowed) ||
        e.key === 'F12'
      ) {
        e.preventDefault();
        showSecurityNotice('Protected academic document. Printing and key shortcuts are disabled.');
      }
    };

    // 4. Window blur and focus handlers (for Alt-Tab and Screen Snipping detection)
    const handleWindowBlur = () => {
      if (allowPrint || window.__prepvault_allow_print) return;
      setIsWindowBlurred(true);
    };

    const handleWindowFocus = () => {
      setIsWindowBlurred(false);
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('copy', handleCopy);
    window.addEventListener('cut', handleCut);
    window.addEventListener('dragstart', handleDragStart);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    // 5. MutationObserver: Detect if DevTools tries to remove, hide, or alter the watermark
    let observer;
    if (watermarkContainerRef.current) {
      observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          // Check if watermark node was removed or its styles tampered with
          if (mutation.type === 'childList' && mutation.removedNodes.length > 0) {
            for (const node of mutation.removedNodes) {
              if (node.id === 'prepvault-watermark-grid') {
                setIsTampered(true);
              }
            }
          }
          if (mutation.type === 'attributes') {
            const target = mutation.target;
            if (target.id === 'prepvault-watermark-grid') {
              const style = window.getComputedStyle(target);
              if (
                style.display === 'none' ||
                style.visibility === 'hidden' ||
                parseFloat(style.opacity) < 0.02
              ) {
                setIsTampered(true);
              }
            }
          }
        }
      });

      observer.observe(watermarkContainerRef.current, {
        attributes: true,
        childList: true,
        subtree: true,
      });
    }

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('copy', handleCopy);
      window.removeEventListener('cut', handleCut);
      window.removeEventListener('dragstart', handleDragStart);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      if (observer) observer.disconnect();
    };
  }, [isProtected]);

  // Watermark text composed of Student Name, Phone, and User ID
  const watermarkText = user
    ? `${user.full_name} • ${user.phone_number} • ID: PV-${user.id}`
    : 'PrepVault PK • Verified Academic Portal';

  // Generate repeated watermark tiles with generous breathing room
  const watermarkTiles = Array.from({ length: 12 });

  return (
    <div
      ref={watermarkContainerRef}
      className={`relative ${isProtected ? 'select-none' : ''}`}
    >
      {/* Dynamic Watermark Overlay with Subdued Opacity and High Spacing */}
      {isProtected && (
        <div
          id="prepvault-watermark-grid"
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none grid grid-cols-2 md:grid-cols-3 gap-x-24 gap-y-40 p-10 opacity-[0.025] dark:opacity-[0.035]"
          aria-hidden="true"
        >
          {watermarkTiles.map((_, idx) => (
            <div
              key={idx}
              className="transform -rotate-12 flex flex-col items-center justify-center text-center font-mono text-[11px] font-semibold tracking-wider text-slate-900 dark:text-slate-100"
            >
              <span>{watermarkText}</span>
              <span className="text-[9px] opacity-60">CONFIDENTIAL & LICENSED USE ONLY</span>
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div
        className={`transition-all duration-200 ${
          isWindowBlurred || isTampered ? 'filter blur-xl pointer-events-none opacity-40' : ''
        }`}
      >
        {children}
      </div>

      {/* Screen Snipping / Alt-Tab Inactive Window Shield */}
      {isProtected && isWindowBlurred && !isTampered && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md">
          <div className="flex flex-col items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-2xl max-w-sm text-center">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 rounded-full text-brand-500">
              <EyeOff className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Content Shield Active</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Content is temporarily obscured while this window is inactive or screen capturing. Click back onto PrepVault to resume reading.
            </p>
          </div>
        </div>
      )}

      {/* DevTools Tamper Lockout Alert */}
      {isTampered && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/80 backdrop-blur-lg">
          <div className="flex flex-col items-center gap-4 bg-white dark:bg-slate-900 border-2 border-red-500 p-8 rounded-2xl shadow-2xl max-w-md text-center">
            <div className="p-4 bg-red-100 dark:bg-red-950 rounded-full text-red-600">
              <ShieldAlert className="w-10 h-10" />
            </div>
            <h2 className="font-bold text-xl text-red-600 dark:text-red-400">Security Tamper Detected</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              The watermark element has been modified or removed in DevTools. Under PrepVault PK Academic Anti-Piracy Policy, access has been restricted.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium text-sm rounded-lg transition-colors"
            >
              Reload Page & Re-authenticate
            </button>
          </div>
        </div>
      )}

      {/* Floating Warning Toast */}
      {warningToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-medium border border-slate-700 animate-bounce">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>{warningToast}</span>
        </div>
      )}
    </div>
  );
};

export default AntiCopyGuard;

