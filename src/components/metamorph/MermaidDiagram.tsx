'use client';

import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import DOMPurify from 'dompurify';

mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' });

let idCounter = 0;

interface MermaidDiagramProps {
  definition: string;
  className?: string;
}

export default function MermaidDiagram({ definition, className }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!definition || !containerRef.current) return;
    const id = `mermaid-${++idCounter}`;
    setError(null);

    mermaid.render(id, definition)
      .then(({ svg }) => {
        if (containerRef.current) {
          const clean = DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } });
          containerRef.current.innerHTML = clean;
        }
      })
      .catch((err) => {
        setError(String(err?.message ?? err));
      });
  }, [definition]);

  if (error) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
        <p className="font-semibold">Diagram render error</p>
        <pre className="mt-1 text-xs whitespace-pre-wrap">{error}</pre>
        <pre className="mt-2 text-xs text-muted-foreground whitespace-pre-wrap">{definition}</pre>
      </div>
    );
  }

  return <div ref={containerRef} className={className} />;
}
