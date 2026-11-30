import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Users,
  Sparkles,
  Layers,
  SlidersHorizontal,
  Flame,
  Clock,
  ThumbsUp,
  HelpCircle,
  Loader2,
  PanelRightOpen,
  RefreshCw,
  Code,
  Image as ImageIcon,
  Video,
  BarChart2,
  FolderOpen,
  ArrowRight,
  X,
  Plus,
  Film,
  Link as LinkIcon,
  Search,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { useLayoutStore } from '@/store/useLayoutStore';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { PostCard } from '@/components/feed/PostCard';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/Toaster';

const POST_TOPICS = [
  'Question',
  'ShowDev',
  'DevTea',
  'Discussion',
  'News',
  'Poll',
  'Code',
  'Media',
];

const CODE_LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'rust',
  'go',
  'css',
  'sql',
  'html',
  'bash',
  'json',
];

const FALLBACK_GIFS = [
  { id: '1', title: 'Coding fast', url: 'https://media.giphy.com/media/unQ3IJU2RG7DO/giphy.gif', previewUrl: 'https://media.giphy.com/media/unQ3IJU2RG7DO/200w.gif' },
  { id: '2', title: 'Fixing bug', url: 'https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif', previewUrl: 'https://media.giphy.com/media/13HgwGsXF0aiGY/200w.gif' },
  { id: '3', title: 'Hacking', url: 'https://media.giphy.com/media/ule4akeXnUSd2/giphy.gif', previewUrl: 'https://media.giphy.com/media/ule4akeXnUSd2/200w.gif' },
  { id: '4', title: 'It works', url: 'https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/giphy.gif', previewUrl: 'https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/200w.gif' },
  { id: '5', title: 'Mind blown', url: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif', previewUrl: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/200w.gif' },
  { id: '6', title: 'Coffee code', url: 'https://media.giphy.com/media/3oKIPnAiaMCws8nOsE/giphy.gif', previewUrl: 'https://media.giphy.com/media/3oKIPnAiaMCws8nOsE/200w.gif' },
  { id: '7', title: 'Deploy Friday', url: 'https://media.giphy.com/media/bPCwGUF2sKjyE/giphy.gif', previewUrl: 'https://media.giphy.com/media/bPCwGUF2sKjyE/200w.gif' },
  { id: '8', title: 'Success', url: 'https://media.giphy.com/media/nXxOjZrbnbRxS/giphy.gif', previewUrl: 'https://media.giphy.com/media/nXxOjZrbnbRxS/200w.gif' },
  { id: '9', title: 'Computer rage', url: 'https://media.giphy.com/media/9K2nFglCAQClO/giphy.gif', previewUrl: 'https://media.giphy.com/media/9K2nFglCAQClO/200w.gif' },
];

// Skeleton Card for Feed
function PostSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/90 animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0" />
          <div className="space-y-1.5">
            <div className="w-28 h-3.5 bg-slate-200 rounded" />
            <div className="w-20 h-2.5 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="w-16 h-6 bg-slate-100 rounded-lg" />
      </div>
      <div className="space-y-2">
        <div className="w-3/4 h-5 bg-slate-200 rounded" />
        <div className="w-full h-3 bg-slate-100 rounded" />
        <div className="w-5/6 h-3 bg-slate-100 rounded" />
      </div>
      <div className="h-28 bg-slate-100 rounded-xl" />
      <div className="pt-2 flex items-center justify-between">
        <div className="flex gap-2">
          <div className="w-20 h-7 bg-slate-100 rounded-xl" />
          <div className="w-24 h-7 bg-slate-100 rounded-xl" />
        </div>
        <div className="w-16 h-7 bg-slate-100 rounded-xl" />
      </div>
    </div>
  );
}

