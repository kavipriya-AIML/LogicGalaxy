import React, { useRef } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  language: 'python' | 'sql' | 'javascript';
  activeLine?: number | null;
  readOnly?: boolean;
  onRunShortcut?: () => void;
  minHeight?: string;
}

export function CodeEditor({
  value,
  onChange,
  language,
  activeLine = null,
  readOnly = false,
  onRunShortcut,
  minHeight = '240px',
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lines = value.split('\n');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onRunShortcut) {
      e.preventDefault();
      onRunShortcut();
      return;
    }
    if (e.key === 'Tab' && !readOnly) {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = value.slice(0, start) + '    ' + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 4;
          textareaRef.current.selectionEnd = start + 4;
        }
      });
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700/70 bg-[#05091a] font-mono text-sm">
      <div className="flex items-center justify-between border-b border-slate-800 bg-space-900/80 px-3 py-1.5 text-[11px] text-slate-400">
        <span className="uppercase tracking-wider text-cyan-300">{language}</span>
        <span>Tab = 4 spaces · Ctrl+Enter = Run</span>
      </div>
      <div className="relative flex overflow-auto" style={{ minHeight }}>
        {/* Line numbers */}
        <div
          aria-hidden="true"
          className="select-none border-r border-slate-800/80 bg-space-950/70 py-3 pl-3 pr-2.5 text-right text-xs leading-6 text-slate-500"
        >
          {lines.map((_, idx) => {
            const lineNo = idx + 1;
            const isHighlighted = activeLine === lineNo;
            return (
              <div
                key={lineNo}
                className={isHighlighted ? 'rounded bg-cyan-500/25 px-1 font-bold text-cyan-300' : ''}
              >
                {lineNo}
              </div>
            );
          })}
        </div>

        {/* Highlight line backdrop + textarea */}
        <div className="relative flex-1">
          {activeLine !== null && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 bg-cyan-500/15 border-l-2 border-cyan-400"
              style={{
                top: `${12 + (activeLine - 1) * 24}px`,
                height: '24px',
              }}
            />
          )}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            readOnly={readOnly}
            spellCheck={false}
            aria-label={`${language} code editor`}
            className="relative z-10 h-full w-full resize-none bg-transparent p-3 font-mono text-[13px] leading-6 text-slate-100 focus:outline-none"
            style={{ minHeight }}
          />
        </div>
      </div>
    </div>
  );
}
