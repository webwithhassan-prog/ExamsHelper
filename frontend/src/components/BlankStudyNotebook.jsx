import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PenTool, Type, Eraser, Download, RotateCcw, Plus, Trash2 } from 'lucide-react';

const PAPER_STYLES = [
  {
    key: 'blank',
    label: 'Blank',
    lightStyle: { backgroundColor: '#ffffff' },
    darkStyle: { backgroundColor: '#0f172a' },
  },
  {
    key: 'lined',
    label: 'Ruled Lines',
    lightStyle: {
      backgroundColor: '#ffffff',
      backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #e2e8f0 27px, #e2e8f0 28px)',
      backgroundSize: '100% 28px',
    },
    darkStyle: {
      backgroundColor: '#0f172a',
      backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #1e293b 27px, #1e293b 28px)',
      backgroundSize: '100% 28px',
    },
  },
  {
    key: 'grid',
    label: 'Graph Grid',
    lightStyle: {
      backgroundColor: '#ffffff',
      backgroundImage: 'linear-gradient(#f1f5f9 1px, transparent 1px), linear-gradient(90deg, #f1f5f9 1px, transparent 1px)',
      backgroundSize: '24px 24px',
    },
    darkStyle: {
      backgroundColor: '#0f172a',
      backgroundImage: 'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)',
      backgroundSize: '24px 24px',
    },
  },
  {
    key: 'dot',
    label: 'Dot Grid',
    lightStyle: {
      backgroundColor: '#ffffff',
      backgroundImage: 'radial-gradient(circle, #cbd5e1 1.2px, transparent 1.2px)',
      backgroundSize: '20px 20px',
    },
    darkStyle: {
      backgroundColor: '#0f172a',
      backgroundImage: 'radial-gradient(circle, #334155 1.2px, transparent 1.2px)',
      backgroundSize: '20px 20px',
    },
  },
  {
    key: 'cornell',
    label: 'Cornell',
    lightStyle: {
      backgroundColor: '#ffffff',
      backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #e2e8f0 27px, #e2e8f0 28px), linear-gradient(90deg, transparent 160px, #fca5a5 160px, #fca5a5 161px, transparent 161px)',
      backgroundSize: '100% 28px, 100% 100%',
    },
    darkStyle: {
      backgroundColor: '#0f172a',
      backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #1e293b 27px, #1e293b 28px), linear-gradient(90deg, transparent 160px, #e11d48 160px, #e11d48 161px, transparent 161px)',
      backgroundSize: '100% 28px, 100% 100%',
    },
  },
];

const INK_COLORS = [
  { hex: '#1e293b', label: 'Dark Slate', border: 'border-slate-800' },
  { hex: '#2563eb', label: 'Royal Blue', border: 'border-blue-600' },
  { hex: '#16a34a', label: 'Emerald Green', border: 'border-emerald-600' },
  { hex: '#dc2626', label: 'Crimson Red', border: 'border-red-600' },
  { hex: '#f59e0b', label: 'Amber Highlighter', border: 'border-amber-500' },
  { hex: '#f8fafc', label: 'White Chalk', border: 'border-slate-300' },
];

const ERASER_SIZE = 22;

