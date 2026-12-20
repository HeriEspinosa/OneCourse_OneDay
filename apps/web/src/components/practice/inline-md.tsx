import { Fragment } from 'react';

/**
 * Markdown mínimo y seguro para enunciados: `código`, **negrita**, párrafos y listas.
 * Construye nodos React (nunca HTML en crudo).
 */
function inline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
      return (
        <code
          key={key}
          className="rounded-md bg-sun-soft px-1.5 py-0.5 font-mono text-[0.88em] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 3)
      return (
        <strong key={key} className="text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function InlineMd({ text, className }: { text: string; className?: string }) {
  return <span className={className}>{inline(text, 'i')}</span>;
}

export function BlockMd({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className={`space-y-3 ${className ?? ''}`}>
      {blocks.map((block, b) => {
        const lines = block.split('\n');
        if (lines.every((l) => /^\s*-\s+/.test(l))) {
          return (
            <ul key={b} className="list-disc space-y-1 pl-5">
              {lines.map((l, i) => (
                <li key={i}>{inline(l.replace(/^\s*-\s+/, ''), `${b}-${i}`)}</li>
              ))}
            </ul>
          );
        }
        return <p key={b}>{inline(lines.join(' '), String(b))}</p>;
      })}
    </div>
  );
}
