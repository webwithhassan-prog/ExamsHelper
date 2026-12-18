export const getFontSizeClass = (fontSize) => {
  switch (fontSize) {
    case 'compact':
      return 'font-compact';
    case 'large':
      return 'font-large';
    default:
      return 'font-comfort';
  }
};

export const getSurfaceClass = (surfaceTheme) => {
  switch (surfaceTheme) {
    case 'sepia':
      return 'bg-[#FBF8F1] border-[#E7E5E4] text-[#292524] dark:bg-[#1C1917] dark:border-[#292524] dark:text-[#F5F5F4]';
    case 'slate':
      return 'bg-[#0B0F19] border-[#1E293B] text-[#F1F5F9]';
    default:
      return 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100';
  }
};

// Auto-generated Table of Contents from notes headings
export const buildTableOfContents = (notesMarkdown) => {
  if (!notesMarkdown) return [];
  const lines = notesMarkdown.split('\n');
  const items = [];
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('## ')) {
      const title = trimmed.replace(/^##\s*/, '');
      items.push({
        level: 2,
        title,
        id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      });
    } else if (trimmed.startsWith('### ')) {
      const title = trimmed.replace(/^###\s*/, '');
      items.push({
        level: 3,
        title,
        id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      });
    }
  });
  return items;
};

// Live Calculated Reading Time
export const computeLiveReadTime = (notesMarkdown, estimatedReadTime) => {
  if (!notesMarkdown) return estimatedReadTime || '5 min read';
  const words = notesMarkdown.trim().split(/\s+/).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
};
