import React, { useState, useEffect } from 'react';
import { Pencil, X, Loader2 } from 'lucide-react';
import api from '@/api/axios';
import { toast } from '@/components/ui/Toaster';

const EDITABLE_POST_TYPES = [
  { value: 'question', label: 'Question' },
  { value: 'showdev', label: 'ShowDev' },
  { value: 'devtea', label: 'DevTea' },
  { value: 'discussion', label: 'Discussion' },
  { value: 'news', label: 'News' },
];

export function EditPostModal({ isOpen, onClose, post, onUpdated }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [postType, setPostType] = useState('question');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && post) {
      setTitle(post.title || '');
      setBody(post.body || '');
      setTagsInput(Array.isArray(post.tags) ? post.tags.join(', ') : '');
      setPostType(post.postType || 'question');
      setCodeSnippet(post.codeSnippet || '');
      setCodeLanguage(post.codeLanguage || 'javascript');
    }
  }, [isOpen, post]);

  if (!isOpen || !post) return null;

  const showPostTypeSelect = EDITABLE_POST_TYPES.some((t) => t.value === postType);
  const hasCodeField = post.mediaType === 'code' || Boolean(post.codeSnippet);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanTitle = title.trim();
    const cleanBody = body.trim();

    if (cleanTitle.length < 5 || cleanTitle.length > 150) {
      toast.error('Title must be between 5 and 150 characters');
      return;
    }
    if (cleanBody.length < 10) {
      toast.error('Body must be at least 10 characters');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, '').toLowerCase())
      .filter(Boolean)
      .slice(0, 5);

    const payload = {
      title: cleanTitle,
      body: cleanBody,
      tags: parsedTags,
    };

    if (showPostTypeSelect) {
      payload.postType = postType;
    }
    if (hasCodeField) {
      payload.codeSnippet = codeSnippet;
      payload.codeLanguage = codeLanguage;
    }

    setSubmitting(true);
    try {
      const res = await api.put(`/questions/${post._id}`, payload);
      toast.success('Post updated');
      onUpdated?.(res.data.question);
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in-50 duration-150"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200/70">
              <Pencil className="w-4 h-4" />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">Edit Post</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150}
              required
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Body (Markdown supported)</label>
            <textarea
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 font-mono leading-relaxed"
            />
          </div>

          {hasCodeField && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">Code Snippet</label>
                <input
                  type="text"
                  value={codeLanguage}
                  onChange={(e) => setCodeLanguage(e.target.value)}
                  placeholder="language"
                  className="px-2 py-1 text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-lg w-28"
                />
              </div>
              <textarea
                rows={4}
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-900 text-slate-100 border border-slate-700 rounded-xl focus:outline-none font-mono"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Tags <span className="font-normal text-slate-400">(comma separated, max 5)</span>
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="react, nodejs, mongodb"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary"
              />
            </div>

            {showPostTypeSelect && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Post Type</label>
                <select
                  value={postType}
                  onChange={(e) => setPostType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary cursor-pointer"
                >
                  {EDITABLE_POST_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
