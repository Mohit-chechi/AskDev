import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Lightbulb,
  X,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Code2,
  Terminal,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Eye,
  Edit3,
  Sparkles,
  Send,
  ShieldCheck,
  Tag as TagIcon,
  ChevronRight,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { Button } from '@/components/ui/Button';
import { TagChip } from '@/components/ui/TagChip';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { toast } from '@/components/ui/Toaster';
import { cn } from '@/lib/utils';

export function AskQuestion() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [availableTags, setAvailableTags] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState('');

  const [activeTab, setActiveTab] = useState('write'); // 'write' | 'preview'
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Fetch popular tags & communities
  useEffect(() => {
    async function loadFormData() {
      try {
        const [tagsRes, commRes] = await Promise.all([
          api.get('/tags'),
          api.get('/communities'),
        ]);
        if (tagsRes.data?.tags) {
          setAvailableTags(tagsRes.data.tags);
        }
        if (Array.isArray(commRes.data?.communities)) {
          setCommunities(commRes.data.communities);
          const preselect = (searchParams.get('community') || '').trim().toLowerCase();
          if (preselect) {
            const match = commRes.data.communities.find(
              (c) => c.slug?.toLowerCase() === preselect || String(c._id) === preselect
            );
            if (match) {
              setSelectedCommunityId(match._id);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load ask form suggestions:', err);
      }
    }
    loadFormData();
  }, [searchParams]);

  // Tag manipulation
  const handleAddTag = (rawTag) => {
    const cleaned = rawTag.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!cleaned) return;
    if (tags.length >= 5) {
      toast.error('Maximum 5 tags allowed per question');
      return;
    }
    if (tags.includes(cleaned)) {
      return;
    }
    setTags([...tags, cleaned]);
    setTagInput('');
    setErrors((prev) => ({ ...prev, tags: null }));
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(tagInput);
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      e.preventDefault();
      handleRemoveTag(tags[tags.length - 1]);
    }
  };

  // Syntax insertion helper for markdown toolbar
  const insertSyntax = (before, after = '') => {
    const textarea = document.getElementById('question-body-editor');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = body.substring(start, end);
    const replacement = before + selected + after;

    const nextBody = body.substring(0, start) + replacement + body.substring(end);
    setBody(nextBody);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      );
    }, 0);
  };

  // Client validation
  const validateForm = () => {
    const nextErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Title is required';
    } else if (title.trim().length < 15) {
      nextErrors.title = `Title must be at least 15 characters (currently ${title.trim().length})`;
    } else if (title.trim().length > 150) {
      nextErrors.title = 'Title must be 150 characters or less';
    }

    if (!body.trim()) {
      nextErrors.body = 'Problem description is required';
    } else if (body.trim().length < 30) {
      nextErrors.body = `Description must be at least 30 characters (currently ${body.trim().length})`;
    }

    if (tags.length === 0) {
      nextErrors.tags = 'Please add at least 1 tag';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Submission handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in before publishing your question.' });
      return;
    }
    if (!validateForm()) {
      toast.error('Please resolve the errors highlighted below');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/questions', {
        title: title.trim(),
        body: body.trim(),
        tags,
        communityId: selectedCommunityId || null,
      });

      toast.success('Question published successfully!');
      const newQuestion = res.data.question;
      navigate(`/questions/${newQuestion.slug}`);
    } catch (err) {
      console.error('Failed to publish question:', err);
      const serverMsg = err.response?.data?.error || err.response?.data?.message || 'Failed to submit question';
      toast.error(serverMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const titleLen = title.length;
  const isTitleOptimal = titleLen >= 40 && titleLen <= 100;
  const isTitleValid = titleLen >= 15 && titleLen <= 150;
  const bodyLen = body.length;
  const isBodyValid = bodyLen >= 30;

  return (
    <div className="max-w-7xl mx-auto w-full pb-16">
      {/* Top Editorial Header & Guidelines Pill */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50/80 border border-indigo-200/50 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse" />
              DevQuery Editor
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              Ask a public question
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Reach thousands of engineers worldwide. Be clear, reproducible, and include minimal working snippets.
            </p>
          </div>

          <div className="flex items-center gap-2 text-slate-700 text-xs font-medium bg-white px-3.5 py-2 rounded-full border border-slate-200/80 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Community Guidelines Enforced</span>
          </div>
        </div>

        {/* Sign-in reminder for guests */}
        {!user && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900">
            <span>You need to be signed in before publishing a post.</span>
            <button
              type="button"
              onClick={() => openAuthModal({ mode: 'login', reason: 'Sign in to publish your question.' })}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition cursor-pointer"
            >
              Sign In
            </button>
          </div>
        )}

        {/* Informational Banner with Lightbulb Icon */}
        {!bannerDismissed && (
          <div className="flex items-start gap-3.5 bg-gradient-to-r from-indigo-50/90 via-purple-50/50 to-white text-slate-800 p-4 sm:p-5 rounded-2xl border border-indigo-100/90 shadow-2xs relative overflow-hidden">
            <div className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-xl shrink-0 flex items-center justify-center shadow-xs shadow-indigo-600/30">
              <Lightbulb className="w-5 h-5 text-amber-300" />
            </div>
            <div className="flex-1 text-xs sm:text-sm leading-relaxed">
              <span className="font-semibold text-slate-900">
                Writing a good question helps you get better answers faster.
              </span>
              <p className="text-slate-600 mt-0.5 text-xs">
                Include minimal reproducible code, describe exact error codes, and define what you expected to happen versus actual runtime observations.
              </p>
            </div>
            <button
              type="button"
              aria-label="Dismiss banner"
              onClick={() => setBannerDismissed(true)}
              className="text-slate-400 hover:text-slate-700 shrink-0 p-1 rounded-lg hover:bg-white/80 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Main Grid: Form (8 cols) + Guidance Sidebar (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Section 1: Title Input */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <label
                  htmlFor="question-title"
                  className="font-display text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5"
                >
                  <span>Title</span>
                  <span className="text-rose-500 font-semibold">*</span>
                </label>
                <span className="font-mono text-xs text-slate-400">
                  {titleLen} / 150 characters
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Be specific — imagine asking another developer in an engineering code review
              </p>

              <div className="relative">
                <input
                  id="question-title"
                  type="text"
                  maxLength={150}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: null }));
                  }}
                  placeholder="e.g., How to handle race conditions in React Server Actions with optimistic UI updates"
                  className={cn(
                    'w-full px-4 py-3 bg-slate-50/80 hover:bg-slate-50 focus:bg-white text-slate-900 font-medium text-sm rounded-xl border focus:outline-none focus:ring-4 transition-all shadow-2xs placeholder:text-slate-400',
                    errors.title
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10'
                      : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-500/10'
                  )}
                />
              </div>

              {errors.title && (
                <p className="mt-2 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.title}</span>
                </p>
              )}

              {/* Progress & Optimal Length Bar */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-300',
                        isTitleOptimal
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                          : isTitleValid
                          ? 'bg-indigo-500'
                          : 'bg-amber-400'
                      )}
                      style={{ width: `${Math.min(100, (titleLen / 100) * 100)}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 text-xs font-medium',
                      isTitleOptimal
                        ? 'text-emerald-600'
                        : isTitleValid
                        ? 'text-indigo-600'
                        : 'text-slate-400'
                    )}
                  >
                    {isTitleOptimal ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Optimal length & clarity</span>
                      </>
                    ) : isTitleValid ? (
                      <span>Valid length (15+ chars)</span>
                    ) : (
                      <span>Min 15 chars required</span>
                    )}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">Suggested: 40–100 chars</span>
              </div>
            </div>

            {/* Section 2: Problem Details Body Editor */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
              <div className="flex items-baseline justify-between mb-1">
                <label
                  htmlFor="question-body-editor"
                  className="font-display text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5"
                >
                  <span>What are the details of your problem?</span>
                  <span className="text-rose-500 font-semibold">*</span>
                </label>
                <span
                  className={cn(
                    'font-mono text-xs',
                    isBodyValid ? 'text-emerald-600' : 'text-slate-400'
                  )}
                >
                  {bodyLen} chars {isBodyValid ? '✓' : '(Min 30 chars)'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Introduce the problem, expand on the title, and include logs, snippets, and attempted solutions.
              </p>

              {/* Editor Shell */}
              <div
                className={cn(
                  'rounded-xl border overflow-hidden bg-slate-50/50 transition-all shadow-2xs',
                  errors.body
                    ? 'border-rose-300'
                    : 'border-slate-200/90 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10'
                )}
              >
                {/* Tabs & Markdown Flair */}
                <div className="bg-white px-4 pt-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-6">
                    <button
                      type="button"
                      onClick={() => setActiveTab('write')}
                      className={cn(
                        'text-xs sm:text-sm font-semibold pb-2.5 relative flex items-center gap-1.5 transition-colors',
                        activeTab === 'write'
                          ? 'text-indigo-600'
                          : 'text-slate-500 hover:text-slate-900'
                      )}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Write</span>
                      {activeTab === 'write' && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('preview')}
                      className={cn(
                        'text-xs sm:text-sm font-semibold pb-2.5 relative flex items-center gap-1.5 transition-colors',
                        activeTab === 'preview'
                          ? 'text-indigo-600'
                          : 'text-slate-500 hover:text-slate-900'
                      )}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                      {activeTab === 'preview' && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1 text-slate-400 text-xs font-medium pb-2">
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Markdown supported</span>
                  </div>
                </div>

                {/* Toolbar */}
                {activeTab === 'write' && (
                  <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200/80 flex flex-wrap items-center gap-1 text-xs">
                    <button
                      type="button"
                      onClick={() => insertSyntax('**', '**')}
                      title="Bold (**text**)"
                      className="px-2 py-1 rounded hover:bg-white hover:shadow-2xs text-slate-700 font-bold"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSyntax('*', '*')}
                      title="Italic (*text*)"
                      className="px-2 py-1 rounded hover:bg-white hover:shadow-2xs text-slate-700 italic"
                    >
                      I
                    </button>
                    <div className="w-px h-3.5 bg-slate-300 mx-1" />
                    <button
                      type="button"
                      onClick={() => insertSyntax('`', '`')}
                      title="Inline Code (`code`)"
                      className="px-2 py-1 rounded hover:bg-white hover:shadow-2xs text-slate-700 font-mono text-[11px]"
                    >
                      &lt;/&gt;
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSyntax('\n```javascript\n// reproducible code here\n', '\n```\n')}
                      title="Code Block (```)"
                      className="px-2 py-1 rounded hover:bg-white hover:shadow-2xs text-slate-700 flex items-center gap-1"
                    >
                      <Terminal className="w-3 h-3" />
                      <span>Code block</span>
                    </button>
                    <div className="w-px h-3.5 bg-slate-300 mx-1" />
                    <button
                      type="button"
                      onClick={() => insertSyntax('[', '](https://example.com)')}
                      title="Insert Link"
                      className="p-1 rounded hover:bg-white hover:shadow-2xs text-slate-700"
                    >
                      <LinkIcon className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSyntax('- ', '')}
                      title="Bulleted List"
                      className="p-1 rounded hover:bg-white hover:shadow-2xs text-slate-700"
                    >
                      <List className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSyntax('1. ', '')}
                      title="Numbered List"
                      className="p-1 rounded hover:bg-white hover:shadow-2xs text-slate-700"
                    >
                      <ListOrdered className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSyntax('> ', '')}
                      title="Blockquote"
                      className="p-1 rounded hover:bg-white hover:shadow-2xs text-slate-700"
                    >
                      <Quote className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {/* Content Pane */}
                <div className="p-3 bg-white min-h-[260px]">
                  {activeTab === 'write' ? (
                    <textarea
                      id="question-body-editor"
                      rows={12}
                      value={body}
                      onChange={(e) => {
                        setBody(e.target.value);
                        if (errors.body) setErrors((prev) => ({ ...prev, body: null }));
                      }}
                      placeholder={`### What I'm trying to do\nExplain your architecture, expected behavior, and where the issue occurs...\n\n\`\`\`javascript\n// Paste reproducible code here\n\`\`\`\n\n### What I've tried so far\nDescribe errors, logs, or diagnostic traces...`}
                      className="w-full p-2 bg-transparent text-slate-900 text-xs sm:text-sm font-mono leading-relaxed border-0 focus:ring-0 focus:outline-none resize-y placeholder:text-slate-400 placeholder:font-sans"
                    />
                  ) : (
                    <div className="p-2 min-h-[220px]">
                      {body.trim() ? (
                        <MarkdownRenderer content={body} />
                      ) : (
                        <div className="text-center py-12 text-slate-400 text-xs">
                          Nothing to preview yet. Switch back to "Write" tab and add your markdown description.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {errors.body && (
                <p className="mt-2 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.body}</span>
                </p>
              )}
            </div>

            {/* Section 3: Tags Input */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
              <div className="flex items-baseline justify-between mb-1">
                <label
                  htmlFor="question-tags-input"
                  className="font-display text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5"
                >
                  <TagIcon className="w-4 h-4 text-indigo-600" />
                  <span>Tags</span>
                  <span className="text-rose-500 font-semibold">*</span>
                </label>
                <span className="font-mono text-xs text-slate-400">
                  {tags.length} / 5 tags
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Add up to 5 tags to categorize your question. Press <kbd className="px-1 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px]">Enter</kbd> or comma to add.
              </p>

              {/* Tag Input Box */}
              <div
                className={cn(
                  'min-h-[48px] p-2 bg-slate-50/80 rounded-xl border flex flex-wrap items-center gap-2 focus-within:bg-white focus-within:ring-4 transition-all shadow-2xs',
                  errors.tags
                    ? 'border-rose-300 focus-within:ring-rose-500/10'
                    : 'border-slate-200 focus-within:border-indigo-600 focus-within:ring-indigo-500/10'
                )}
              >
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-mono text-xs font-medium"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="p-0.5 hover:bg-indigo-200/50 rounded text-indigo-500 hover:text-indigo-800 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {tags.length < 5 && (
                  <input
                    id="question-tags-input"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={() => {
                      if (tagInput.trim()) handleAddTag(tagInput);
                    }}
                    placeholder={tags.length === 0 ? 'e.g. react, typescript, mongodb' : 'Add another tag...'}
                    className="flex-1 min-w-[140px] bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none border-none p-1 font-mono"
                  />
                )}
              </div>

              {errors.tags && (
                <p className="mt-2 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.tags}</span>
                </p>
              )}

              {/* Suggested Tags from Server */}
              {availableTags.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-400 mr-1">Suggestions:</span>
                  {availableTags.slice(0, 8).map((t) => {
                    const name = t.tag || t.name;
                    const isSelected = tags.includes(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        disabled={isSelected || tags.length >= 5}
                        onClick={() => handleAddTag(name)}
                        className={cn(
                          'px-2 py-0.5 rounded text-[11px] font-mono transition-all',
                          isSelected
                            ? 'bg-slate-100 text-slate-400 cursor-default opacity-60'
                            : 'bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 border border-slate-200/60'
                        )}
                      >
                        +{name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section 4: Optional Community */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-2">
              <label
                htmlFor="question-community-select"
                className="font-display text-sm sm:text-base font-bold text-slate-900 block"
              >
                Community <span className="text-xs font-normal text-slate-400">(optional)</span>
              </label>
              <p className="text-xs text-slate-500">
                Publish into a specific community hub, or leave on the general feed.
              </p>
              <select
                id="question-community-select"
                value={selectedCommunityId}
                onChange={(e) => setSelectedCommunityId(e.target.value)}
                className="w-full sm:max-w-sm px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-500 cursor-pointer"
              >
                <option value="">General Feed (No community)</option>
                {communities.map((comm) => (
                  <option key={comm._id} value={comm._id}>
                    r/{comm.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Bottom Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-3">
                <Button
                  type="submit"
                  variant="glow"
                  disabled={submitting}
                  className="gap-2 px-6 shadow-md shadow-indigo-600/25"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Publishing...' : 'Publish Question'}</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate('/')}
                  className="text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </Button>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Questions earn up to +5 reputation on upvotes</span>
              </div>
            </div>
          </form>
        </div>

        {/* Right Guidance Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Step Guidance Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm pb-3 border-b border-slate-100">
              <HelpCircle className="w-4 h-4" />
              <span>How to Ask a Great Question</span>
            </div>

            <ol className="space-y-4 text-xs text-slate-600">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <strong className="text-slate-800 block">Summarize the specific problem</strong>
                  Explain what happens vs what you expected to happen.
                </div>
              </li>

              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <strong className="text-slate-800 block">Provide minimal reproducible code</strong>
                  Strip unnecessary libraries and focus on the isolated function.
                </div>
              </li>

              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <strong className="text-slate-800 block">Describe what you have tried</strong>
                  Mention error messages, stack traces, and docs you read.
                </div>
              </li>

              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  4
                </span>
                <div>
                  <strong className="text-slate-800 block">Tag accurately</strong>
                  Use established framework and language tags to reach experts.
                </div>
              </li>
            </ol>
          </div>

          {/* Markdown Tips Card */}
          <div className="bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-3">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
              Markdown Shortcuts
            </h4>

            <div className="space-y-2 text-xs font-mono text-slate-700">
              <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">```lang</span>
                <span className="text-indigo-600 font-semibold">Code Block</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">`code`</span>
                <span className="text-indigo-600 font-semibold">Inline Code</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">**bold**</span>
                <span className="text-indigo-600 font-semibold">Bold Text</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">&gt; quote</span>
                <span className="text-indigo-600 font-semibold">Blockquote</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
