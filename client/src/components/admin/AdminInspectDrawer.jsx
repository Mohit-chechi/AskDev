import React, { useEffect, useState } from 'react';
import {
  X,
  Flag,
  Trash2,
  XCircle,
  MessageSquare,
  CheckCircle2,
  Loader2,
  User,
  Layers,
} from 'lucide-react';
import api from '@/api/axios';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { PostMedia } from '@/components/feed/PostMedia';
import { cn, formatRelativeTime } from '@/lib/utils';

export function AdminInspectDrawer({
  questionId,
  highlightAnswerId = null,
  refreshKey = 0,
  onClose,
  onRequestRemovePost,
  onDismissFlag,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!questionId) {
      setData(null);
      setError('');
      return;
    }

    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/admin/questions/${questionId}`)
      .then((res) => {
        if (active) setData(res.data || null);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.error || 'Could not load post details');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [questionId, refreshKey]);

  useEffect(() => {
    if (!questionId) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [questionId, onClose]);

  if (!questionId) return null;

  const q = data?.question;
  const answers = data?.answers || [];
  const comments = data?.comments || [];
  const flags = data?.flags || [];
  const pendingFlags = flags.filter((f) => f.status === 'pending');

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Content inspection">
      <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/90 flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700">
              Admin Inspection Drawer
            </span>
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
              {q?.title || 'Inspecting Post'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspection drawer"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="py-16 flex flex-col items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
              <span>Loading full thread context...</span>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          ) : q ? (
            <>
              {/* Author & Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <User className="w-4 h-4 text-slate-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 flex items-center gap-2 flex-wrap">
                      <span>{q.authorId?.name || 'Unknown'}</span>
                      {q.authorId?.isSuspended && (
                        <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 text-[10px] font-mono font-bold">
                          Suspended
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate">
                      {q.authorId?.email} · {q.authorId?.reputation ?? 1} rep
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 flex-wrap">
                  {q.communityId?.slug && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                      <Layers className="w-3 h-3" />
                      <span>r/{q.communityId.name || q.communityId.slug}</span>
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {q.postType || 'question'}
                  </span>
                  <span>{formatRelativeTime(q.createdAt)}</span>
                </div>
              </div>

              {/* Reports Attached to This Thread */}
              {flags.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                    <Flag className="w-3.5 h-3.5" />
                    <span>Associated Moderation Reports ({flags.length})</span>
                  </div>
                  <div className="space-y-2">
                    {flags.map((f) => (
                      <div
                        key={f._id}
                        className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/80 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="font-bold uppercase text-rose-700">{f.reason}</span>
                            <span className="text-slate-400">·</span>
                            <span className="uppercase font-semibold text-slate-700">{f.status}</span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500">by {f.reportedBy?.name || 'User'}</span>
                          </div>
                          {f.details && <p className="text-slate-700">&ldquo;{f.details}&rdquo;</p>}
                        </div>

                        {f.status === 'pending' && onDismissFlag && (
                          <button
                            type="button"
                            onClick={() => onDismissFlag(f._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Dismiss</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Full Body & Media */}
              <div className="space-y-3">
                <h4 className="font-display text-lg font-bold text-slate-900">{q.title}</h4>
                <div className="prose prose-sm max-w-none text-slate-700">
                  <MarkdownRenderer content={q.body} />
                </div>

                <PostMedia
                  questionId={q._id}
                  slug={q.slug}
                  title={q.title}
                  mediaType={q.mediaType}
                  mediaUrl={q.mediaUrl}
                  codeSnippet={q.codeSnippet}
                  codeLanguage={q.codeLanguage}
                  pollOptions={q.pollOptions}
                />

                {Array.isArray(q.tags) && q.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {q.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Answers */}
              <div className="space-y-2.5 pt-3 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Answers ({answers.length})</span>
                </div>
                {answers.length === 0 ? (
                  <p className="text-xs text-slate-400">No answers submitted.</p>
                ) : (
                  <div className="space-y-2.5">
                    {answers.map((ans) => (
                      <div
                        key={ans._id}
                        className={cn(
                          'p-3.5 rounded-xl border text-xs space-y-1.5',
                          String(ans._id) === String(highlightAnswerId)
                            ? 'bg-rose-50/70 border-rose-300'
                            : ans.isAccepted
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-slate-50 border-slate-200/80'
                        )}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                          <span className="font-semibold text-slate-800">{ans.authorId?.name || 'User'}</span>
                          <span>
                            {ans.isAccepted ? 'Accepted · ' : ''}
                            {ans.voteScore ?? 0} votes · {formatRelativeTime(ans.createdAt)}
                          </span>
                        </div>
                        <MarkdownRenderer content={ans.body} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Comments */}
              <div className="space-y-2 pt-3 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Top-Level Comments ({comments.length})</span>
                </div>
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-400">No comments on this post.</p>
                ) : (
                  <div className="space-y-2">
                    {comments.map((c) => (
                      <div key={c._id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                        <span className="font-semibold text-slate-800">{c.authorId?.name || 'User'}: </span>
                        <span className="text-slate-600">{c.body}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* Sticky Moderation Footer */}
        {q && (
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-mono text-slate-500">
              {pendingFlags.length} pending report{pendingFlags.length === 1 ? '' : 's'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onRequestRemovePost?.({ id: q._id, title: q.title })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Post</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default AdminInspectDrawer;
