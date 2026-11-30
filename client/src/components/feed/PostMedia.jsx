import React, { useState, useEffect } from 'react';
import { Copy, Check, FileText, ExternalLink, CheckCircle2 } from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { cn, resolveMediaUrl } from '@/lib/utils';
import { toast } from '@/components/ui/Toaster';

export function CodeRenderer({ codeSnippet, codeLanguage, slug }) {
  const [copied, setCopied] = useState(false);

  if (!codeSnippet) return null;

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(codeSnippet);
    setCopied(true);
    toast.success('Code copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const filename = `${slug || 'snippet'}.${codeLanguage || 'js'}`;

  return (
    <div className="mt-3.5 rounded-xl bg-[#0b1329] border border-slate-800 overflow-hidden font-mono text-xs">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-slate-400">
        <span className="text-[11px] text-slate-300 font-medium truncate max-w-xs">{filename}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer text-[11px]"
          title="Copy snippet"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy Code'}</span>
        </button>
      </div>
      <div className="p-4 overflow-x-auto text-slate-200 max-h-96 leading-relaxed select-text">
        <pre>
          <code>{codeSnippet}</code>
        </pre>
      </div>
    </div>
  );
}

export function ImageRenderer({ mediaUrl, title }) {
  const src = resolveMediaUrl(mediaUrl);
  if (!src) return null;
  return (
    <div className="mt-3.5 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-h-[460px] flex items-center justify-center">
      <img
        src={src}
        alt={title}
        loading="lazy"
        className="w-full h-auto max-h-[460px] object-cover transition-transform duration-200 hover:scale-[1.01]"
      />
    </div>
  );
}

export function VideoRenderer({ mediaUrl }) {
  const src = resolveMediaUrl(mediaUrl);
  if (!src) return null;
  return (
    <div className="mt-3.5 rounded-xl overflow-hidden border border-slate-200 bg-slate-950 relative max-h-[460px]">
      <video
        src={src}
        controls
        playsInline
        preload="metadata"
        className="w-full h-auto max-h-[460px] object-contain mx-auto"
      />
    </div>
  );
}

export function GifRenderer({ mediaUrl, title }) {
  const src = resolveMediaUrl(mediaUrl);
  if (!src) return null;
  return (
    <div className="mt-3.5 rounded-xl overflow-hidden border border-slate-200 bg-slate-950 relative max-h-[460px] flex items-center justify-center">
      <span className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm text-white font-mono text-[10px] font-bold tracking-wider pointer-events-none shadow-sm">
        GIF
      </span>
      <img
        src={src}
        alt={title}
        loading="lazy"
        className="w-full h-auto max-h-[460px] object-cover"
      />
    </div>
  );
}

export function PollRenderer({
  questionId,
  pollOptions: initialOptions = [],
  userVotedOption: initialVotedOption = null,
  onPollUpdated,
}) {
  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const [options, setOptions] = useState(initialOptions);
  const [votedOption, setVotedOption] = useState(initialVotedOption);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    setOptions(initialOptions);
  }, [initialOptions]);

  useEffect(() => {
    setVotedOption(initialVotedOption ?? null);
  }, [initialVotedOption]);

  if (!options || options.length === 0) return null;

  const totalVotes = options.reduce((acc, opt) => acc + (opt.votes || 0), 0);

  const handleOptionVote = async (optionIndex) => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to vote in community polls.' });
      return;
    }
    if (votedOption !== null) {
      toast.info('You have already voted on this poll');
      return;
    }
    if (isVoting) return;

    setIsVoting(true);
    try {
      const res = await api.patch(`/questions/${questionId}/poll`, { optionIndex });
      setOptions(res.data.pollOptions);
      setVotedOption(res.data.userVotedOption);
      onPollUpdated?.(res.data.pollOptions, res.data.userVotedOption);
      toast.success('Vote recorded!');
    } catch (err) {
      if (err.response?.status === 409) {
        if (err.response.data?.pollOptions) setOptions(err.response.data.pollOptions);
        if (err.response.data?.userVotedOption !== undefined) setVotedOption(err.response.data.userVotedOption);
        toast.info(err.response.data?.error || 'You have already voted on this poll');
      } else {
        toast.error('Failed to submit poll vote');
      }
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="mt-3.5 rounded-xl bg-slate-50 border border-slate-200/90 p-4 space-y-2.5">
      <div className="space-y-2">
        {options.map((opt, idx) => {
          const votes = opt.votes || 0;
          const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
          const isChosen = votedOption === idx;

          return (
            <button
              key={opt._id || idx}
              type="button"
              disabled={isVoting}
              onClick={(e) => {
                e.stopPropagation();
                handleOptionVote(idx);
              }}
              className={cn(
                'w-full text-left relative overflow-hidden rounded-xl border p-3 flex items-center justify-between text-xs transition-all',
                isChosen
                  ? 'border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/20'
                  : votedOption !== null
                  ? 'border-slate-200 bg-white cursor-default'
                  : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50/80 cursor-pointer'
              )}
            >
              <div
                className={cn(
                  'absolute inset-y-0 left-0 border-r transition-all duration-500',
                  isChosen
                    ? 'bg-emerald-200/60 border-emerald-400'
                    : 'bg-emerald-100/70 border-emerald-300'
                )}
                style={{ width: `${pct}%` }}
              />

              <div className="relative z-10 flex items-center gap-2 pr-2 min-w-0">
                {isChosen && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                <span className={cn('font-medium truncate', isChosen ? 'text-emerald-950 font-semibold' : 'text-slate-800')}>
                  {opt.text}
                </span>
                {isChosen && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-1.5 py-0.2 rounded shrink-0">
                    Your choice
                  </span>
                )}
              </div>

              <div className="relative z-10 flex items-center gap-2 shrink-0 font-mono text-[11px] text-slate-600">
                <span>{votes} {votes === 1 ? 'vote' : 'votes'}</span>
                <span className={cn('font-bold min-w-[3ch] text-right', isChosen ? 'text-emerald-700' : 'text-emerald-600')}>
                  {pct}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
        <span>{votedOption !== null ? 'Vote registered' : 'Click an option to cast your vote'}</span>
        <span>{totalVotes} total {totalVotes === 1 ? 'vote' : 'votes'}</span>
      </div>
    </div>
  );
}

export function DocRenderer({ mediaUrl }) {
  const href = resolveMediaUrl(mediaUrl);
  if (!href) return null;
  const filename = href.split('/').pop() || 'document.pdf';

  return (
    <div className="mt-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-3 hover:bg-slate-100/80 transition-colors">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900 truncate">{filename}</div>
          <div className="text-[11px] text-slate-400 font-mono truncate">{href}</div>
        </div>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 text-emerald-700 text-xs font-semibold shadow-2xs hover:bg-emerald-50/50 transition-colors"
      >
        <span>Open</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}

/**
 * Shared post media renderer used across feed cards and post detail views.
 */
export function PostMedia({
  questionId,
  slug,
  title,
  mediaType = 'none',
  mediaUrl = '',
  codeSnippet = '',
  codeLanguage = '',
  pollOptions = [],
  userVotedOption = null,
  onPollUpdated,
}) {
  if (mediaType === 'code' || (mediaType === 'none' && codeSnippet)) {
    return <CodeRenderer codeSnippet={codeSnippet} codeLanguage={codeLanguage} slug={slug} />;
  }
  if (mediaType === 'image') {
    return <ImageRenderer mediaUrl={mediaUrl} title={title} />;
  }
  if (mediaType === 'video') {
    return <VideoRenderer mediaUrl={mediaUrl} />;
  }
  if (mediaType === 'gif') {
    return <GifRenderer mediaUrl={mediaUrl} title={title} />;
  }
  if (mediaType === 'poll') {
    return (
      <PollRenderer
        questionId={questionId}
        pollOptions={pollOptions}
        userVotedOption={userVotedOption}
        onPollUpdated={onPollUpdated}
      />
    );
  }
  if (mediaType === 'doc') {
    return <DocRenderer mediaUrl={mediaUrl} />;
  }
  return null;
}