export default function BlankStudyNotebook({ unitId, mode = 'panel' }) {
  const pagesStorageKey = `prepvault_blank_pages_${unitId}`;
  const canvasStorageKey = `prepvault_blank_canvas_${unitId}`;

  const canvasRef = useRef(null);
  const [inputMode, setInputMode] = useState('draw'); // 'draw' | 'type'
  const [paperStyle, setPaperStyle] = useState('lined');
  const [inkColor, setInkColor] = useState('#2563eb');
  const [isErasing, setIsErasing] = useState(false);
  const [undoStack, setUndoStack] = useState([]);
  const [pages, setPages] = useState(['']);
  const [currentPage, setCurrentPage] = useState(0);

  const isDrawing = useRef(false);
  const lastPos = useRef(null);

  // Load saved typed pages
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(pagesStorageKey) || 'null');
      if (saved?.pages && Array.isArray(saved.pages)) {
        setPages(saved.pages);
      }
    } catch {}
  }, [pagesStorageKey]);

  // Save typed pages to localStorage
  const savePages = useCallback((updated) => {
    setPages(updated);
    try {
      localStorage.setItem(pagesStorageKey, JSON.stringify({ pages: updated }));
    } catch {}
  }, [pagesStorageKey]);

  // Restore canvas bitmap from localStorage
  const restoreCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const saved = localStorage.getItem(canvasStorageKey);
    if (saved) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = saved;
    }
  }, [canvasStorageKey]);

  // Restore canvas when entering draw mode
  useEffect(() => {
    if (inputMode === 'draw') {
      // Delay slightly for canvas DOM mount
      const t = setTimeout(() => {
        restoreCanvas();
      }, 50);
      return () => clearTimeout(t);
    }
  }, [inputMode, restoreCanvas]);

  // Persist current canvas bitmap to localStorage
  const persistCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      localStorage.setItem(canvasStorageKey, dataUrl);
    } catch {}
  }, [canvasStorageKey]);

  // Auto-save canvas on unmount or beforeunload
  useEffect(() => {
    return () => {
      persistCanvas();
    };
  }, [persistCanvas]);

  // Accurate mouse/touch coordinate calculation accounting for CSS scale, scroll & devicePixelRatio
  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches && e.touches.length > 0
      ? e.touches[0]
      : (e.changedTouches && e.changedTouches.length > 0 ? e.changedTouches[0] : null);
    const clientX = touch ? touch.clientX : e.clientX;
    const clientY = touch ? touch.clientY : e.clientY;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDraw = useCallback((e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e, canvas);
    isDrawing.current = true;
    lastPos.current = pos;

    // Save state for undo
    setUndoStack((prev) => [...prev.slice(-15), ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  }, []);

  const draw = useCallback((e) => {
    e.preventDefault();
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e, canvas);

    ctx.beginPath();
    if (isErasing) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = ERASER_SIZE;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = inkColor === '#f59e0b' ? 8 : 2.5; // Highlighter is wider
      if (inkColor === '#f59e0b') {
        ctx.globalAlpha = 0.45;
      } else {
        ctx.globalAlpha = 1.0;
      }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  }, [inkColor, isErasing]);

  const endDraw = useCallback(() => {
    if (isDrawing.current) {
      isDrawing.current = false;
      persistCanvas();
    }
  }, [persistCanvas]);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const last = undoStack[undoStack.length - 1];
    ctx.putImageData(last, 0, 0);
    setUndoStack((prev) => prev.slice(0, -1));
    persistCanvas();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setUndoStack([]);
    persistCanvas();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `prepvault-notes-unit-${unitId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const paperCfg = PAPER_STYLES.find((p) => p.key === paperStyle) || PAPER_STYLES[1];
  const containerH = mode === 'full' ? 'h-[620px]' : 'h-[calc(100vh-10rem)] min-h-[480px]';

  return (
    <div className={`flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm ${containerH}`}>
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-850/90 shrink-0">
        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800 p-0.5">
            <button
              onClick={() => {
                if (inputMode !== 'draw') {
                  setInputMode('draw');
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${
                inputMode === 'draw'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Draw</span>
            </button>
            <button
              onClick={() => {
                persistCanvas();
                setInputMode('type');
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${
                inputMode === 'type'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Type (Feynman)</span>
            </button>
          </div>

          {/* Paper Style Selector */}
          <select
            value={paperStyle}
            onChange={(e) => setPaperStyle(e.target.value)}
            className="text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            {PAPER_STYLES.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* Draw Controls */}
        {inputMode === 'draw' && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Color Palette */}
            <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              {INK_COLORS.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => {
                    setInkColor(c.hex);
                    setIsErasing(false);
                  }}
                  title={c.label}
                  style={{ backgroundColor: c.hex }}
                  className={`w-5 h-5 rounded-full border-2 transition ${
                    !isErasing && inkColor === c.hex
                      ? 'border-brand-500 scale-125 shadow-xs'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            {/* Eraser */}
            <button
              onClick={() => setIsErasing((e) => !e)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border transition ${
                isErasing
                  ? 'bg-rose-100 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
              }`}
              title="Eraser tool"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Erase</span>
            </button>

            {/* Undo */}
            <button
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="flex items-center gap-1 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition disabled:opacity-40"
              title="Undo stroke"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Clear */}
            <button
              onClick={handleClear}
              className="flex items-center gap-1 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
              title="Clear canvas"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>

            {/* Save PNG */}
            <button
              onClick={handleDownload}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition shadow-xs"
              title="Export as PNG image"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        )}

        {/* Type Controls */}
        {inputMode === 'type' && (
          <div className="flex items-center gap-1.5 ml-auto">
            {pages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx)}
                className={`w-6 h-6 rounded-lg text-xs font-mono font-bold border transition ${
                  currentPage === idx
                    ? 'bg-brand-600 border-brand-600 text-white shadow-xs'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              onClick={() => {
                const updated = [...pages, ''];
                savePages(updated);
                setCurrentPage(updated.length - 1);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-brand-600 text-white text-xs font-bold hover:bg-brand-500 transition shadow-xs"
              title="Add another register page"
            >
              <Plus className="w-3 h-3" />
              <span>Page</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Surface */}
      <div className="flex-1 relative overflow-hidden">
        {/* Draw Canvas */}
        <div
          className={`w-full h-full relative ${inputMode === 'draw' ? 'block' : 'hidden'}`}
          style={{
            ...(document.documentElement.classList.contains('dark') ? paperCfg.darkStyle : paperCfg.lightStyle),
          }}
        >
          <canvas
            ref={canvasRef}
            width={1200}
            height={800}
            style={{
              touchAction: 'none',
              cursor: isErasing ? 'cell' : 'crosshair',
              width: '100%',
              height: '100%',
            }}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />
        </div>

        {/* Type Feynman Register */}
        {inputMode === 'type' && (
          <div
            className="w-full h-full flex flex-col"
            style={{
              ...(document.documentElement.classList.contains('dark') ? paperCfg.darkStyle : paperCfg.lightStyle),
            }}
          >
            <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono text-center border-b border-slate-100 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/40">
              Feynman Blurt Mode • Page {currentPage + 1}: Explain this concept in your own words without looking at the notes
            </div>
            <textarea
              value={pages[currentPage] || ''}
              onChange={(e) => {
                const updated = [...pages];
                updated[currentPage] = e.target.value;
                savePages(updated);
              }}
              placeholder="Test yourself: type everything you recall about this topic (clinical actions, code logic, mechanisms, formulas)..."
              className="w-full flex-1 p-5 text-sm text-slate-800 dark:text-slate-200 bg-transparent resize-none focus:outline-none font-mono leading-7 placeholder:text-slate-400/60"
            />
          </div>
        )}
      </div>
    </div>
  );
}
