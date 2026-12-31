'use client';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';

/** Renders text with $inline$ and $$block$$ LaTeX. Plain text parts are escaped by React. */
export default function MathText({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => text.split(/(\$\$[^$]+\$\$|\$[^$\n]+\$)/g), [text]);
  return (
    <span className={className} style={{ whiteSpace: 'pre-wrap' }}>
      {parts.map((p, i) => {
        const block = p.startsWith('$$') && p.endsWith('$$') && p.length > 4;
        const inline = !block && p.startsWith('$') && p.endsWith('$') && p.length > 2;
        if (!block && !inline) return <span key={i}>{p}</span>;
        try { return <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(block ? 2 : 1, block ? -2 : -1), { displayMode: block, throwOnError: false }) }} />; }
        catch { return <span key={i}>{p}</span>; }
      })}
    </span>
  );
}
