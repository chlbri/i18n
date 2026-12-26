import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import { cn } from '#/lib/cn';
import { tokenizeLine, type CodeLanguage } from '#/lib/highlight';

export interface CodeBlockProps {
  code: string;
  lang?: CodeLanguage;
  title?: string;
  className?: string;
  bodyClassName?: string;
  lineNumbers?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  wrap?: boolean;
}

export function CodeBlock({
  code,
  lang = 'ts',
  title,
  className,
  bodyClassName,
  lineNumbers = true,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  wrap = false,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, '').split('\n');
  const snippetName = title ?? `snippet.${lang === 'bash' ? 'sh' : lang}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div
      className={cn(
        'border-mono-line bg-mono-bg overflow-hidden rounded-md border-2 shadow-[5px_5px_0_#191a15]',
        className,
      )}
    >
      <div className='border-mono-line bg-mono-panel flex shrink-0 items-center justify-between gap-2 border-b-2 px-4 py-2'>
        <div className='flex min-w-0 items-center gap-2'>
          <span className='bg-mono-strawberry-light h-2.5 w-2.5 shrink-0 rotate-45' />
          <span className='bg-mono-yellow/85 h-2.5 w-2.5 shrink-0 rotate-45' />
          <span className='bg-mono-green/85 h-2.5 w-2.5 shrink-0 rotate-45' />
          <span className='text-mono-comment ml-2 truncate font-mono text-xs'>
            {snippetName}
          </span>
        </div>

        <button
          type='button'
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          className='border-mono-line bg-mono-bg text-mono-comment hover:border-mono-strawberry-light hover:text-mono-fg inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[11px] transition-colors'
        >
          {copied ? (
            <>
              <Check className='text-mono-green h-3 w-3' />
              <span className='text-mono-green'>{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className='h-3 w-3' />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      </div>

      <pre
        tabIndex={0}
        role='region'
        aria-label={snippetName}
        className={cn(
          'text-2xs overflow-y-auto overscroll-contain p-4 font-mono leading-relaxed md:text-xs',
          wrap ? 'overflow-x-hidden' : 'overflow-x-auto',
          bodyClassName,
        )}
      >
        <code className={cn(wrap && 'block min-w-0')}>
          {lines.map((line, i) => (
            <span key={i} className={cn('flex', wrap ? 'min-w-0' : 'min-w-max')}>
              {lineNumbers ? (
                <span className='text-mono-comment w-7 shrink-0 text-right select-none'>
                  {i + 1}
                </span>
              ) : null}
              <span
                className={cn(
                  wrap
                    ? 'min-w-0 flex-1 whitespace-pre-wrap break-words'
                    : 'whitespace-pre',
                  lineNumbers && 'pl-4',
                )}
              >
                {tokenizeLine(line, lang).map((token, j) => (
                  <span key={j} className={token.className}>
                    {token.text}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
