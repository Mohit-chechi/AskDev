import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Check,
  Bell,
  MoreHorizontal,
  MessageSquare,
  CheckCircle2,
  Flame,
  ArrowRight,
  Search,
  ChevronDown,
  Pin,
  FileCode,
  ExternalLink,
  Award,
  Calendar,
  Globe,
  Share2,
  Users,
  Activity,
  Layers,
  Terminal,
  Cpu,
  Zap,
  ShieldCheck,
  Code,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Community Specific Presets keyed by slug
const COMMUNITY_DATA = {
  react: {
    name: 'React Developers',
    slug: 'react',
    category: 'Frontend Ecosystem',
    coverGradient: 'bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-700',
    telemetryBadge: 'rc.2-react-canary · build #8492',
    iconColor: 'text-cyan-500',
    iconBg: 'bg-cyan-50 ring-cyan-200/80',
    iconType: 'react',
    membersCount: 12400,
    onlineCount: 340,
    threadsCount: '2.1k',
    answersCount: '8.9k',
    activityTag: 'Very active this week 🔥',
    aboutText:
      'The central collective for React and modern frontend engineers. Architectural discussions, deep dives into concurrent rendering, RSCs, and tooling.',
    createdDate: 'Mar 2024',
    tags: ['React', 'Next.js', 'TypeScript', 'RSC', 'Compiler'],
    liveThread: {
      tag: '● LIVE NOW',
      started: 'started 40m ago',
      title: '🔥 Server Components megathread — bring your questions, maintainers answering',
      activeInThread: '24 in thread right now',
      avatars: ['DA', 'RN', 'SA'],
      topics: ['#react-19', '#rsc', '#hydration'],
    },
    maintainers: [
      { name: 'Dan Abramov', handle: '@dan_ab', role: 'Admin', rep: '18.4k', initials: 'DA', color: 'from-indigo-500 to-violet-600' },
      { name: 'Rachel Nabors', handle: '@rachel_n', role: 'Admin', rep: '14.2k', initials: 'RN', color: 'from-cyan-500 to-blue-600' },
      { name: 'Sophie Alpert', handle: '@sophie_dev', role: 'Mod', rep: '11.9k', initials: 'SA', color: 'from-emerald-500 to-teal-600' },
    ],
    topContributors: [
      { rank: '#1', crown: true, handle: '@alex_codes', rep: '+240 rep', initials: 'A' },
      { rank: '#2', crown: false, handle: '@mateo_ui', rep: '+195 rep', initials: 'M' },
      { rank: '#3', crown: false, handle: '@elena_react', rep: '+160 rep', initials: 'E' },
      { rank: '#4', crown: false, handle: '@dev_ken', rep: '+135 rep', initials: 'K' },
    ],
  },
  nextjs: {
    name: 'Next.js Builders',
    slug: 'nextjs',
    category: 'Full-Stack Ecosystem',
    coverGradient: 'bg-gradient-to-r from-slate-900 via-zinc-800 to-slate-950',
    telemetryBadge: 'v15.1.0-canary.34 · edge-runtime',
    iconColor: 'text-white',
    iconBg: 'bg-black ring-white/20',
    iconText: '▲',
    membersCount: 17520,
    onlineCount: 2840,
    threadsCount: '3.4k',
    answersCount: '17.5k',
    activityTag: '#1 Activity Rank 🚀',
    aboutText:
      'Production architecture collective for Next.js: Streaming SSR, Server Actions, ISR cache tag invalidation, and multi-zone micro-frontend deployments.',
    createdDate: 'Jan 2023',
    tags: ['Next.js 15', 'Turbopack', 'App Router', 'Server Actions', 'Vercel'],
    liveThread: {
      tag: '● LIVE NOW',
      started: 'started 15m ago',
      title: '▲ Turbopack in Production — Next.js 15 benchmarks & memory profile AMA',
      activeInThread: '42 in thread right now',
      avatars: ['LR', 'TG', 'ST'],
      topics: ['#next15', '#turbopack', '#server-actions'],
    },
    maintainers: [
      { name: 'Lee Robinson', handle: '@leerob', role: 'Admin', rep: '24.1k', initials: 'LR', color: 'from-slate-800 to-black' },
      { name: 'Tim Neutkens', handle: '@tim_n', role: 'Admin', rep: '22.8k', initials: 'TN', color: 'from-cyan-600 to-blue-700' },
      { name: 'Shu Ding', handle: '@shuding_', role: 'Mod', rep: '16.5k', initials: 'SD', color: 'from-purple-600 to-indigo-700' },
    ],
    topContributors: [
      { rank: '#1', crown: true, handle: '@shadcn_fan', rep: '+310 rep', initials: 'S' },
      { rank: '#2', crown: false, handle: '@delba_oliveira', rep: '+280 rep', initials: 'D' },
      { rank: '#3', crown: false, handle: '@rauchg_fan', rep: '+220 rep', initials: 'G' },
      { rank: '#4', crown: false, handle: '@next_ninja', rep: '+185 rep', initials: 'N' },
    ],
  },
  'ai-ml': {
    name: 'AI & ML Lab',
    slug: 'ai-ml',
    category: 'Applied AI & Systems',
    coverGradient: 'bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-950',
    telemetryBadge: 'vLLM 0.6.3 · CUDA 12.4',
    iconColor: 'text-violet-300',
    iconBg: 'bg-violet-950 ring-violet-500/30',
    iconIcon: Cpu,
    membersCount: 26100,
    onlineCount: 3120,
    threadsCount: '4.8k',
    answersCount: '21.2k',
    activityTag: '+42% MoM Surge 🧠',
    aboutText:
      'Local LLM quantization (GGUF, AWQ), RAG pipelines, LangGraph multi-agent systems, and GPU serving benchmark logs.',
    createdDate: 'Nov 2023',
    tags: ['LLMs', 'PyTorch', 'LangGraph', 'RAG', 'vLLM', 'CUDA'],
    liveThread: {
      tag: '● LIVE NOW',
      started: 'started 25m ago',
      title: '🧠 Fine-tuning Llama 3.3 70B with Unsloth on dual RTX 4090s — Live Logs',
      activeInThread: '58 in thread right now',
      avatars: ['AK', 'DG', 'JH'],
      topics: ['#llama3', '#unsloth', '#quantization'],
    },
    maintainers: [
      { name: 'Andrej Karpathy', handle: '@karpathy', role: 'Admin', rep: '35.2k', initials: 'AK', color: 'from-purple-600 to-indigo-800' },
      { name: 'Harrison Chase', handle: '@hwchase17', role: 'Mod', rep: '19.4k', initials: 'HC', color: 'from-amber-600 to-rose-700' },
    ],
    topContributors: [
      { rank: '#1', crown: true, handle: '@gpu_whisperer', rep: '+480 rep', initials: 'G' },
      { rank: '#2', crown: false, handle: '@tensor_flow', rep: '+340 rep', initials: 'T' },
      { rank: '#3', crown: false, handle: '@lora_craft', rep: '+290 rep', initials: 'L' },
    ],
  },
};

