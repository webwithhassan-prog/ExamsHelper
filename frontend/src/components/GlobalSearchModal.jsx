import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { catalogAPI } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import {
  Search, X, BookOpen, Layers, Sparkles, ArrowRight,
  CornerDownLeft, Cpu, Droplets, Zap, RotateCcw, Moon, Sun, Calculator
} from 'lucide-react';

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const powerCommands = [
    {
      id: 'kmap',
      title: "Open 4-Variable K-Map & 2's Complement Solver",
      subtitle: "Instant SOP boolean reduction and 8-bit overflow calculator",
      icon: Cpu,
      badge: "BS CS",
      action: () => {
        onClose();
        window.dispatchEvent(new CustomEvent('prepvault-open-pocket-tools', { detail: { initialTab: 'kmap' } }));
      }
    },
    {
      id: 'abg',
      title: "Open easy study calculators",
      subtitle: "Marks, GPA, weighted aggregate and classroom infusion arithmetic",
      icon: Droplets,
      badge: "BSN",
      action: () => {
        onClose();
        window.dispatchEvent(new CustomEvent('prepvault-open-pocket-tools', { detail: { initialTab: 'quick' } }));
      }
    },
    {
      id: 'focus_mcq',
      title: "Start 1-by-1 Focus MCQ Session",
      subtitle: "Immersive single-question practice with keyboard shortcuts (A/B/C/D)",
      icon: Zap,
      badge: "Simulator",
      action: () => {
        onClose();
        navigate('/simulator?mode=tutor');
      }
    },
    {
      id: 'mistakes',
      title: "Open Mistake Sniper Notebook",
      subtitle: "Review your saved incorrect answers with Roman Urdu explanations",
      icon: RotateCcw,
      badge: "Retention",
      action: () => {
        onClose();
        navigate('/simulator?mode=mistakes');
      }
    },
    {
      id: 'theme',
      title: `Toggle ${isDark ? 'Light' : 'Dark'} Mode Theme`,
      subtitle: "Switch between clean paper white and high-contrast dark mode",
      icon: isDark ? Sun : Moon,
      badge: "Surface",
      action: () => {
        toggleTheme();
      }
    }
  ];

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsLoading(true);
        const res = await catalogAPI.search(query.trim());
        setResults(res.data);
        setSelectedIndex(0);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  // Keyboard navigation (Up, Down, Enter, Escape)
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    }
  };

  const handleSelect = (item) => {
    onClose();
    navigate(item.url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        className="w-full max-w-2xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-surface-darkborder gap-3">
          <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search subjects, 8 semesters, solved past papers, or K-Maps (Ctrl+K)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-sm bg-transparent border-none outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
            ESC to close
          </span>
        </div>

        {/* Search Results List */}
        <div className="max-h-96 overflow-y-auto p-2">
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <span>Searching across Pakistani curriculum...</span>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1">
              {results.map((item, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition text-xs ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          item.type === 'unit'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-indigo-100 text-brand-600 dark:bg-indigo-950 dark:text-brand-300'
                        }`}
                      >
                        {item.type === 'unit' ? (
                          <BookOpen className="w-3.5 h-3.5" />
                        ) : (
                          <Layers className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {item.tag}
                      </span>
                      {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-brand-500" />}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : query.trim() ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No results found for "<span className="font-semibold text-slate-700 dark:text-slate-300">{query}</span>".
            </div>
          ) : (
            <div className="space-y-4 p-2">
              {/* Quick-Launch Power Commands */}
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-2 pb-1.5 block">
                  Quick-Launch Power Commands
                </span>
                <div className="space-y-1">
                  {powerCommands.map((cmd) => {
                    const Icon = cmd.icon;
                    return (
                      <div
                        key={cmd.id}
                        onClick={cmd.action}
                        className="flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              {cmd.title}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {cmd.subtitle}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {cmd.badge}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Suggested Search Tags */}
              <div className="p-4 text-center text-xs text-slate-400 space-y-2 border-t border-slate-100 dark:border-slate-800/80">
                <Sparkles className="w-4 h-4 mx-auto text-brand-500 opacity-60" />
                <p>Search across 8 Semesters of BSN &amp; CS, past papers, or K-Maps:</p>
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {['Anatomy', 'K-Maps', 'MDCAT Biology', 'Cardiac Cycle', 'DSA Big-O'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setQuery(tag)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-medium"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;