// Suggested Developers Card for Empty Following Feed
function EmptyFollowingSuggestions({ onRefresh, onSwitchToDiscover }) {
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [followedIds, setFollowedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchSuggested() {
      try {
        const res = await api.get('/users/suggested');
        if (isMounted) {
          setSuggestedUsers(res.data.users || []);
        }
      } catch (err) {
        console.error('Failed to fetch suggested users:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchSuggested();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFollow = async (u) => {
    if (submittingId) return;
    const isAlreadyFollowed = followedIds.has(u._id);
    const nextSet = new Set(followedIds);

    if (isAlreadyFollowed) {
      nextSet.delete(u._id);
    } else {
      nextSet.add(u._id);
    }
    setFollowedIds(nextSet);
    setSubmittingId(u._id);

    try {
      if (!isAlreadyFollowed) {
        await api.post(`/users/${u._id}/follow`);
        toast.success(`Following ${u.name}`);
      } else {
        await api.delete(`/users/${u._id}/follow`);
        toast.success(`Unfollowed ${u.name}`);
      }
    } catch (err) {
      setFollowedIds(followedIds);
      toast.error(err.response?.data?.error || 'Failed to update follow');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-card space-y-6">
      <div className="text-center space-y-1.5 max-w-md mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <Users className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900 pt-1">
          Your following feed is quiet
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Follow active developers with top reputation to build your personalized stream:
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 animate-pulse space-y-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 mx-auto" />
              <div className="h-3.5 bg-slate-200 rounded w-20 mx-auto" />
              <div className="h-2.5 bg-slate-100 rounded w-16 mx-auto" />
              <div className="h-7 bg-slate-200 rounded-lg w-full" />
            </div>
          ))}
        </div>
      ) : suggestedUsers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {suggestedUsers.map((u) => {
            const isFollowed = followedIds.has(u._id);
            const initials = (u.name || 'U')
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();
            const handle = `@${(u.name || 'dev').toLowerCase().replace(/\s+/g, '_')}`;

            return (
              <div
                key={u._id}
                className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-emerald-200 transition-all text-center flex flex-col justify-between shadow-2xs"
              >
                <div className="space-y-2">
                  <Link
                    to={`/users/${u._id}`}
                    className="inline-block relative group"
                  >
                    {u.avatarUrl ? (
                      <img
                        src={u.avatarUrl}
                        alt={u.name}
                        className="w-12 h-12 rounded-full object-cover mx-auto ring-2 ring-emerald-500/10 group-hover:ring-emerald-500/30 transition"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mx-auto ring-2 ring-emerald-500/10">
                        {initials}
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0">
                    <Link
                      to={`/users/${u._id}`}
                      className="font-bold text-xs text-slate-900 hover:text-emerald-700 transition truncate block"
                    >
                      {u.name}
                    </Link>
                    <div className="text-[11px] text-slate-400 font-mono truncate">{handle}</div>
                  </div>

                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-mono text-[10px] font-bold border border-emerald-200/60 mx-auto">
                    <Zap className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                    <span>{u.reputation || 1} rep</span>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleFollow(u)}
                    disabled={submittingId === u._id}
                    className={cn(
                      'w-full py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1',
                      isFollowed
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                    )}
                  >
                    {isFollowed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Following Feed</span>
        </button>

        <button
          type="button"
          onClick={onSwitchToDiscover}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
        >
          <span>Switch to Discover</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function QuestionsFeed() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const { rightSidebarOpen, toggleRightSidebar } = useLayoutStore();

  // URL Search & Tag Filters
  const urlSearch = (searchParams.get('search') || '').trim();
  const urlTag = (searchParams.get('tag') || '').trim();

  // Tab: 'following' | 'discover' | 'communities'
  const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') || 'following');

  // Sort: 'latest' | 'trending' | 'votes' | 'unanswered'
  const [activeSort, setActiveSort] = useState(() => searchParams.get('sort') || 'latest');

  // Media type filter: 'none' | 'code' | 'image' | 'video' | 'gif' | 'poll' | 'doc'
  const [activeMediaType, setActiveMediaType] = useState(() => searchParams.get('mediaType') || 'none');

  // Feed State
  const [questions, setQuestions] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // Single active 3-dots dropdown menu across feed
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Composer Functional State
  const [composerTopic, setComposerTopic] = useState('Question');
  const [composerTitle, setComposerTitle] = useState('');
  const [composerBody, setComposerBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [communities, setCommunities] = useState([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState('');

  useEffect(() => {
    let active = true;
    async function loadCommunitiesList() {
      try {
        const res = await api.get('/communities');
        if (active && Array.isArray(res.data?.communities)) {
          setCommunities(res.data.communities);
        }
      } catch (err) {
        console.error('Failed to load communities for composer:', err);
      }
    }
    loadCommunitiesList();

    const handleCreated = (e) => {
      const newComm = e.detail;
      if (newComm?._id) {
        setCommunities((prev) => (prev.some((c) => c._id === newComm._id) ? prev : [newComm, ...prev]));
      }
    };
    window.addEventListener('community:created', handleCreated);
    return () => {
      active = false;
      window.removeEventListener('community:created', handleCreated);
    };
  }, []);

  // Attachment: Code
  const [showCode, setShowCode] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [codeSnippet, setCodeSnippet] = useState('');
  const codePreRef = useRef(null);
  const codeTextareaRef = useRef(null);

  // Attachment: Media (native file upload)
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState(null);
  const [mediaFileType, setMediaFileType] = useState(null); // 'image' | 'video'
  const fileInputRef = useRef(null);

  // Attachment: Poll
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollDuration, setPollDuration] = useState('3 days');

  // Attachment: GIF Popover
  const [showGifPopover, setShowGifPopover] = useState(false);
  const [gifSearch, setGifSearch] = useState('');
  const [gifResults, setGifResults] = useState([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [gifFallbackUrl, setGifFallbackUrl] = useState('');
  const [selectedGifUrl, setSelectedGifUrl] = useState(null);
  const gifPopoverRef = useRef(null);

  // News Source URL
  const [newsSourceUrl, setNewsSourceUrl] = useState('');

  // Close GIF popover on outside click
  useEffect(() => {
    if (!showGifPopover) return;
    const handleOutsideClick = (e) => {
      if (gifPopoverRef.current && !gifPopoverRef.current.contains(e.target)) {
        setShowGifPopover(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showGifPopover]);

  // Search GIPHY with fallback
  const searchGiphy = useCallback(async (query) => {
    const q = (query || '').trim();
    setGifLoading(true);
    try {
      const endpoint = `https://api.giphy.com/v1/gifs/search?api_key=dc6zaTOxFJmzC&q=${encodeURIComponent(q || 'developer')}&limit=9`;
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
        setGifResults(
          data.data.map((g) => ({
            id: g.id,
            title: g.title || 'GIF',
            url: g.images?.original?.url || g.images?.downsized?.url || g.images?.fixed_height?.url,
            previewUrl: g.images?.fixed_height_small?.url || g.images?.fixed_height?.url || g.images?.original?.url,
          }))
        );
      } else {
        setGifResults(FALLBACK_GIFS);
      }
    } catch {
      setGifResults(FALLBACK_GIFS);
    } finally {
      setGifLoading(false);
    }
  }, []);

  // Debounced GIPHY search
  useEffect(() => {
    if (!showGifPopover) return;
    const timer = setTimeout(() => {
      searchGiphy(gifSearch || 'coding');
    }, 400);
    return () => clearTimeout(timer);
  }, [gifSearch, showGifPopover, searchGiphy]);

  const toggleGifPopover = () => {
    const next = !showGifPopover;
    setShowGifPopover(next);
    if (next && gifResults.length === 0) {
      searchGiphy('dev');
    }
  };

  const handleAttachGif = (url) => {
    if (!url) return;
    setSelectedGifUrl(url);
    setShowGifPopover(false);
    handleRemoveMedia();
  };

  // Media file handlers
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      toast.error('File size exceeds 25MB limit');
      e.target.value = '';
      return;
    }

    if (mediaPreviewUrl) {
      URL.revokeObjectURL(mediaPreviewUrl);
    }

    const preview = URL.createObjectURL(file);
    setMediaFile(file);
    setMediaPreviewUrl(preview);
    setMediaFileType(file.type.startsWith('video/') ? 'video' : 'image');
    setSelectedGifUrl(null);
  };

  const handleRemoveMedia = () => {
    if (mediaPreviewUrl) {
      URL.revokeObjectURL(mediaPreviewUrl);
    }
    setMediaFile(null);
    setMediaPreviewUrl(null);
    setMediaFileType(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Code editor highlighter & sync
  const highlightedCode = useMemo(() => {
    if (!codeSnippet) return '';
    try {
      if (codeLanguage && hljs.getLanguage(codeLanguage)) {
        return hljs.highlight(codeSnippet, { language: codeLanguage }).value;
      }
      return hljs.highlightAuto(codeSnippet).value;
    } catch {
      return codeSnippet.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  }, [codeSnippet, codeLanguage]);

  const handleCodeScroll = (e) => {
    if (codePreRef.current) {
      codePreRef.current.scrollTop = e.target.scrollTop;
      codePreRef.current.scrollLeft = e.target.scrollLeft;
    }
  };

  const handleCodeKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd, value } = e.target;
      const updated = value.substring(0, selectionStart) + '  ' + value.substring(selectionEnd);
      setCodeSnippet(updated);
      requestAnimationFrame(() => {
        if (codeTextareaRef.current) {
          codeTextareaRef.current.selectionStart = selectionStart + 2;
          codeTextareaRef.current.selectionEnd = selectionStart + 2;
        }
      });
    }
  };

  // Poll handlers
  const handlePollOptionChange = (idx, value) => {
    setPollOptions((prev) => {
      const next = [...prev];
      next[idx] = value;
      return next;
    });
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 4) {
      setPollOptions((prev) => [...prev, '']);
    }
  };

  const handleRemovePollOption = (idx) => {
    if (pollOptions.length > 2) {
      setPollOptions((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  // Topic click
  const handleTopicClick = (topic) => {
    setComposerTopic(topic);
    if (topic === 'Code') {
      setShowCode(true);
    } else if (topic === 'Poll') {
      setShowPoll(true);
    } else if (topic === 'Media') {
      fileInputRef.current?.click();
    }
  };

  // Post Submission
  const handleCreatePost = async () => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to publish posts to the feed.' });
      return;
    }
    if (isSubmitting) return;

    if (!composerBody.trim()) {
      toast.error('Thread content is required');
      return;
    }

    if (showPoll) {
      const filledOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
      if (filledOptions.length < 2) {
        toast.error('Polls require at least 2 non-empty options');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      let finalMediaUrl = '';
      let finalMediaType = 'none';

      // 1. Upload Media File if selected
      if (mediaFile) {
        const formData = new FormData();
        formData.append('file', mediaFile);
        const uploadRes = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        finalMediaUrl = uploadRes.data.url;
        finalMediaType = uploadRes.data.mediaType;
      } else if (selectedGifUrl) {
        finalMediaType = 'gif';
        finalMediaUrl = selectedGifUrl;
      } else if (showCode && codeSnippet.trim()) {
        finalMediaType = 'code';
      } else if (showPoll) {
        finalMediaType = 'poll';
      } else if (composerTopic === 'News' && newsSourceUrl.trim()) {
        finalMediaType = 'doc';
        finalMediaUrl = newsSourceUrl.trim();
      }

      if (composerTopic === 'Poll') finalMediaType = 'poll';
      if (composerTopic === 'Code' && (!finalMediaType || finalMediaType === 'none')) finalMediaType = 'code';

      // 2. Auto-extract #tags from body
      const tagMatches = composerBody.match(/#([a-zA-Z0-9_\-]+)/g);
      const extractedTags = tagMatches
        ? Array.from(new Set(tagMatches.map((t) => t.slice(1).toLowerCase())))
        : [];

      // 3. Payload
      const payload = {
        title: composerTitle.trim() || undefined,
        body: composerBody.trim(),
        postType: composerTopic.toLowerCase(),
        mediaType: finalMediaType,
        mediaUrl: finalMediaUrl,
        codeSnippet: showCode ? codeSnippet.trim() : '',
        codeLanguage: showCode ? codeLanguage : '',
        pollOptions: showPoll
          ? pollOptions.map((o) => o.trim()).filter(Boolean).map((text) => ({ text, votes: 0 }))
          : [],
        tags: extractedTags,
        communityId: selectedCommunityId || null,
      };

      const res = await api.post('/questions', payload);
      const createdQuestion = res.data.question;

      // Optimistic Prepend
      setQuestions((prev) => [createdQuestion, ...prev]);

      const myUserId =
        user?._id ||
        user?.id ||
        (createdQuestion?.authorId && (createdQuestion.authorId._id || createdQuestion.authorId));

      if (myUserId) {
        toast.success(
          <span>
            Thread posted —{' '}
            <Link
              to={`/users/${myUserId}`}
              className="underline font-semibold hover:text-emerald-950 transition ml-0.5"
            >
              view it on your profile
            </Link>
          </span>
        );
      } else {
        toast.success('Thread posted');
      }

      // Clear composer state
      setComposerTitle('');
      setComposerBody('');
      handleRemoveMedia();
      setSelectedGifUrl(null);
      setShowCode(false);
      setCodeSnippet('');
      setShowPoll(false);
      setPollOptions(['', '']);
      setNewsSourceUrl('');
      setShowGifPopover(false);
      setSelectedCommunityId('');
    } catch (err) {
      console.error('Failed to create post:', err);
      const msg = err.response?.data?.error || 'Failed to post thread';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Primary Feed Query Fetcher
  const useCursorPagination = activeSort === 'latest' && !urlSearch;

  const fetchFeed = useCallback(
    async (isInitial = true, currentCursor = null, targetPage = 1) => {
      if (isInitial) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      try {
        const hasUrlFilter = Boolean(urlSearch || urlTag);
        const feedParam = !hasUrlFilter && activeTab === 'following' ? 'following' : 'all';
        const params = {
          feed: feedParam,
          sort: activeSort,
          limit: 10,
        };

        if (urlSearch) {
          params.search = urlSearch;
        }

        if (urlTag) {
          params.tag = urlTag;
        }

        if (activeMediaType && activeMediaType !== 'none') {
          params.mediaType = activeMediaType;
        }

        if (useCursorPagination) {
          if (!isInitial && currentCursor) {
            params.cursor = currentCursor;
          }
        } else {
          params.page = isInitial ? 1 : targetPage;
        }

        const res = await api.get('/questions', { params });
        const newQuestions = res.data.questions || [];
        const nextCursor = res.data.pagination?.cursor || null;
        const moreAvailable = Boolean(res.data.pagination?.hasMore);

        if (isInitial) {
          setQuestions(newQuestions);
          setPageNum(1);
        } else {
          setQuestions((prev) => {
            const existingIds = new Set(prev.map((q) => q._id));
            const uniqueNew = newQuestions.filter((q) => !existingIds.has(q._id));
            return [...prev, ...uniqueNew];
          });
          setPageNum(targetPage);
        }

        setCursor(nextCursor);
        setHasMore(moreAvailable);
      } catch (err) {
        console.error('Failed to load feed:', err);
        setError(err.response?.data?.error || 'Failed to load community feed');
      } finally {
        if (isInitial) {
          setLoading(false);
        } else {
          setLoadingMore(false);
        }
      }
    },
    [activeTab, activeSort, activeMediaType, urlSearch, urlTag, useCursorPagination, user?._id]
  );

  // Trigger initial fetch when tab, sort, mediaType, search, tag, or user changes
  useEffect(() => {
    setActiveMenuId(null);
    fetchFeed(true, null, 1);
  }, [fetchFeed]);

  // Clear composer drafts when switching or signing out of accounts
  useEffect(() => {
    setComposerTitle('');
    setComposerBody('');
    setSelectedCommunityId('');
  }, [user?._id]);

  // Feed State Cleanup Handlers: reset cursor and list, then fetch fresh
  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setActiveMenuId(null);
    setQuestions([]);
    setCursor(null);
    setPageNum(1);
    setHasMore(false);
    setActiveTab(tab);
  };

  const handleSortChange = (sort) => {
    if (sort === activeSort) return;
    setActiveMenuId(null);
    setQuestions([]);
    setCursor(null);
    setPageNum(1);
    setHasMore(false);
    setActiveSort(sort);
  };

  const handleMediaTypeChange = (mediaType) => {
    if (mediaType === activeMediaType) return;
    setActiveMenuId(null);
    setQuestions([]);
    setCursor(null);
    setPageNum(1);
    setHasMore(false);
    setActiveMediaType(mediaType);
  };

  // Local state post hiding (Not Interested)
  const handleHidePost = (postId) => {
    setQuestions((prev) => prev.filter((q) => q._id !== postId));
  };

  const handlePostUpdated = (updatedPost) => {
    if (!updatedPost?._id) return;
    setQuestions((prev) =>
      prev.map((q) => (q._id === updatedPost._id ? { ...q, ...updatedPost } : q))
    );
  };

  const handlePostDeleted = (deletedId) => {
    setQuestions((prev) => prev.filter((q) => q._id !== deletedId));
  };

  const handleClearUrlFilters = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('search');
    next.delete('tag');
    setSearchParams(next);
  };

  // Load More Handler (cursor pagination for latest, page offset for other sorts/search)
  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    if (useCursorPagination) {
      if (!cursor) return;
      fetchFeed(false, cursor, pageNum + 1);
    } else {
      fetchFeed(false, null, pageNum + 1);
    }
  };

  // Grouped questions for "All Communities" tab
  const groupedCommunities = useMemo(() => {
    if (activeTab !== 'communities') return null;

    const map = new Map();
    questions.forEach((q) => {
      const comm = q.communityId || {
        _id: 'general',
        name: 'General Discussion',
        slug: 'general',
        baseColor: '#64748b',
        topics: ['DevTalk'],
      };
      const key = comm._id.toString();
      if (!map.has(key)) {
        map.set(key, { community: comm, posts: [] });
      }
      map.get(key).posts.push(q);
    });

    return Array.from(map.values());
  }, [activeTab, questions]);

  // User initials for composer avatar
  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'JD';

  return (
    <div className="w-full">
      <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start justify-between w-full">
        {/* Center Community Stream (Main Feed Column) */}
        <main
          className="flex-1 max-w-3xl mx-auto w-full space-y-5"
          data-purpose="center-feed-stream"
        >
          {/* Segmented View Tabs Header */}
          <div className="flex items-center justify-between border border-slate-200/90 px-4 bg-white rounded-2xl shadow-card">
            <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
              {/* Following Feed Tab */}
              <button
                type="button"
                onClick={() => handleTabChange('following')}
                className={cn(
                  'relative py-3.5 text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer shrink-0',
                  activeTab === 'following' ? 'text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <Users
                  className={cn(
                    'w-4 h-4',
                    activeTab === 'following' ? 'text-emerald-600' : 'text-slate-400'
                  )}
                />
                <span>Following Feed</span>
                <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  Live
                </span>
                {activeTab === 'following' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 rounded-full" />
                )}
              </button>

              {/* Discover / For You Tab */}
              <button
                type="button"
                onClick={() => handleTabChange('discover')}
                className={cn(
                  'relative py-3.5 text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0',
                  activeTab === 'discover' ? 'text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <Sparkles
                  className={cn(
                    'w-4 h-4',
                    activeTab === 'discover' ? 'text-emerald-600' : 'text-slate-400'
                  )}
                />
                <span>Discover / For You</span>
                {activeTab === 'discover' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 rounded-full" />
                )}
              </button>

              {/* All Communities Tab */}
              <button
                type="button"
                onClick={() => handleTabChange('communities')}
                className={cn(
                  'relative py-3.5 text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0',
                  activeTab === 'communities' ? 'text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <Layers
                  className={cn(
                    'w-4 h-4',
                    activeTab === 'communities' ? 'text-emerald-600' : 'text-slate-400'
                  )}
                />
                <span>All Communities</span>
                {activeTab === 'communities' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 rounded-full" />
                )}
              </button>
            </div>

            {/* Refresh / Feed Pulse Indicator */}
            <button
              type="button"
              onClick={() => {
                setActiveMenuId(null);
                fetchFeed(true, null);
              }}
              className="p-2 text-slate-400 hover:text-emerald-600 rounded-xl hover:bg-slate-100 transition cursor-pointer shrink-0"
              title="Refresh feed"
            >
              <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin text-emerald-600')} />
            </button>
          </div>

          {/* REDESIGNED POST COMPOSER: Fully Functional Post Creator */}
          {!user ? (
            <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Sign in to participate</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Create an account or sign in to publish threads, vote, comment, and save posts.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition"
                >
                  Register
                </Link>
              </div>
            </div>
          ) : (
          <div
            className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/90"
            data-purpose="thread-composer"
          >
            <div className="flex items-start gap-3.5">
              {/* User Avatar */}
              <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 ring-2 ring-emerald-500/10 overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{userInitials}</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="bg-slate-50/90 hover:bg-slate-100/70 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/20 border border-slate-200/70 focus-within:border-emerald-500/30 rounded-2xl p-3.5 transition-all space-y-2">
                  <input
                    value={composerTitle}
                    onChange={(e) => setComposerTitle(e.target.value)}
                    className="w-full text-sm font-semibold bg-transparent border-0 focus:ring-0 p-0 text-slate-900 placeholder:text-slate-400 font-sans outline-none"
                    placeholder="Thread Title or Summary (optional)..."
                    type="text"
                  />
                  <textarea
                    value={composerBody}
                    onChange={(e) => setComposerBody(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                        e.preventDefault();
                        if (!isSubmitting && composerBody.trim()) {
                          handleCreatePost();
                        }
                      }
                    }}
                    className="w-full text-[14px] bg-transparent border-0 focus:ring-0 p-0 text-slate-800 placeholder:text-slate-400 resize-none leading-relaxed font-sans outline-none"
                    placeholder="Start a thread, drop dev tea, or share a code breakdown... (⌘+Enter to post)"
                    rows={3}
                  />

                  {/* News Source URL Input (When News topic is active) */}
                  {composerTopic === 'News' && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50/70 border border-blue-200/80 rounded-xl">
                      <LinkIcon className="w-4 h-4 text-blue-500 shrink-0" />
                      <input
                        value={newsSourceUrl}
                        onChange={(e) => setNewsSourceUrl(e.target.value)}
                        placeholder="Source or article URL (e.g. https://github.blog/...)"
                        className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                        type="url"
                      />
                    </div>
                  )}

                  {/* Topic Pill Selector (8 POST TYPES) */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 flex-wrap">
                    <span className="text-[11px] text-slate-400 font-medium">Topic:</span>
                    <div className="flex items-center gap-1.5 flex-wrap" id="composer-tags">
                      {POST_TOPICS.map((topic) => {
                        const isActive = composerTopic === topic;
                        return (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => handleTopicClick(topic)}
                            className={cn(
                              'tag-pill inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg transition cursor-pointer',
                              isActive
                                ? 'active font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs'
                                : 'font-medium bg-slate-100/80 text-slate-600 hover:bg-slate-200 border border-slate-200'
                            )}
                          >
                            <span>{topic}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Community Selector */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 flex-wrap">
                    <span className="text-[11px] text-slate-400 font-medium">Community:</span>
                    <select
                      value={selectedCommunityId}
                      onChange={(e) => setSelectedCommunityId(e.target.value)}
                      aria-label="Select community"
                      className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1 font-medium text-slate-700 outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="">General Feed (No community)</option>
                      {communities.map((comm) => (
                        <option key={comm._id} value={comm._id}>
                          r/{comm.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Media Preview Box (Image / Video) */}
                {mediaFile && mediaPreviewUrl && (
                  <div className="relative inline-block mt-3 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 group shadow-sm">
                    {mediaFileType === 'video' ? (
                      <video src={mediaPreviewUrl} className="h-28 w-auto max-w-xs object-cover" />
                    ) : (
                      <img src={mediaPreviewUrl} alt="Preview" className="h-28 w-auto max-w-xs object-cover" />
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-1.5 px-2 text-white">
                      <p className="text-[10px] font-medium truncate max-w-[180px]">{mediaFile.name}</p>
                      <p className="text-[9px] text-slate-300">{(mediaFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveMedia}
                      className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-black/90 text-white rounded-full transition cursor-pointer"
                      title="Remove attachment"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Attached GIF Preview Box */}
                {selectedGifUrl && (
                  <div className="relative inline-block mt-3 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 group shadow-sm">
                    <span className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded bg-black/75 text-white font-mono text-[9px] font-bold">
                      GIF
                    </span>
                    <img src={selectedGifUrl} alt="Attached GIF" className="h-28 w-auto max-w-xs object-cover" />
                    <button
                      type="button"
                      onClick={() => setSelectedGifUrl(null)}
                      className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-black/90 text-white rounded-full transition cursor-pointer"
                      title="Remove GIF"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Inline Code Editor Panel */}
                {showCode && (
                  <div className="mt-3 rounded-xl bg-[#0b1329] border border-slate-800 overflow-hidden font-mono text-xs shadow-sm">
                    <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400 font-medium">Language:</span>
                        <select
                          value={codeLanguage}
                          onChange={(e) => setCodeLanguage(e.target.value)}
                          className="bg-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1 border border-slate-700 outline-none cursor-pointer hover:bg-slate-700 transition"
                        >
                          {CODE_LANGUAGES.map((lang) => (
                            <option key={lang} value={lang}>
                              {lang}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCode(false);
                          setCodeSnippet('');
                        }}
                        className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg transition cursor-pointer"
                        title="Remove code"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="relative h-44 overflow-hidden bg-[#0b1329]">
                      <pre
                        ref={codePreRef}
                        aria-hidden="true"
                        className="absolute inset-0 p-3.5 m-0 overflow-auto font-mono text-xs leading-relaxed pointer-events-none whitespace-pre select-none text-slate-200"
                      >
                        <code
                          className={`language-${codeLanguage}`}
                          dangerouslySetInnerHTML={{ __html: highlightedCode ? highlightedCode + '\n' : ' ' }}
                        />
                      </pre>
                      <textarea
                        ref={codeTextareaRef}
                        value={codeSnippet}
                        onChange={(e) => setCodeSnippet(e.target.value)}
                        onScroll={handleCodeScroll}
                        onKeyDown={handleCodeKeyDown}
                        spellCheck={false}
                        placeholder="// Write or paste code snippet... (Tab inserts 2 spaces)"
                        className="absolute inset-0 p-3.5 m-0 overflow-auto font-mono text-xs leading-relaxed bg-transparent text-transparent caret-emerald-400 resize-none outline-none border-0 whitespace-pre selection:bg-emerald-500/30 selection:text-transparent placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                )}

                {/* Inline Poll Editor Panel */}
                {showPoll && (
                  <div className="mt-3 p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/90 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <BarChart2 className="w-3.5 h-3.5 text-amber-600" />
                        Poll Options (2-4)
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500">Ends in:</span>
                        <select
                          value={pollDuration}
                          onChange={(e) => setPollDuration(e.target.value)}
                          className="bg-white text-slate-700 text-xs rounded-lg px-2 py-1 border border-slate-200 outline-none cursor-pointer"
                        >
                          <option value="1 day">1 day</option>
                          <option value="3 days">3 days</option>
                          <option value="7 days">7 days</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            setShowPoll(false);
                            setPollOptions(['', '']);
                          }}
                          className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition cursor-pointer"
                          title="Remove poll"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {pollOptions.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                            placeholder={`Option ${idx + 1}...`}
                            className="flex-1 text-xs px-3 py-1.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-1 focus:ring-amber-300 outline-none text-slate-800 placeholder:text-slate-400"
                          />
                          {pollOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemovePollOption(idx)}
                              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                              title="Remove option"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {pollOptions.length < 4 && (
                      <button
                        type="button"
                        onClick={handleAddPollOption}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition cursor-pointer pt-0.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add option</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Composer Format Toolbar & Submit */}
                <div className="mt-3 flex items-center justify-between flex-wrap gap-2.5">
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    {/* Hidden Native File Input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    {/* Format 1: Code */}
                    <button
                      type="button"
                      onClick={() => setShowCode(!showCode)}
                      className={cn(
                        'group relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition cursor-pointer',
                        showCode
                          ? 'bg-emerald-100 text-emerald-800 font-semibold'
                          : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/80'
                      )}
                    >
                      <Code className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600" />
                      <span>Code</span>
                    </button>

                    {/* Format 2: Media (Image + Video unified) */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        'group relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition cursor-pointer',
                        mediaFile
                          ? 'bg-sky-100 text-sky-800 font-semibold'
                          : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50/80'
                      )}
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600" />
                      <span>Media</span>
                    </button>

                    {/* Format 3: Poll */}
                    <button
                      type="button"
                      onClick={() => setShowPoll(!showPoll)}
                      className={cn(
                        'group relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition cursor-pointer',
                        showPoll
                          ? 'bg-amber-100 text-amber-800 font-semibold'
                          : 'text-slate-600 hover:text-amber-700 hover:bg-amber-50/80'
                      )}
                    >
                      <BarChart2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600" />
                      <span>Poll</span>
                    </button>

                    {/* Format 4: GIF Popover */}
                    <div className="relative" ref={gifPopoverRef}>
                      <button
                        type="button"
                        onClick={toggleGifPopover}
                        className={cn(
                          'group relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition cursor-pointer',
                          showGifPopover || selectedGifUrl
                            ? 'bg-purple-100 text-purple-800 font-semibold'
                            : 'text-slate-600 hover:text-purple-700 hover:bg-purple-50/80'
                        )}
                      >
                        <Film className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600" />
                        <span>GIF</span>
                      </button>

                      {showGifPopover && (
                        <div className="absolute left-0 sm:left-auto sm:right-0 bottom-full mb-2 z-40 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                              <Film className="w-3.5 h-3.5 text-purple-600" />
                              Choose a GIF
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowGifPopover(false)}
                              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={gifSearch}
                              onChange={(e) => setGifSearch(e.target.value)}
                              placeholder="Search GIPHY (e.g. coding, debug)..."
                              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-400 focus:ring-1 focus:ring-purple-300 outline-none text-slate-800 placeholder:text-slate-400"
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pr-0.5">
                            {gifLoading ? (
                              Array.from({ length: 9 }).map((_, i) => (
                                <div key={i} className="aspect-video bg-slate-100 rounded-lg animate-pulse" />
                              ))
                            ) : gifResults.length > 0 ? (
                              gifResults.map((gif) => (
                                <button
                                  key={gif.id}
                                  type="button"
                                  onClick={() => handleAttachGif(gif.url)}
                                  className="relative aspect-video rounded-lg overflow-hidden bg-slate-950 hover:ring-2 hover:ring-purple-500 transition cursor-pointer group"
                                  title={gif.title}
                                >
                                  <img
                                    src={gif.previewUrl}
                                    alt={gif.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-150"
                                  />
                                </button>
                              ))
                            ) : (
                              <div className="col-span-3 py-4 text-center text-xs text-slate-400">
                                No GIFs found. Enter direct URL below.
                              </div>
                            )}
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5">
                            <input
                              type="url"
                              value={gifFallbackUrl}
                              onChange={(e) => setGifFallbackUrl(e.target.value)}
                              placeholder="Or paste direct GIF link..."
                              className="flex-1 text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-400 outline-none text-slate-800 placeholder:text-slate-400"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (gifFallbackUrl.trim()) {
                                  handleAttachGif(gifFallbackUrl.trim());
                                  setGifFallbackUrl('');
                                }
                              }}
                              disabled={!gifFallbackUrl.trim()}
                              className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-semibold rounded-lg transition disabled:opacity-40 cursor-pointer"
                            >
                              Attach
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Post Thread Submit Button */}
                  <div className="flex items-center gap-3 ml-auto">
                    <button
                      type="button"
                      onClick={handleCreatePost}
                      disabled={isSubmitting || !composerBody.trim()}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-xl shadow-md transition-all cursor-pointer',
                        (isSubmitting || !composerBody.trim()) && 'opacity-60 cursor-not-allowed hover:bg-emerald-600',
                        !isSubmitting && composerBody.trim() && 'hover:bg-emerald-700 hover:shadow-lg active:scale-95'
                      )}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Posting...</span>
                        </>
                      ) : (
                        <span>Post Thread</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Filter & Sorting Row: Exact replica of reference/home-feed.html */}
          <div
            className="flex items-center justify-between text-xs text-slate-500 px-1 py-1 flex-wrap gap-2"
            data-purpose="feed-sorting"
          >
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => handleSortChange('latest')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl border transition flex items-center gap-1.5 cursor-pointer shadow-xs',
                  activeSort === 'latest'
                    ? 'font-semibold text-slate-900 bg-white border-slate-200'
                    : 'font-medium hover:bg-white text-slate-600 hover:text-slate-900 border-transparent'
                )}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Latest</span>
              </button>

              <button
                type="button"
                onClick={() => handleSortChange('trending')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl border transition flex items-center gap-1.5 cursor-pointer shadow-xs',
                  activeSort === 'trending'
                    ? 'font-semibold text-slate-900 bg-white border-slate-200'
                    : 'font-medium hover:bg-white text-slate-600 hover:text-slate-900 border-transparent'
                )}
              >
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span>Trending</span>
              </button>

              <button
                type="button"
                onClick={() => handleSortChange('votes')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl border transition flex items-center gap-1.5 cursor-pointer shadow-xs',
                  activeSort === 'votes'
                    ? 'font-semibold text-slate-900 bg-white border-slate-200'
                    : 'font-medium hover:bg-white text-slate-600 hover:text-slate-900 border-transparent'
                )}
              >
                <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                <span>Most Voted</span>
              </button>

              <button
                type="button"
                onClick={() => handleSortChange('unanswered')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl border transition flex items-center gap-1.5 cursor-pointer shadow-xs',
                  activeSort === 'unanswered'
                    ? 'font-semibold text-slate-900 bg-white border-slate-200'
                    : 'font-medium hover:bg-white text-slate-600 hover:text-slate-900 border-transparent'
                )}
              >
                <HelpCircle className="w-3.5 h-3.5 text-sky-500" />
                <span>Unanswered</span>
              </button>
            </div>

            {/* Media Type Dropdown Selector */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <select
                value={activeMediaType}
                onChange={(e) => handleMediaTypeChange(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-8 font-medium text-slate-700 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs cursor-pointer outline-none"
              >
                <option value="none">All Media Types</option>
                <option value="code">Code Snippets</option>
                <option value="image">Images</option>
                <option value="video">Videos</option>
                <option value="gif">GIFs</option>
                <option value="poll">Polls</option>
                <option value="doc">Docs</option>
              </select>
            </div>
          </div>

          {/* Active Search / Tag Filter Indicator */}
          {(urlSearch || urlTag) && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-indigo-50/80 border border-indigo-200/80 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-indigo-950">
                <Search className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="font-medium">Filtering feed:</span>
                {urlSearch && (
                  <span className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 font-mono font-semibold text-indigo-700">
                    "{urlSearch}"
                  </span>
                )}
                {urlTag && (
                  <span className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 font-mono font-semibold text-emerald-700">
                    #{urlTag}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleClearUrlFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold transition cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
          )}

          {/* Feed Content Area */}
          {loading ? (
            <div className="space-y-4">
              <PostSkeleton />
              <PostSkeleton />
              <PostSkeleton />
            </div>
          ) : error ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-800">{error}</p>
              <button
                type="button"
                onClick={() => fetchFeed(true, null, 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-white text-rose-700 border border-rose-200 hover:bg-rose-100 transition shadow-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Loading</span>
              </button>
            </div>
          ) : questions.length === 0 ? (
            activeTab === 'following' && !urlSearch && !urlTag ? (
              <EmptyFollowingSuggestions
                onRefresh={() => fetchFeed(true, null, 1)}
                onSwitchToDiscover={() => handleTabChange('discover')}
              />
            ) : (
              /* Friendly Empty State */
              <div className="bg-white rounded-2xl p-10 border border-slate-200/90 text-center shadow-card space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                  <Users className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    No matching posts found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Try clearing your search, tag, or media filters or switching sort orders to see more posts.
                  </p>
                </div>

                <div className="pt-2 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMediaType('none');
                      setActiveSort('latest');
                      if (urlSearch || urlTag) {
                        handleClearUrlFilters();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                  >
                    <span>Reset All Filters</span>
                  </button>
                </div>
              </div>
            )
          ) : activeTab === 'communities' ? (
            /* All Communities Grouped Mode */
            <div className="space-y-8">
              {groupedCommunities.map(({ community, posts }) => (
                <div key={community._id} className="space-y-3.5">
                  {/* Community Header Banner */}
                  <div
                    className="flex items-center justify-between p-3.5 rounded-2xl border bg-white shadow-xs"
                    style={{
                      borderLeftWidth: '4px',
                      borderLeftColor: community.baseColor || '#10b981',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs"
                        style={{
                          backgroundColor: `${community.baseColor || '#10b981'}20`,
                          color: community.baseColor || '#059669',
                        }}
                      >
                        {community.name ? community.name.charAt(0) : '#'}
                      </div>
                      <div>
                        <Link
                          to={`/communities/${community.slug}`}
                          className="font-bold text-sm text-slate-900 hover:text-emerald-700 transition"
                        >
                          {community.name}
                        </Link>
                        <div className="text-[11px] text-slate-400 font-mono">
                          ask/{community.slug}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                      {posts.length} {posts.length === 1 ? 'post' : 'posts'}
                    </span>
                  </div>

                  {/* Community Feed Cards */}
                  <div className="space-y-4">
                    {posts.map((post) => (
                      <PostCard
                        key={post._id}
                        post={post}
                        onTagClick={(tag) => navigate(`/?tag=${encodeURIComponent(tag)}`)}
                        onHidePost={handleHidePost}
                        onPostUpdated={handlePostUpdated}
                        onPostDeleted={handlePostDeleted}
                        activeMenuId={activeMenuId}
                        onToggleMenu={setActiveMenuId}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Linear Stream for Following & Discover */
            <div className="space-y-4">
              {questions.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onTagClick={(tag) => navigate(`/?tag=${encodeURIComponent(tag)}`)}
                  onHidePost={handleHidePost}
                  onPostUpdated={handlePostUpdated}
                  onPostDeleted={handlePostDeleted}
                  activeMenuId={activeMenuId}
                  onToggleMenu={setActiveMenuId}
                />
              ))}
            </div>
          )}

          {/* Load More Button (Cursor-based Pagination) */}
          {hasMore && !loading && (
            <div className="pt-4 pb-8 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={handleLoadMore}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                    <span>Loading more threads...</span>
                  </>
                ) : (
                  <span>Load More</span>
                )}
              </button>
            </div>
          )}
        </main>

        {/* Right Sidebar Column (Preserved, edge docked) */}
        {rightSidebarOpen && (
          <div className="w-full lg:w-80 xl:w-84 2xl:w-96 shrink-0 sticky top-[68px] max-h-[calc(100vh-5rem)] overflow-hidden transition-all duration-300 animate-in fade-in-50">
            <RightSidebar onTagClick={(tag) => navigate(`/?tag=${encodeURIComponent(tag)}`)} />
          </div>
        )}

        {/* Collapsed Right Rail Re-open Handle */}
        {!rightSidebarOpen && (
          <button
            type="button"
            onClick={toggleRightSidebar}
            className="hidden lg:flex fixed right-0 top-24 z-20 items-center gap-1.5 py-1.5 px-2 bg-white hover:bg-slate-50 border border-r-0 border-slate-200/90 rounded-l-xl shadow-sm text-slate-500 hover:text-emerald-700 transition-all text-xs font-medium cursor-pointer group"
            title="Expand Context Rail"
          >
            <PanelRightOpen className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider hidden group-hover:inline">
              Info
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