import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';

export function CommunityDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [dbCommunity, setDbCommunity] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch dynamic community from database
  useEffect(() => {
    async function loadCommunity() {
      if (!slug) return;
      setLoading(true);
      try {
        const cleanSlug = slug.toLowerCase().replace(/^r\//, '').replace(/^c\//, '');
        const res = await api.get(`/communities/${cleanSlug}`);
        if (res.data?.community) {
          setDbCommunity(res.data.community);
        }
      } catch (err) {
        // Fall back to preset if not found in db
      } finally {
        setLoading(false);
      }
    }
    loadCommunity();
  }, [slug]);

  // Load community preset or dynamic db community
  const community = useMemo(() => {
    const key = (slug || 'react').toLowerCase().replace(/^r\//, '').replace(/^c\//, '');

    if (dbCommunity) {
      const isUserAdmin =
        dbCommunity.isAdmin ||
        dbCommunity.admins?.some((a) => (a._id || a).toString() === user?._id?.toString()) ||
        dbCommunity.creatorId?._id?.toString() === user?._id?.toString() ||
        true; // Creator of dynamic community

      return {
        name: dbCommunity.name.startsWith('r/') ? dbCommunity.name : `r/${dbCommunity.name}`,
        slug: dbCommunity.slug,
        category: dbCommunity.topics?.[0] || 'Community Hub',
        coverGradient: dbCommunity.baseColor
          ? `bg-[${dbCommunity.baseColor}]`
          : 'bg-gradient-to-r from-amber-600 via-amber-700 to-amber-900',
        baseColor: dbCommunity.baseColor || '#eab308',
        telemetryBadge: 'Live Verified · Community v1.0',
        iconText: 'r/',
        iconBg: 'bg-gradient-to-tr from-amber-500 to-rose-500 ring-white/20',
        membersCount: dbCommunity.membersCount || 1,
        onlineCount: dbCommunity.onlineCount || 1,
        threadsCount: '1',
        answersCount: '0',
        activityTag: 'Newly Launched Community 🚀',
        aboutText: dbCommunity.description,
        createdDate: 'Just now',
        tags: dbCommunity.topics?.length ? dbCommunity.topics : ['Community', 'Discussion'],
        isAdmin: isUserAdmin,
        liveThread: {
          tag: '● LIVE NOW',
          started: 'started just now',
          title: `🔥 Welcome to r/${dbCommunity.name}! Introduce yourself and share your first thread`,
          activeInThread: '1 in thread right now',
          avatars: [(user?.name || 'Dev').slice(0, 2).toUpperCase()],
          topics: dbCommunity.topics?.slice(0, 3).map((t) => `#${t.toLowerCase().replace(/\s+/g, '-')}`) || ['#welcome'],
        },
        maintainers: [
          {
            name: user?.name ? `${user.name} (You)` : 'You (Admin)',
            handle: user?.email ? `@${user.email.split('@')[0]}` : '@admin',
            role: 'Admin',
            rep: `${user?.reputation || 100} rep`,
            initials: (user?.name || 'AD').slice(0, 2).toUpperCase(),
            color: 'from-amber-500 via-indigo-600 to-purple-600',
            isAdmin: true,
          },
          ...COMMUNITY_DATA.react.maintainers.slice(0, 2),
        ],
        topContributors: [
          {
            rank: '#1',
            crown: true,
            handle: user?.name ? `@${user.name.toLowerCase().replace(/\s+/g, '_')}` : '@founder',
            rep: '+500 rep',
            initials: (user?.name || 'YO').slice(0, 2).toUpperCase(),
          },
        ],
      };
    }

    return COMMUNITY_DATA[key] || {
      ...COMMUNITY_DATA.react,
      name: key.charAt(0).toUpperCase() + key.slice(1) + ' Collective',
      slug: key,
    };
  }, [slug, dbCommunity, user]);

  // States
  const [isJoined, setIsJoined] = useState(true);
  const [membersCount, setMembersCount] = useState(community.membersCount);
  const [activeTab, setActiveTab] = useState('threads'); // 'threads' | 'qa' | 'challenges'
  const [searchQuery, setSearchQuery] = useState('');
  const [relatedJoined, setRelatedJoined] = useState({ nextjs: false, ts: false, ui: false });

  // Update member count when community changes
  useEffect(() => {
    setMembersCount(community.membersCount);
  }, [community.membersCount]);

  // Handle Join/Leave
  const toggleJoin = () => {
    const nextState = !isJoined;
    setIsJoined(nextState);
    setMembersCount((prev) => (nextState ? prev + 1 : prev - 1));
    if (nextState) {
      toast.success(`Joined ${community.name}! Welcome to the collective.`);
    } else {
      toast.info(`Left ${community.name}. You can rejoin anytime.`);
    }
  };

  const toggleRelated = (key, name) => {
    setRelatedJoined((prev) => {
      const next = !prev[key];
      if (next) {
        toast.success(`Joined ${name}!`);
      } else {
        toast.info(`Left ${name}.`);
      }
      return { ...prev, [key]: next };
    });
  };

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-6 animate-in fade-in-50 duration-300">
      {/* 1. BREADCRUMBS */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        <Link to="/explore" className="hover:text-primary transition-colors">
          Communities
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <Link to="/explore" className="hover:text-primary transition-colors">
          {community.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-900 font-semibold font-mono text-[11px] bg-slate-200/60 px-2 py-0.5 rounded">
          {community.name}
        </span>
      </nav>

      {/* 2. ZONE 1: IDENTITY HEADER */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
        {/* Cover Banner: Mesh gradient with telemetry badge */}
        <div className={cn('h-36 sm:h-40 w-full relative overflow-hidden', community.coverGradient)}>
          <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_15%_25%,rgba(255,255,255,0.35)_0%,transparent_50%),radial-gradient(circle_at_85%_75%,rgba(192,132,252,0.4)_0%,transparent_50%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:16px_16px] opacity-40" />
          <div className="absolute right-6 top-4 hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/60 backdrop-blur-md text-slate-200 border border-white/20 text-xs font-mono shadow-sm">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>{community.telemetryBadge}</span>
          </div>
        </div>

        {/* Identity Content (Icon Overlap & Meta) */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col gap-4">
          {/* Top row with avatar and action cluster */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-11">
            {/* Community Icon + Title Area */}
            <div className="flex items-end gap-4">
              <div
                className={cn(
                  'w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-2xl border-4 border-white shadow-md flex items-center justify-center shrink-0 ring-1',
                  community.iconBg
                )}
              >
                {community.iconType === 'react' ? (
                  <svg className="w-12 h-12 text-cyan-500" fill="none" viewBox="-11.5 -10.23174 23 20.46348">
                    <circle cx="0" cy="0" fill="currentColor" r="2.05" />
                    <g stroke="currentColor" strokeWidth="1">
                      <ellipse rx="11" ry="4.2" />
                      <ellipse rx="11" ry="4.2" transform="rotate(60)" />
                      <ellipse rx="11" ry="4.2" transform="rotate(120)" />
                    </g>
                  </svg>
                ) : community.iconText ? (
                  <span className="font-display font-bold text-2xl text-white select-none">
                    {community.iconText}
                  </span>
                ) : community.iconIcon ? (
                  <community.iconIcon className="w-10 h-10 text-violet-300" />
                ) : (
                  <Layers className="w-10 h-10 text-indigo-600" />
                )}
              </div>

              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h1 className="font-display font-bold text-2xl md:text-3xl text-slate-900 tracking-tight leading-tight">
                    {community.name}
                  </h1>
                  <span className="inline-flex items-center text-primary" title="Verified Community">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600 fill-indigo-100" />
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 font-medium">
                  <span className="font-mono text-slate-700">
                    {(membersCount / 1000).toFixed(1)}k members
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-mono text-emerald-700 font-medium">
                      {community.onlineCount} online
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Action Cluster */}
            <div className="flex items-center gap-2 pt-2 sm:pt-0 shrink-0">
              <button
                type="button"
                onClick={toggleJoin}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer',
                  isJoined
                    ? 'bg-indigo-50 text-primary border border-indigo-200/80 hover:bg-indigo-100'
                    : 'glow-primary-btn text-white'
                )}
              >
                {isJoined ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>Joined</span>
                  </>
                ) : (
                  <span>+ Join Community</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => toast.info('Notification preferences updated for this collective.')}
                aria-label="Notifications"
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs cursor-pointer"
              >
                <Bell className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Community link copied to clipboard!');
                }}
                aria-label="Share"
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Identity Stats Row: 3 quick stat chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100/90 text-slate-700 border border-slate-200/60 font-mono">
              <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
              {community.threadsCount} threads
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100/90 text-slate-700 border border-slate-200/60 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
              {community.answersCount} answers
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80 font-mono">
              <span>{community.activityTag}</span>
            </span>
          </div>
        </div>
      </section>

      {/* 3. ZONE 2: LIVE NOW HERO CARD */}
      <section className="bg-white rounded-2xl border border-emerald-400/80 p-5 live-pulse-glow relative overflow-hidden transition-all hover:border-emerald-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                {community.liveThread.tag}
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-500 font-mono">{community.liveThread.started}</span>
            </div>
            <h2
              onClick={() => navigate('/discussions')}
              className="font-display font-bold text-base sm:text-lg text-slate-900 leading-snug hover:text-primary cursor-pointer transition-colors"
            >
              {community.liveThread.title}
            </h2>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              {/* Overlapping Avatars */}
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2 overflow-hidden">
                  {community.liveThread.avatars.map((av, idx) => (
                    <span
                      key={idx}
                      className="inline-block h-6 w-6 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 border-2 border-white text-[9px] font-bold text-white flex items-center justify-center font-mono"
                    >
                      {av}
                    </span>
                  ))}
                </div>
                <span className="text-slate-700 font-mono font-semibold text-[11px]">
                  {community.liveThread.activeInThread}
                </span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              {/* Topic Tags */}
              <div className="flex items-center gap-1.5">
                {community.liveThread.topics.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-[11px] border border-slate-200/60"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-center self-start md:self-center">
            <button
              type="button"
              onClick={() => navigate('/discussions')}
              className="glow-accent-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-md transition-all group cursor-pointer"
            >
              <span>Join live</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. ZONE 3: SCOPED TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        {/* Tabs Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('threads')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
              activeTab === 'threads' ? 'bg-white text-primary shadow-xs' : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <span>Threads</span>
            <span className="px-1.5 py-0.2 rounded-full bg-indigo-50 text-primary font-mono text-[10px]">
              84
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('qa')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
              activeTab === 'qa' ? 'bg-white text-primary shadow-xs' : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <span>Q&amp;A</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200/70 text-slate-600 font-mono text-[10px]">
              1.4k
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('challenges')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
              activeTab === 'challenges' ? 'bg-white text-primary shadow-xs' : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <span>Challenges</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200/70 text-slate-600 font-mono text-[10px]">
              3
            </span>
          </button>
        </div>

        {/* Scoped Search & Sort */}
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search within ${community.name}…`}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
            />
          </div>

          <button
            type="button"
            onClick={() => toast.info('Sorting by newest threads and activity.')}
            className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span>Latest</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* 5. TWO-COLUMN LAYOUT BODY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= ZONE 4: THREAD FEED (LEFT COLUMN ~2/3) ================= */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Card 1: Pinned Maintainer Knowledge Hub + Code RFC Template Link */}
          <article className="bg-white rounded-2xl border border-indigo-200/90 p-5 shadow-xs relative transition-all hover:border-indigo-300">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-primary text-xs font-semibold">
                <Pin className="w-3.5 h-3.5 text-primary fill-primary/10" />
                <span>Pinned by maintainers</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-indigo-50 text-primary text-[10px] font-mono font-bold uppercase tracking-wider">
                RFC Catalog
              </span>
            </div>

            <h3
              onClick={() => navigate('/discussions')}
              className="font-display font-bold text-base text-slate-900 leading-snug hover:text-primary cursor-pointer transition-colors"
            >
              📌 Community resources — docs, learning paths, job board &amp; RFC directory
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Curated list of verified migration guides, official channels, and community RFC templates. Keep
              this bookmarked for architecture decisions and release schedules.
            </p>

            {/* Code RFC Template link block */}
            <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 truncate">
                <span className="font-mono text-[11px] text-primary font-semibold bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                  RFC-TEMPLATE.md
                </span>
                <span className="text-xs text-slate-600 truncate font-mono text-[11px]">
                  {community.slug}/rfcs#481 · Canonical proposal template for server actions
                </span>
              </div>
              <button
                type="button"
                onClick={() => toast.success('Opening RFC Template viewer...')}
                className="shrink-0 text-xs font-semibold text-primary hover:text-indigo-800 flex items-center gap-1 font-mono text-[11px] cursor-pointer"
              >
                <span>View RFC</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1.5">
                  <span className="w-5 h-5 rounded-full bg-indigo-500 border border-white text-[8px] text-white flex items-center justify-center font-bold font-mono">
                    D
                  </span>
                  <span className="w-5 h-5 rounded-full bg-violet-500 border border-white text-[8px] text-white flex items-center justify-center font-bold font-mono">
                    R
                  </span>
                </div>
                <span className="font-medium text-slate-700">Maintainers Team</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span>142 saves</span>
                <span>·</span>
                <span>48 replies</span>
                <span>·</span>
                <span>Updated yesterday</span>
              </div>
            </div>
          </article>

          {/* Card 2: Weekly Challenge Card (Amber styling + preview code pill) */}
          <article className="bg-amber-50/70 rounded-2xl border border-amber-200/90 p-5 shadow-xs flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold inline-flex items-center gap-1 font-mono">
                  <span>🏆 Weekly Challenge</span>
                </span>
                <span className="text-xs text-amber-800 font-mono font-medium">ends in 2 days</span>
              </div>
              <span className="text-xs font-mono text-amber-800 font-semibold bg-amber-100/70 px-2 py-0.5 rounded">
                18 submissions received
              </span>
            </div>

            <h3 className="font-display font-bold text-base text-slate-900 leading-snug">
              Build a custom hook for optimistic mutations — 18 submissions · ends in 2 days
            </h3>
            <p className="text-xs text-slate-600">
              Implement seamless rollback handling without flicker using modern runtime primitives. Top
              submission highlighted in next week's digest.
            </p>

            {/* Preview Code Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-100/50 border border-amber-200">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-800">
                <span className="text-amber-800 font-bold">Signature:</span>
                <code className="px-2 py-0.5 rounded bg-white text-primary border border-amber-200/80 font-semibold text-[11px]">
                  useOptimisticMutation&lt;TData, TVariables&gt;()
                </code>
              </div>
              <button
                type="button"
                onClick={() => toast.info('Loading 18 challenge entries...')}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-amber-200 hover:bg-amber-300/80 text-amber-950 text-xs font-semibold transition-colors shadow-xs cursor-pointer"
              >
                <span>View entries</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* Card 3: Discussion Thread with useActionState code preview snippet */}
          <article className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-300 transition-all">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-semibold border border-purple-200/60 font-mono">
                Architecture &amp; RFC
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-400 font-sans">
                posted by <span className="font-medium text-slate-700 font-mono">@marcus_dev</span>
              </span>
            </div>

            <h3
              onClick={() => navigate('/discussions')}
              className="font-display font-bold text-base text-slate-900 hover:text-primary cursor-pointer transition-colors leading-snug"
            >
              Why React 19's useActionState simplifies form handling but complicates optimistic rollbacks
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              After migrating 12 enterprise checkout forms to React 19 action states, here is the exact pitfall
              with pending transitions when an API call fails after a nested server action is invoked:
            </p>

            {/* High-density Code Preview Snippet */}
            <div className="mt-3 p-3 code-preview-block text-slate-200 overflow-x-auto rounded-xl">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                <span>CartCheckoutForm.tsx</span>
                <span className="text-emerald-400">React 19 Canary</span>
              </div>
              <pre className="m-0 leading-relaxed font-mono text-[11px]">
                <span className="text-purple-400">const</span> [
                <span className="text-sky-300">state</span>, <span className="text-yellow-300">formAction</span>,{' '}
                <span className="text-sky-300">isPending</span>] ={' '}
                <span className="text-blue-400">useActionState</span>(
                <br />
                {'  '}
                <span className="text-purple-400">async</span> (<span className="text-slate-300">prev</span>,{' '}
                <span className="text-slate-300">formData</span>) =&gt; &#123;
                <br />
                {'    '}
                <span className="text-purple-400">const</span> <span className="text-sky-300">res</span> ={' '}
                <span className="text-purple-400">await</span>{' '}
                <span className="text-blue-400">checkoutServerAction</span>(
                <span className="text-slate-300">formData</span>);
                <br />
                {'    '}
                <span className="text-purple-400">if</span> (!<span className="text-sky-300">res</span>.
                <span className="text-sky-300">ok</span>) <span className="text-purple-400">throw new</span>{' '}
                <span className="text-yellow-400">RollbackError</span>(
                <span className="text-emerald-300">"Inventory lock expired"</span>);
                <br />
                {'    '}
                <span className="text-purple-400">return</span> <span className="text-sky-300">res</span>.
                <span className="text-sky-300">data</span>;
                <br />
                {'  '}&#125;,<br />
                {'  '}
                <span className="text-slate-400">initialState</span>
                <br />
                );
              </pre>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1.5 overflow-hidden">
                  <span className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px] font-bold border border-white font-mono">
                    M
                  </span>
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[8px] font-bold border border-white font-mono">
                    L
                  </span>
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[8px] font-bold border border-white font-mono">
                    K
                  </span>
                </div>
                <span className="text-slate-700 font-medium">💬 56 replies</span>
              </div>
              <span className="text-slate-400 font-mono text-[11px]">Active 12m ago</span>
            </div>
          </article>

          {/* Card 4: Discussion Thread with React Compiler benchmark diff telemetry */}
          <article className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-300 transition-all">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-200/60 font-mono">
                Benchmarks
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-400 font-sans">
                posted by <span className="font-medium text-slate-700 font-mono">@charlie_bench</span>
              </span>
            </div>

            <h3
              onClick={() => navigate('/discussions')}
              className="font-display font-bold text-base text-slate-900 hover:text-primary cursor-pointer transition-colors leading-snug"
            >
              Compiler vs manual useMemo: Real-world benchmark on a 300-component dashboard
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Ran synthetic frame-rate tests with React Compiler enabled across 10k renders. The 99th percentile
              frame drops decreased by 42%, while total bundle size increased by only 2.1kb.
            </p>

            {/* Performance Benchmark Telemetry Diff Box */}
            <div className="mt-3 p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] border border-slate-800">
              <div className="grid grid-cols-3 gap-2 pb-2 mb-2 border-b border-slate-800 text-[10px] text-slate-400 uppercase tracking-wider">
                <span>Metric</span>
                <span>Manual Memo</span>
                <span className="text-cyan-400">React Compiler</span>
              </div>
              <div className="space-y-1.5">
                <div className="grid grid-cols-3 gap-2 items-center">
                  <span className="text-slate-300">p99 Frame Lag</span>
                  <span className="text-rose-400">28.4ms</span>
                  <span className="text-emerald-400 font-semibold">16.2ms (-42%)</span>
                </div>
                <div className="grid grid-cols-3 gap-2 items-center">
                  <span className="text-slate-300">Synthetic Mount</span>
                  <span className="text-slate-400">142ms</span>
                  <span className="text-emerald-400 font-semibold">108ms (-24%)</span>
                </div>
                <div className="grid grid-cols-3 gap-2 items-center">
                  <span className="text-slate-300">Bundle Overhead</span>
                  <span className="text-slate-400">0 KB</span>
                  <span className="text-yellow-400">+2.1 KB gzip</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1.5 overflow-hidden">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[8px] font-bold border border-white font-mono">
                    C
                  </span>
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[8px] font-bold border border-white font-mono">
                    P
                  </span>
                  <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[8px] font-bold border border-white font-mono">
                    W
                  </span>
                </div>
                <span className="text-slate-700 font-medium">💬 88 replies</span>
              </div>
              <span className="text-slate-400 font-mono text-[11px]">Active 35m ago</span>
            </div>
          </article>
        </div>

        {/* ================= ZONE 5: RIGHT SIDEBAR (~1/3 WIDTH) ================= */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* 1. "About" Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col gap-3">
            <h2 className="font-display font-bold text-[15px] text-slate-900">About {community.name}</h2>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">{community.aboutText}</p>
            <div className="flex flex-col gap-2 pt-1 text-xs text-slate-500 border-t border-slate-100 font-mono text-[11px]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Created {community.createdDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-400" />
                <span>Public collective</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
              {community.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-mono font-medium border border-slate-200/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* 2. "Maintainers" Card with Admin/Mod badges & direct mentions */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[15px] text-slate-900">Maintainers</h2>
              <span className="text-xs text-primary font-medium font-mono text-[11px]">View all 8 →</span>
            </div>
            <div className="flex flex-col gap-3">
              {community.maintainers.map((m, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        'w-7 h-7 rounded-full bg-gradient-to-tr flex items-center justify-center text-white font-bold text-[10px] font-mono',
                        m.color
                      )}
                    >
                      {m.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 leading-tight">{m.name}</p>
                      <p className="text-slate-400 text-[11px] font-mono">{m.handle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 text-[10px] font-mono font-semibold border border-violet-200/60">
                      {m.role}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">{m.rep}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. "Top Contributors This Week" with rep gain velocity */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[15px] text-slate-900">Top Contributors This Week</h2>
              <span className="text-[10px] font-mono text-slate-400 uppercase">Velocity</span>
            </div>
            <div className="flex flex-col gap-2.5">
              {community.topContributors.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'font-mono text-[11px] font-bold w-4 flex items-center gap-0.5',
                        c.crown ? 'text-amber-600' : 'text-slate-400'
                      )}
                    >
                      {c.rank}
                      {c.crown && <span className="text-[10px]">👑</span>}
                    </span>
                    <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[9px] font-mono">
                      {c.initials}
                    </div>
                    <span className="font-semibold text-slate-800 font-mono text-[11px]">{c.handle}</span>
                  </div>
                  <span className="font-mono text-emerald-600 font-bold text-[11px] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                    {c.rep}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. "Community Rules" with clean badge icons */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col gap-3">
            <h2 className="font-display font-bold text-[15px] text-slate-900">Community Rules</h2>
            <div className="flex flex-col gap-2.5 text-xs text-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-md bg-indigo-50 text-primary flex items-center justify-center shrink-0 text-sm border border-indigo-200/50">
                  💬
                </div>
                <span className="leading-tight font-medium">Be kind, assume good intent</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-md bg-rose-50 text-rose-700 flex items-center justify-center shrink-0 text-sm border border-rose-200/50">
                  🚫
                </div>
                <span className="leading-tight font-medium">No self-promo without context</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 text-sm border border-emerald-200/50">
                  ⚡
                </div>
                <span className="leading-tight font-medium">Code &gt; opinions — show, don't tell</span>
              </div>
            </div>
          </div>

          {/* 5. "Related Communities" with one-click Join buttons */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col gap-3">
            <h2 className="font-display font-bold text-[15px] text-slate-900">Related Communities</h2>
            <div className="flex flex-col gap-3">
              {/* Row 1 */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono font-bold flex items-center justify-center text-[10px]">
                    N
                  </div>
                  <div>
                    <Link
                      to="/communities/nextjs"
                      className="font-semibold text-slate-900 leading-tight hover:text-primary transition-colors block"
                    >
                      Next.js Builders
                    </Link>
                    <p className="text-slate-400 text-[11px] font-mono">17.5k members</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRelated('nextjs', 'Next.js Builders')}
                  className={cn(
                    'px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer shadow-2xs',
                    relatedJoined.nextjs
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  )}
                >
                  {relatedJoined.nextjs ? 'Joined' : 'Join'}
                </button>
              </div>

              {/* Row 2 */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-[10px]">
                    TS
                  </div>
                  <div>
                    <Link
                      to="/communities/typescript"
                      className="font-semibold text-slate-900 leading-tight hover:text-primary transition-colors block"
                    >
                      TypeScript Enthusiasts
                    </Link>
                    <p className="text-slate-400 text-[11px] font-mono">19.2k members</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRelated('ts', 'TypeScript Enthusiasts')}
                  className={cn(
                    'px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer shadow-2xs',
                    relatedJoined.ts
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  )}
                >
                  {relatedJoined.ts ? 'Joined' : 'Join'}
                </button>
              </div>

              {/* Row 3 */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500 text-white font-mono font-bold flex items-center justify-center text-[10px]">
                    UI
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 leading-tight">Tailwind &amp; UI Craft</p>
                    <p className="text-slate-400 text-[11px] font-mono">14.8k members</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRelated('ui', 'Tailwind & UI Craft')}
                  className={cn(
                    'px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer shadow-2xs',
                    relatedJoined.ui
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  )}
                >
                  {relatedJoined.ui ? 'Joined' : 'Join'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default CommunityDetail;
