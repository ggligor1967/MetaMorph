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
    containerRef.current.innerHTML = '';

    mermaid.render(id, definition.trim())
      .then(({ svg }) => {
        if (containerRef.current) {
          const clean = DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } });
          containerRef.current.innerHTML = clean;
        }
      })
      .catch((err) => {
        console.error('Mermaid render failed:', err);
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
        setError('Diagram preview unavailable. Please continue with the generated blueprint details below.');
      });
  }, [definition]);

  if (error) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
        <p className="font-semibold">Diagram preview unavailable</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  return <div ref={containerRef} className={className} />;
}
