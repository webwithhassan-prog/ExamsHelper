import React, { useEffect, useId, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import DOMPurify from 'dompurify';
import 'katex/dist/katex.min.css';

let diagramQueue = Promise.resolve();
function Diagram({ source }) {
  const id = `diagram-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const [result, setResult] = useState({});
  useEffect(() => {
    let active = true;
    setResult({});
    diagramQueue = diagramQueue.catch(() => {}).then(async () => {
      try {
        // Reject embedded configuration and interactions in uploaded study material.
        if (source.length > 20000 || /%%\{|^---|^\s*click\s/im.test(source)) throw new Error('Unsupported diagram directive');
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', htmlLabels: false,
          flowchart: { htmlLabels: false }, suppressErrorRendering: true });
        const { svg } = await mermaid.render(id, source);
        if (active) setResult({ svg: DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } }) });
      } catch {
        if (active) setResult({ error: true });
      }
    });
    return () => { active = false; };
  }, [source, id]);
  return <div className="my-4 max-w-full overflow-x-auto rounded-xl border p-3" data-study-diagram>
    {result.svg ? <div role="img" aria-label="Study flow diagram" dangerouslySetInnerHTML={{ __html: result.svg }} />
      : result.error ? <p role="status">Diagram could not be drawn. Its text is available below.</p>
        : <p role="status">Drawing diagram…</p>}
    <details><summary className="cursor-pointer text-sm">Diagram text</summary><pre className="whitespace-pre-wrap break-words text-xs">{source}</pre></details>
  </div>;
}

export default function StudyMarkdown({ content = '', fontSizeClass = '', radarMode = false, recallBlur = false }) {
  return <div className={`study-markdown min-w-0 max-w-full leading-relaxed break-words ${fontSizeClass}`}>
    <ReactMarkdown skipHtml remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[[rehypeKatex, { trust: false, strict: 'ignore' }]]}
      components={{
        h1: ({ children }) => <h1 className="text-2xl font-bold my-5">{children}</h1>,
        h2: ({ children }) => <h2 id={String(children).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')} className="text-xl font-bold my-5 scroll-mt-36">{children}</h2>,
        h3: ({ children }) => <h3 className="text-lg font-bold my-4">{children}</h3>,
        p: ({ children }) => <p className="my-3">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-6 my-3">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-6 my-3">{children}</ol>,
        strong: ({ children }) => recallBlur ? <span tabIndex={0} className="blur-sm hover:blur-none focus:blur-none font-bold" title="Focus to reveal">{children}</span> : radarMode ? <mark>{children}</mark> : <strong>{children}</strong>,
        a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">{children}</a>,
        img: ({ alt }) => <span>{alt || 'Image'}</span>,
        table: ({ children }) => <div className="max-w-full overflow-x-auto my-4"><table className="min-w-full border-collapse text-sm">{children}</table></div>,
        th: ({ children }) => <th className="border p-3 text-left bg-slate-100 dark:bg-slate-800">{children}</th>,
        td: ({ children }) => <td className="border p-3 align-top">{children}</td>,
        blockquote: ({ children }) => <blockquote className="border-l-4 border-indigo-500 pl-4 my-4">{children}</blockquote>,
        pre: ({ children }) => <div className="max-w-full overflow-x-auto my-3">{children}</div>,
        code: ({ className, children }) => className === 'language-mermaid'
          ? <Diagram source={String(children).trim()} />
          : <code className={`${className || ''} whitespace-pre-wrap break-words`}>{children}</code>,
      }}>{content.replace(/<br\s*\/?\s*>/gi, ' · ')}</ReactMarkdown>
  </div>;
}
