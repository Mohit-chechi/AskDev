import React from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { cn, formatRelativeTime, formatMetric } from '@/lib/utils';
import { AnswerPill } from '@/components/ui/AnswerPill';
import { TagChip } from '@/components/ui/TagChip';
import { Avatar } from '@/components/ui/Avatar';

export function QuestionCard({ question, onTagClick, className }) {
  if (!question) return null;

  const {
    slug,
    title,
    body,
    tags = [],
    voteScore = 0,
    answerCount = 0,
    acceptedAnswerId,
    isAccepted = false,
    viewCount,
    views = 0,
    createdAt,
  } = question;

  const author = question.author || question.authorId || {};

  // Clean body preview: strip markdown headers, backticks for clean 2-line snippet
  const bodyPreview = (body || '')
    .replace(/^#+\s+/gm, '')
    .replace(/```[\s\S]*?```/g, '[code snippet]')
    .replace(/`([^`]+)`/g, '$1')
    .slice(0, 160)
    .trim();

  return (
    <div
      data-testid="question-card"
      className={cn(
        'group relative bg-white border border-slate-200/80 rounded-2xl p-5 feed-card transition-all duration-200',
        className
      )}
    >
      <div className="flex flex-col sm:flex-row items-start gap-4">
        {/* Left Stats Block on Desktop / Top bar on Mobile */}
        <div className="flex sm:flex-col items-center sm:items-end gap-2.5 sm:min-w-[96px] shrink-0 text-right">
          {/* Answer Pill (Condition 2 live data logic) */}
          <AnswerPill
            acceptedAnswerId={acceptedAnswerId}
            answerCount={answerCount}
            isAccepted={isAccepted}
          />

          {/* Vote Metric */}
          <div className="flex items-center gap-1 font-mono text-xs font-semibold text-slate-700">
            <span className="tabular-nums font-bold text-slate-900">{formatMetric(voteScore)}</span>
            <span className="text-slate-400 font-normal">votes</span>
          </div>

          {/* Views Metric */}
          <div className="flex items-center gap-1 font-mono text-xs text-slate-400">
            <Eye className="w-3.5 h-3.5" />
            <span className="tabular-nums">{formatMetric(viewCount ?? views ?? 0)}</span>
          </div>
        </div>

        {/* Right / Main Content Block */}
        <div className="flex-1 min-w-0">
          <Link to={`/questions/${slug}`} className="block focus:outline-none">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
              {title}
            </h2>
          </Link>

          {bodyPreview && (
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {bodyPreview}
            </p>
          )}

          {/* Bottom Bar: Tags + Author Meta */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            {/* Tag List */}
            <div className="flex flex-wrap items-center gap-1.5">
              {tags.map((tag) => {
                const tagName = typeof tag === 'string' ? tag : tag.name || tag;
                return (
                  <TagChip
                    key={tagName}
                    tag={tagName}
                    onClick={(e) => {
                      e?.preventDefault?.();
                      e?.stopPropagation?.();
                      onTagClick?.(tagName);
                    }}
                  />
                );
              })}
            </div>

            {/* Author Profile + Timestamp */}
            <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
              <Link
                to={author?._id ? `/users/${author._id}` : '/profile'}
                className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors group/author"
              >
                <Avatar
                  src={author?.avatarUrl}
                  name={author?.name || 'Anonymous'}
                  size="sm"
                  className="ring-1 ring-slate-200 group-hover/author:ring-indigo-300"
                />
                <span className="font-medium text-slate-800 group-hover/author:text-indigo-600 transition-colors">
                  {author?.name || 'Anonymous'}
                </span>
              </Link>
              {author?.reputation !== undefined && (
                <span className="px-1.5 py-0.2 rounded-md bg-amber-50 text-amber-800 border border-amber-200/80 font-mono text-[10px] font-bold">
                  {formatMetric(author.reputation)}
                </span>
              )}
              <span className="text-slate-300">•</span>
              <span className="text-slate-400">
                posted {formatRelativeTime(createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
