import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

function CodeBlock({ children, className, ...props }) {
  const [copied, setCopied] = useState(false);
  const codeString = String(children).replace(/\n$/, '');
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code: ', err);
    }
  };

  const isInline = !match && !codeString.includes('\n');

  if (isInline) {
    return (
      <code
        className={cn(
          'px-1.5 py-0.5 rounded-md font-mono text-[0.8125rem] bg-slate-100 text-indigo-700 border border-slate-200/60 font-medium',
          className
        )}
        {...props}
      >
        {children}
      </code>
    );
  }

  return (
    <div className="relative group my-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shadow-md">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-950/80 border-b border-slate-800 text-[11px] font-mono text-slate-400">
        <span>{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors select-none"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[0.8125rem] leading-relaxed font-mono">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({ content = '', className }) {
  return (
    <div
      className={cn(
        'prose prose-slate max-w-none text-slate-700 text-sm leading-relaxed break-words',
        '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
        '[&_h1]:text-xl [&_h1]:font-bold [&_h1]:font-display [&_h1]:text-slate-900 [&_h1]:mt-5 [&_h1]:mb-2',
        '[&_h2]:text-lg [&_h2]:font-bold [&_h2]:font-display [&_h2]:text-slate-900 [&_h2]:mt-4 [&_h2]:mb-2',
        '[&_h3]:text-base [&_h3]:font-semibold [&_h3]:font-display [&_h3]:text-slate-900 [&_h3]:mt-3 [&_h3]:mb-1',
        '[&_p]:my-2.5 [&_p]:leading-relaxed',
        '[&_ul]:my-2 [&_ul]:pl-5 [&_ul]:list-disc [&_li]:my-0.5',
        '[&_ol]:my-2 [&_ol]:pl-5 [&_ol]:list-decimal [&_li]:my-0.5',
        '[&_blockquote]:border-l-4 [&_blockquote]:border-indigo-500 [&_blockquote]:bg-indigo-50/40 [&_blockquote]:py-1 [&_blockquote]:px-3 [&_blockquote]:rounded-r-lg [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:my-3',
        '[&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_table]:text-xs',
        '[&_th]:bg-slate-100 [&_th]:border [&_th]:border-slate-200 [&_th]:p-2 [&_th]:font-semibold [&_th]:text-left',
        '[&_td]:border [&_td]:border-slate-200 [&_td]:p-2',
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          code: CodeBlock,
          a: ({ node, href, children, ...props }) => {
            const isSafe = /^https?:\/\/|^\/|^#|^mailto:/i.test(href || '');
            return (
              <a
                href={isSafe ? href : '#'}
                target={isSafe && href?.startsWith('http') ? '_blank' : undefined}
                rel={isSafe && href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="text-primary hover:text-primary-hover underline font-medium cursor-pointer"
                {...props}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
