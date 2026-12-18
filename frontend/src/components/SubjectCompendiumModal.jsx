import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  Volume2,
  BookOpen,
  BookMarked,
  Calculator,
  Library,
  Sparkles,
  Check,
  Copy,
  Activity,
  Layers,
  ChevronRight,
  Info,
  Hash,
} from 'lucide-react';

export default function SubjectCompendiumModal({ isOpen, onClose, compendiumData, subjectName }) {
  const [activeTab, setActiveTab] = useState('glossary'); // 'glossary' | 'formulas' | 'textbook'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copiedId, setCopiedId] = useState(null);
  const [speakingTerm, setSpeakingTerm] = useState(null);

  const safeData = compendiumData || {};
  const subject_title = safeData.subject_name || safeData.subject_title || subjectName || 'Subject Compendium';
  const subject_code = safeData.subject_code || 'COMP';
  const track_slug = (safeData.track || safeData.track_slug || 'bsn').toLowerCase();
  const glossary_terms = safeData.glossary_terms || [];
  const master_formulas_and_ranges = safeData.master_formulas_and_ranges || [];
  const textbook_chapter_map = safeData.textbook_chapter_map || [];
  const total_glossary_terms = safeData.total_glossary_terms || glossary_terms.length;
  const total_formulas_and_ranges = safeData.total_formulas_and_ranges || master_formulas_and_ranges.length;

  // Audio pronunciation via Web Speech API
  const handlePronounce = (termText, vivaOneLiner) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setSpeakingTerm(termText);

    const utterance = new SpeechSynthesisUtterance(
      `${termText}. Viva definition: ${vivaOneLiner || ''}`
    );
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setSpeakingTerm(null);
    utterance.onerror = () => setSpeakingTerm(null);

    window.speechSynthesis.speak(utterance);
  };

  // Cleanup speech synthesis and handle Escape on close or unmount
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen, onClose]);

  const copyToClipboard = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Glossary categories
  const glossaryCategories = useMemo(() => {
    const set = new Set(['All']);
    glossary_terms.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set);
  }, [glossary_terms]);

  // Filtered glossary
  const filteredGlossary = useMemo(() => {
    return glossary_terms.filter((item) => {
      const matchesSearch =
        item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.viva_one_liner && item.viva_one_liner.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [glossary_terms, searchTerm, selectedCategory]);

  // Formula types
  const formulaTypes = ['All', 'Formula', 'Normal Range', 'Standard Constant'];

  // Filtered formulas
  const filteredFormulas = useMemo(() => {
    return master_formulas_and_ranges.filter((item) => {
      const formulaVal = item.formula_or_range || item.formula_or_value || '';
      const itemCat = item.category || item.item_type || 'Formula';
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        formulaVal.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.clinical_or_system_significance &&
          item.clinical_or_system_significance.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType =
        selectedCategory === 'All' ||
        itemCat.toLowerCase().replace(/_/g, ' ') === selectedCategory.toLowerCase().replace(/_/g, ' ');
      return matchesSearch && matchesType;
    });
  }, [master_formulas_and_ranges, searchTerm, selectedCategory]);

  if (!isOpen || !compendiumData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase tracking-wider font-mono">
                  {subject_code}
                </span>
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {track_slug.includes('cs') ? 'BS Computer Science' : 'BS Nursing'}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate max-w-md">
                {subject_title}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher & Search Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-white dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs sm:text-sm font-medium">
              <button
                onClick={() => {
                  setActiveTab('glossary');
                  setSelectedCategory('All');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'glossary'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>A-Z Glossary</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold">
                  {total_glossary_terms}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('formulas');
                  setSelectedCategory('All');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'formulas'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Calculator className="w-4 h-4" />
                <span>Formulas & Ranges</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-bold">
                  {total_formulas_and_ranges}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('textbook');
                  setSelectedCategory('All');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'textbook'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Library className="w-4 h-4" />
                <span>Prescribed Chapters</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-bold">
                  {textbook_chapter_map.length}
                </span>
              </button>
            </div>

            {/* Quick Search Input */}
            {activeTab !== 'textbook' && (
              <div className="relative flex-1 min-w-[220px] max-w-xs">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab === 'glossary' ? 'terms, definitions...' : 'formulas, ranges...'}`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sub-category Filter Badges */}
          {activeTab === 'glossary' && glossaryCategories.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <span className="text-slate-400 text-[11px] font-medium mr-1 flex items-center gap-1">
                <Layers className="w-3 h-3" /> Filter:
              </span>
              {glossaryCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'formulas' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <span className="text-slate-400 text-[11px] font-medium mr-1 flex items-center gap-1">
                <Activity className="w-3 h-3" /> Type:
              </span>
              {formulaTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedCategory(type)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition whitespace-nowrap ${
                    selectedCategory === type
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* TAB 1: GLOSSARY */}
          {activeTab === 'glossary' && (
            <div className="space-y-3">
              {filteredGlossary.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No glossary terms match your search filter.</p>
                </div>
              ) : (
                filteredGlossary.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-blue-300 dark:hover:border-blue-600/50 transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          {item.term}
                        </span>
                        {item.etymology_or_standard && (
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono">
                            {item.etymology_or_standard}
                          </span>
                        )}
                        {item.category && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">
                            {item.category}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => handlePronounce(item.term, item.viva_one_liner)}
                          className={`p-1.5 rounded-lg border text-xs transition flex items-center gap-1 ${
                            speakingTerm === item.term
                              ? 'bg-blue-600 text-white border-blue-600 animate-pulse'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                          title="Listen to pronunciation and viva answer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline text-[11px]">Pronounce</span>
                        </button>
                        <button
                          onClick={() =>
                            copyToClipboard(
                              `${item.term}: ${item.definition}\nViva Tip: ${item.viva_one_liner}`,
                              `term-${idx}`
                            )
                          }
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                          title="Copy term definition"
                        >
                          {copiedId === `term-${idx}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {item.definition}
                    </p>

                    {item.viva_one_liner && (
                      <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-semibold">Viva Examiner One-Liner: </strong>
                          <span>{item.viva_one_liner}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: FORMULAS & RANGES */}
          {activeTab === 'formulas' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredFormulas.length === 0 ? (
                <div className="col-span-2 text-center py-12 text-slate-400">
                  <Calculator className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No formulas or ranges match your criteria.</p>
                </div>
              ) : (
                filteredFormulas.map((item, idx) => {
                  const formulaVal = item.formula_or_range || item.formula_or_value || '';
                  const itemCat = item.category || item.item_type || 'Formula';
                  const itemUnits = item.units_or_notation || item.standard_units || '';

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-indigo-300 dark:hover:border-indigo-600/50 transition-all flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900 uppercase tracking-wider text-[10px]">
                            {itemCat.replace(/_/g, ' ')}
                          </span>
                          <button
                            onClick={() =>
                              copyToClipboard(
                                `${item.name}: ${formulaVal} (${itemUnits})\nSignificance: ${item.clinical_or_system_significance}`,
                                `formula-${idx}`
                              )
                            }
                            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            {copiedId === `formula-${idx}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                          {item.name}
                        </h3>

                        {/* Code/Formula Box */}
                        <div className="p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto select-all">
                          {formulaVal}
                        </div>

                        {itemUnits && (
                          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">Units / Notation:</span>
                            <span className="font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                              {itemUnits}
                            </span>
                          </div>
                        )}

                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.clinical_or_system_significance}
                        </p>
                      </div>

                      {item.typical_exam_question_context && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 text-[11px] text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{item.typical_exam_question_context}</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: PRESCRIBED CHAPTER MAP */}
          {activeTab === 'textbook' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
                <div>
                  <strong>Prescribed Textbook Syllabus Alignment: </strong>
                  Every study unit is cross-mapped to the exact chapter and page ranges of UHS, KMU, DUHS, PU, and HEC standard reference textbooks.
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="p-3 w-16 text-center">Unit</th>
                        <th className="p-3">Topic Title</th>
                        <th className="p-3">Prescribed Textbook & Edition</th>
                        <th className="p-3">Chapter / Pages</th>
                        <th className="p-3 text-center">Priority</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {textbook_chapter_map.map((item, idx) => (
                        <tr
                          key={idx}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                        >
                          <td className="p-3 text-center font-mono font-bold text-slate-500">
                            #{item.unit_number}
                          </td>
                          <td className="p-3 font-semibold text-slate-900 dark:text-white">
                            {item.unit_title}
                          </td>
                          <td className="p-3 text-slate-700 dark:text-slate-300">
                            {item.prescribed_textbook}
                          </td>
                          <td className="p-3 font-mono text-slate-600 dark:text-slate-400">
                            {item.chapter_and_pages}
                          </td>
                          <td className="p-3 text-center">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                item.reading_priority === 'Must Read'
                                  ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300'
                                  : item.reading_priority === 'High Yield'
                                  ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {item.reading_priority}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Curated for Pakistani University Term & Professional Licensing Exams</span>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 font-medium transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
