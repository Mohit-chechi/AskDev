import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/api/axios';
import {
  Sparkles,
  Flame,
  CheckCircle2,
  Rocket,
  BookmarkCheck,
  Search,
  Grid,
  List as ListIcon,
  Download,
  Plus,
  Terminal,
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Bookmark,
  Award,
  Activity,
  ChevronDown,
  ArrowRight,
  X,
  ExternalLink,
  MessageSquare,
  Users,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Static Data for Ecosystem Guilds matching user mockup
const INITIAL_GUILDS = [
  // TIER 1
  {
    id: 'nextjs',
    tier: 1,
    name: 'Next.js Builders',
    verifiedBadge: 'Vercel Verified',
    rankBadge: '#1 Activity Rank',
    domain: 'frontend',
    domainLabel: 'Frontend',
    urlSlug: 'nextjs.org/guild',
    logoText: '▲',
    logoBg: 'bg-black text-white border-white/20',
    bannerGradient: 'bg-slate-950',
    watermark: '▲',
    accentColor: 'cyan',
    subtitle: 'App Router, Turbopack, Server Actions & Edge Runtime',
    description:
      'Production architecture collective for Next.js 15: Streaming SSR, zero-bundle Server Actions, ISR cache tag invalidation, and multi-zone micro-frontend deployments.',
    stats: {
      questions: '17.5k',
      activeToday: '35 today',
      sla: '99.2% (11m avg)',
    },
    membersCount: 17520,
    onlineCount: 2840,
    tags: ['App Router', 'Turbopack', 'Server Actions', 'Edge Runtime'],
    joined: true,
    colSpan: 'md:col-span-8',
  },
  {
    id: 'ai-ml',
    tier: 1,
    name: 'AI & ML Lab',
    rankBadge: '+42% MoM',
    domain: 'ai',
    domainLabel: 'AI / ML',
    urlSlug: 'ai.devquery',
    logoIcon: Cpu,
    logoBg: 'bg-violet-600/30 text-violet-200 border-violet-400/40',
    bannerGradient: 'bg-gradient-to-br from-violet-950 via-slate-950 to-indigo-950',
    accentColor: 'violet',
    subtitle: '26.1k builders',
    description:
      'Local LLM quantization (GGUF, AWQ), RAG pipelines, LangGraph multi-agent systems, and GPU serving benchmark logs.',
    stats: {
      discussions: '128 active',
      sla: '97.8% (19m)',
    },
    membersCount: 26100,
    onlineCount: 3120,
    tags: ['LLMs', 'RAG', 'LangGraph', 'Quantization'],
    joined: false,
    colSpan: 'md:col-span-4',
  },

  // TIER 2
  {
    id: 'react',
    tier: 2,
    name: 'React Developers',
    tagBadge: 'Tier 1 Guild',
    domain: 'frontend',
    domainLabel: 'Frontend',
    urlSlug: 'react.devquery',
    logoIcon: Layers,
    logoBg: 'bg-cyan-950 text-cyan-400 border-cyan-400/30',
    bannerGradient: 'bg-slate-900',
    accentColor: 'cyan',
    subtitle: '14.2k questions answered',
    description:
      'Concurrent rendering, RSC hydration protocols, state machine patterns, and React Compiler optimizations.',
    stats: {
      sla: '14m (99.4%)',
      active: '42 today',
    },
    membersCount: 12400,
    onlineCount: 2400,
    unreadDiscussions: 12,
    tags: ['React 19', 'RSC', 'Hydration', 'Compiler'],
    joined: true,
    colSpan: 'md:col-span-4',
  },
  {
    id: 'typescript',
    tier: 2,
    name: 'TypeScript Enthusiasts',
    tagBadge: 'Compiler & Types',
    domain: 'frontend',
    domainLabel: 'Frontend',
    urlSlug: 'ts.devquery',
    logoText: 'TS',
    logoBg: 'bg-blue-600 text-white border-blue-400/40',
    bannerGradient: 'bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950',
    accentColor: 'blue',
    subtitle: '19.2k members',
    description:
      'Generics metaprogramming, AST codemods, strict type gymnastics, and zero-overhead nominal typing.',
    stats: {
      sla: '18m (98.6%)',
      active: '51 today',
    },
    membersCount: 19200,
    onlineCount: 1850,
    tags: ['Generics', 'AST', 'TypeGymnastics', 'Compiler'],
    joined: false,
    colSpan: 'md:col-span-4',
  },
  {
    id: 'mongodb',
    tier: 2,
    name: 'MongoDB Guild',
    tagBadge: 'Partner Guild',
    domain: 'backend',
    domainLabel: 'Backend & DB',
    urlSlug: 'mongo.devquery',
    logoIcon: ShieldCheck,
    logoBg: 'bg-emerald-900 text-emerald-300 border-emerald-400/30',
    bannerGradient: 'bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950',
    accentColor: 'emerald',
    subtitle: 'Atlas Vector & Sharding',
    description:
      'Aggregation pipelines, Atlas Vector Index tuning, zero-downtime shard rebalancing, and operational high availability.',
    stats: {
      sla: '8m (99.8%)',
      active: '22 today',
    },
    membersCount: 8900,
    onlineCount: 1420,
    tags: ['Atlas', 'Vector Search', 'Aggregation', 'Sharding'],
    joined: false,
    colSpan: 'md:col-span-4',
  },

  // TIER 3
  {
    id: 'devops',
    tier: 3,
    name: 'DevOps & Cloud Architecture',
    statusBadge: 'Active',
    domain: 'cloud',
    domainLabel: 'Cloud & Infra',
    urlSlug: 'cloud.devquery',
    logoIcon: Terminal,
    logoBg: 'bg-slate-900 text-white border-slate-800',
    bannerGradient: 'bg-white',
    accentColor: 'slate',
    subtitle: 'Kubernetes • Terraform • OCI Layers • Observability',
    description:
      'Container orchestration, immutable infrastructure pipelines, eBPF telemetry hooks, and cloud-native cost control.',
    stats: {
      questions: '12.1k',
      activeToday: '68 threads',
      sla: '16m (99.0%)',
    },
    membersCount: 14800,
    onlineCount: 1900,
    tags: ['Kubernetes', 'Terraform', 'eBPF', 'OCI'],
    joined: true,
    colSpan: 'md:col-span-6',
  },
  {
    id: 'rust',
    tier: 3,
    name: 'Rust Systems Guild',
    statusBadge: 'Fast-Growing',
    domain: 'systems',
    domainLabel: 'Systems & WASM',
    urlSlug: 'rust.devquery',
    logoIcon: Zap,
    logoBg: 'bg-orange-600 text-white shadow-xs',
    bannerGradient: 'bg-white',
    accentColor: 'orange',
    subtitle: 'Tokio • Memory Lifetimes • SIMD • WebAssembly',
    description:
      'Async runtimes, lock-free concurrency, memory safety audit benchmarks, and WebAssembly high-throughput compute.',
    stats: {
      questions: '6.8k',
      activeToday: '29 threads',
      sla: '21m (98.2%)',
    },
    membersCount: 6800,
    onlineCount: 940,
    tags: ['Tokio', 'WASM', 'SIMD', 'Lifetimes'],
    joined: false,
    colSpan: 'md:col-span-6',
  },
];

export function CommunitiesHub() {
  const navigate = useNavigate();

  // Filter States
  const [activeTab, setActiveTab] = useState('curated');
  const [activeDomain, setActiveDomain] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('engagement');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Dynamic Guild State (Join/Leave tracking)
  const [guilds, setGuilds] = useState(INITIAL_GUILDS);

  // Fetch live communities stored in MongoDB database
  useEffect(() => {
    async function loadDbCommunities() {
      try {
        const res = await api.get('/communities');
        if (res.data?.communities && res.data.communities.length > 0) {
          const dbGuilds = res.data.communities.map((comm) => ({
            id: comm.slug,
            tier: 2,
            name: comm.name.startsWith('r/') ? comm.name : `r/${comm.name}`,
            statusBadge: comm.isAdmin ? 'You Are Admin 👑' : 'Community',
            domain: (comm.topics?.[0] || 'general').toLowerCase(),
            domainLabel: comm.topics?.[0] || 'General',
            urlSlug: `devask.io/c/${comm.slug}`,
            logoText: 'r/',
            logoBg: 'bg-amber-600 text-white shadow-xs',
            bannerGradient: 'bg-slate-900',
            accentColor: 'amber',
            subtitle: comm.topics?.join(' • ') || 'Community Hub',
            description: comm.description,
            stats: {
              questions: '1',
              activeToday: 'Active',
              sla: '100% SLA',
            },
            membersCount: comm.membersCount || 1,
            onlineCount: comm.onlineCount || 1,
            tags: comm.topics?.length ? comm.topics : ['Community'],
            joined: true,
            colSpan: 'md:col-span-6',
            isDbCommunity: true,
          }));

          // Avoid duplicates with INITIAL_GUILDS
          const existingSlugs = new Set(INITIAL_GUILDS.map((g) => g.id.toLowerCase()));
          const newOnly = dbGuilds.filter((g) => !existingSlugs.has(g.id.toLowerCase()));
          setGuilds([...newOnly, ...INITIAL_GUILDS]);
        }
      } catch (err) {
        console.error('Failed to load DB communities on Explore page:', err);
      }
    }
    loadDbCommunities();
  }, []);

  // Modals & Drawers
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newGuildName, setNewGuildName] = useState('');
  const [newGuildDomain, setNewGuildDomain] = useState('Frontend');
  const [newGuildDescription, setNewGuildDescription] = useState('');

  // Quest progress state
  const [quests, setQuests] = useState([
    {
      id: 1,
      title: 'Solve 3 Redis indexing queries',
      xp: 250,
      current: 2,
      total: 3,
      percent: 66,
      color: 'bg-slate-900',
    },
    {
      id: 2,
      title: 'Write accepted RFC in Next.js guild',
      xp: 500,
      status: 'Draft submitted • Under Review',
      percent: 80,
      color: 'bg-indigo-600',
    },
  ]);

  // Handle Join / Leave Guild
  const toggleJoinGuild = (id) => {
    setGuilds((prev) =>
      prev.map((g) => {
        if (g.id === id) {
          const nextJoined = !g.joined;
          const nextCount = nextJoined ? g.membersCount + 1 : g.membersCount - 1;
          if (nextJoined) {
            toast.success(`Joined ${g.name}! Welcome to the collective.`);
          } else {
            toast.info(`Left ${g.name}. You can rejoin anytime.`);
          }
          return { ...g, joined: nextJoined, membersCount: nextCount };
        }
        return g;
      })
    );
  };

  // Export Matrix function
  const handleExportMatrix = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(guilds, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'ecosystem_guilds_matrix.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Ecosystem Matrix JSON exported successfully!');
  };

  // Filtered Guilds
  const filteredGuilds = useMemo(() => {
    return guilds.filter((guild) => {
      // Domain filter
      if (activeDomain !== 'all' && guild.domain !== activeDomain) {
        return false;
      }
      // Tab filter
      if (activeTab === 'my-subscriptions' && !guild.joined) {
        return false;
      }
      if (activeTab === 'partners' && !guild.verifiedBadge && guild.tagBadge !== 'Partner Guild') {
        return false;
      }
      if (activeTab === 'most-active' && guild.tier > 2) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = guild.name.toLowerCase().includes(query);
        const matchesDesc = guild.description.toLowerCase().includes(query);
        const matchesTags = guild.tags?.some((t) => t.toLowerCase().includes(query));
        return matchesName || matchesDesc || matchesTags;
      }
      return true;
    });
  }, [guilds, activeDomain, activeTab, searchQuery]);

  // Joined Guilds list for Right Rail
  const joinedGuilds = useMemo(() => {
    return guilds.filter((g) => g.joined);
  }, [guilds]);

  // Group by Tier
  const tier1Guilds = filteredGuilds.filter((g) => g.tier === 1);
  const tier2Guilds = filteredGuilds.filter((g) => g.tier === 2);
  const tier3Guilds = filteredGuilds.filter((g) => g.tier === 3);

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in-50 duration-300">
      <div className="flex flex-col xl:flex-row gap-6 lg:gap-8 items-start w-full">
        {/* ================= CENTRAL MAIN WORKSPACE (Bento Grid Deck) ================= */}
        <div className="flex-1 min-w-0 w-full flex flex-col gap-6">
          {/* Header Section: Vercel / Next.js Ecosystem Deck style */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/70">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-black text-white flex items-center justify-center font-display font-black text-sm shadow-xs select-none">
                  ▲
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                  Ecosystem Guilds
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 font-mono text-xs font-semibold">
                  24 Collectives
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-2xl">
                Official framework engineering guilds, real-time reactive stacks, and production
                architecture collectives ranked by verified query resolution.
              </p>
            </div>

            {/* Actions: Export Matrix & Create Guild */}
            <div className="shrink-0 flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportMatrix}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-medium text-xs shadow-2xs hover:bg-slate-50 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span>Export Matrix</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="glow-dark-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-medium text-xs transition-all cursor-pointer hover:opacity-95"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
                <span>Create Guild</span>
              </button>
            </div>
          </div>

          {/* Vercel-Style Filter Strip: Sliding underline facet tabs + right popovers */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-0">
              {/* Active Sliding Underline Tab Strip */}
              <div className="flex items-center gap-6 overflow-x-auto text-xs font-medium -mb-px no-scrollbar">
                <button
                  type="button"
                  onClick={() => setActiveTab('curated')}
                  className={cn(
                    'pb-3 whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition-colors',
                    activeTab === 'curated'
                      ? 'border-b-2 border-slate-900 text-slate-900 font-bold'
                      : 'border-b-2 border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
                  )}
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Curated For You</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('most-active')}
                  className={cn(
                    'pb-3 whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition-colors',
                    activeTab === 'most-active'
                      ? 'border-b-2 border-slate-900 text-slate-900 font-bold'
                      : 'border-b-2 border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
                  )}
                >
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  <span>Most Active</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('partners')}
                  className={cn(
                    'pb-3 whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition-colors',
                    activeTab === 'partners'
                      ? 'border-b-2 border-slate-900 text-slate-900 font-bold'
                      : 'border-b-2 border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
                  )}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Official Partners</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('recent')}
                  className={cn(
                    'pb-3 whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition-colors',
                    activeTab === 'recent'
                      ? 'border-b-2 border-slate-900 text-slate-900 font-bold'
                      : 'border-b-2 border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
                  )}
                >
                  <Rocket className="w-3.5 h-3.5 text-amber-500" />
                  <span>Recently Launched</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('my-subscriptions')}
                  className={cn(
                    'pb-3 whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition-colors',
                    activeTab === 'my-subscriptions'
                      ? 'border-b-2 border-slate-900 text-slate-900 font-bold'
                      : 'border-b-2 border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
                  )}
                >
                  <BookmarkCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>My Subscriptions ({joinedGuilds.length})</span>
                </button>
              </div>

              {/* Right Filter Controls: View, Sort & Search */}
              <div className="flex items-center gap-2 pb-2 lg:pb-0 shrink-0">
                <div className="relative w-44 md:w-56">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter guilds..."
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-none focus:border-slate-900 shadow-2xs font-sans"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none pl-2.5 pr-6 py-1.5 bg-white border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-mono text-slate-700 shadow-2xs cursor-pointer focus:outline-none"
                  >
                    <option value="engagement">Sort: Engagement</option>
                    <option value="members">Sort: Members</option>
                    <option value="sla">Sort: Resolution SLA</option>
                  </select>
                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-1 rounded-md transition-colors',
                      viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                    )}
                    title="Bento Grid View"
                  >
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-1 rounded-md transition-colors',
                      viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                    )}
                    title="Compact List View"
                  >
                    <ListIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Tag-based pill filters strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar">
              <span className="text-[11px] font-mono uppercase font-semibold text-slate-400 shrink-0 pr-1 select-none">
                Domain:
              </span>
              {[
                { id: 'all', label: 'All Stacks' },
                { id: 'frontend', label: 'Frontend' },
                { id: 'backend', label: 'Backend & DB' },
                { id: 'ai', label: 'AI / ML' },
                { id: 'cloud', label: 'Cloud & Infra' },
                { id: 'systems', label: 'Systems & WASM' },
              ].map((domain) => (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => setActiveDomain(domain.id)}
                  className={cn(
                    'px-2.5 py-1 rounded-md font-mono text-xs font-medium cursor-pointer transition-colors shadow-2xs whitespace-nowrap',
                    activeDomain === domain.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
                  )}
                >
                  {domain.label}
                </button>
              ))}
            </div>
          </div>

          {/* ================= BENTO GRID: MODERN MONOCHROME WITH TECH ACCENTS ================= */}
          <div className="flex flex-col gap-8">
            {/* ================= TIER 1: FLAGSHIP & OFFICIAL PARTNERS ================= */}
            {tier1Guilds.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-900">
                      Tier 1 • Flagship &amp; Official Communities
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 font-medium">
                    &lt; 15m avg verified SLA
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {tier1Guilds.map((guild) => {
                    if (guild.id === 'nextjs') {
                      return (
                        <div
                          key={guild.id}
                          className="md:col-span-8 flex flex-col rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all overflow-hidden group"
                        >
                          <div
                            onClick={() => navigate(`/communities/${guild.id}`)}
                            className="relative h-44 bg-slate-950 p-6 flex flex-col justify-between overflow-hidden tech-grid-pattern cursor-pointer"
                          >
                            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-gradient-to-tr from-cyan-500/20 via-blue-500/10 to-transparent blur-2xl pointer-events-none" />
                            <div className="absolute right-8 top-1/2 -translate-y-1/2 font-display font-black text-white/5 text-9xl select-none pointer-events-none">
                              ▲
                            </div>
                            <div className="flex items-center justify-between relative z-10">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-semibold border border-emerald-500/30 backdrop-blur-xs">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                  #1 Activity Rank
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono text-[11px] border border-white/10">
                                  Vercel Verified
                                </span>
                              </div>
                              <span className="text-xs font-mono text-slate-400">nextjs.org/guild</span>
                            </div>

                            <div className="relative z-10 flex items-end justify-between">
                              <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-xl bg-black border border-white/20 flex items-center justify-center text-white font-display font-bold text-2xl shadow-xl ring-2 ring-white/10 p-2.5 select-none">
                                  ▲
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className="font-display font-bold text-xl text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                                      {guild.name}
                                    </h3>
                                    <CheckCircle2 className="w-4 h-4 text-cyan-400 fill-cyan-400/20" />
                                  </div>
                                  <span className="text-xs font-mono text-slate-300">{guild.subtitle}</span>
                                </div>
                              </div>
                              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-md border border-white/10 font-mono text-xs text-white">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span>+2,840 online</span>
                              </div>
                            </div>
                          </div>

                          <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                            <p
                              onClick={() => navigate(`/communities/${guild.id}`)}
                              className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans cursor-pointer hover:text-slate-900 transition-colors"
                            >
                              {guild.description}
                            </p>
                            <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 font-mono">
                              <div>
                                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                                  Questions Answered
                                </span>
                                <span className="text-base font-bold text-slate-900 font-display">17.5k</span>
                              </div>
                              <div className="border-x border-slate-200/80 px-3">
                                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                                  Active Discussions
                                </span>
                                <span className="text-base font-bold text-slate-900 font-display">35 today</span>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                                  SLA Resolution Rate
                                </span>
                                <span className="text-base font-bold text-emerald-600 font-display">
                                  99.2% (11m avg)
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500">
                                  <span
                                    className={cn(
                                      'w-2 h-2 rounded-full',
                                      guild.joined ? 'bg-emerald-500' : 'bg-slate-300'
                                    )}
                                  />
                                  {guild.joined ? 'Subscribed' : 'Open Collective'}
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-xs text-slate-500 font-mono">
                                  {(guild.membersCount / 1000).toFixed(1)}k members
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleJoinGuild(guild.id)}
                                className={cn(
                                  'px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs',
                                  guild.joined
                                    ? 'bg-emerald-50 border border-emerald-200/80 text-emerald-800 hover:bg-emerald-100'
                                    : 'glow-primary-btn text-white hover:opacity-95'
                                )}
                              >
                                {guild.joined ? (
                                  <>
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                    <span>Joined</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Join Guild</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // AI & ML Lab (4-cols Featured Card)
                    return (
                      <div
                        key={guild.id}
                        className="md:col-span-4 flex flex-col rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all overflow-hidden group"
                      >
                        <div
                          onClick={() => navigate(`/communities/${guild.id}`)}
                          className="relative h-44 bg-gradient-to-br from-violet-950 via-slate-950 to-indigo-950 p-6 flex flex-col justify-between overflow-hidden tech-grid-pattern cursor-pointer"
                        >
                          <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-purple-500/20 blur-2xl pointer-events-none" />
                          <div className="flex items-center justify-between relative z-10">
                            <span className="px-2 py-0.5 rounded-full bg-violet-400/20 text-violet-200 font-mono text-[11px] font-semibold border border-violet-400/30">
                              +42% MoM
                            </span>
                            <span className="text-xs font-mono text-slate-400">ai.devquery</span>
                          </div>
                          <div className="relative z-10 flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-violet-600/30 border border-violet-400/40 flex items-center justify-center text-violet-200 shadow-md">
                              <Cpu className="w-6 h-6 text-violet-300" />
                            </div>
                            <div>
                              <h3 className="font-display font-bold text-lg text-white group-hover:text-violet-300 transition-colors">
                                {guild.name}
                              </h3>
                              <span className="text-xs font-mono text-violet-300">26.1k builders</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                          <p
                            onClick={() => navigate(`/communities/${guild.id}`)}
                            className="text-xs text-slate-600 leading-relaxed font-sans cursor-pointer hover:text-slate-900 transition-colors"
                          >
                            {guild.description}
                          </p>
                          <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 font-mono">
                            <div>
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                                Discussions
                              </span>
                              <span className="text-base font-bold text-slate-900 font-display">128 active</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                                SLA Rate
                              </span>
                              <span className="text-base font-bold text-indigo-600 font-display">97.8% (19m)</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <span className="text-xs font-mono text-slate-500">26.1k devs</span>
                            <button
                              type="button"
                              onClick={() => toggleJoinGuild(guild.id)}
                              className={cn(
                                'px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all shadow-2xs',
                                guild.joined
                                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                  : 'glow-accent-btn text-white'
                              )}
                            >
                              {guild.joined ? 'Joined Hub' : '+ Join Hub'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================= TIER 2: ESTABLISHED & HIGH-FREQUENCY HUBS ================= */}
            {tier2Guilds.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-indigo-500" />
                    <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-900">
                      Tier 2 • Established &amp; High-Frequency Stacks
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 font-medium">
                    &gt; 10k Active Engineers
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {tier2Guilds.map((guild) => (
                    <div
                      key={guild.id}
                      className="md:col-span-4 flex flex-col rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all overflow-hidden group"
                    >
                      <div
                        onClick={() => navigate(`/communities/${guild.id}`)}
                        className={cn(
                          'relative h-32 p-5 flex flex-col justify-between overflow-hidden tech-grid-pattern cursor-pointer',
                          guild.bannerGradient
                        )}
                      >
                        <div className="flex items-center justify-between relative z-10">
                          <span className="px-2 py-0.5 rounded-full bg-white/10 text-white font-mono text-[10px] font-semibold">
                            {guild.tagBadge}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">{guild.urlSlug}</span>
                        </div>

                        <div className="relative z-10 flex items-center gap-3">
                          <div
                            className={cn(
                              'w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm border shadow-sm',
                              guild.logoBg
                            )}
                          >
                            {guild.logoText ? (
                              guild.logoText
                            ) : guild.logoIcon ? (
                              <guild.logoIcon className="w-5 h-5" />
                            ) : null}
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-base text-white group-hover:text-cyan-300 transition-colors">
                              {guild.name}
                            </h4>
                            <span className="text-xs font-mono text-slate-300/80">{guild.subtitle}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 flex flex-col flex-1 justify-between gap-3.5">
                        <p
                          onClick={() => navigate(`/communities/${guild.id}`)}
                          className="text-xs text-slate-600 line-clamp-2 leading-relaxed cursor-pointer hover:text-slate-900 transition-colors"
                        >
                          {guild.description}
                        </p>
                        <div className="flex items-center justify-between text-xs font-mono text-slate-500 py-2 border-y border-slate-100">
                          <span>
                            SLA: <strong className="text-emerald-600">{guild.stats.sla}</strong>
                          </span>
                          <span>
                            Active: <strong className="text-slate-800">{guild.stats.active}</strong>
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-400 font-mono">
                            {(guild.membersCount / 1000).toFixed(1)}k members
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleJoinGuild(guild.id)}
                            className={cn(
                              'px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs',
                              guild.joined
                                ? 'bg-emerald-50 border border-emerald-200/80 text-emerald-800'
                                : 'glow-dark-btn text-white'
                            )}
                          >
                            {guild.joined ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                <span>Joined</span>
                              </>
                            ) : (
                              <span>+ Join</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= TIER 3: INCUBATING & FAST-GROWING STACKS ================= */}
            {tier3Guilds.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-amber-500" />
                    <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-900">
                      Tier 3 • Incubating &amp; Fast-Growing Stacks
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 font-medium">Growing &gt; 25% MoM</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {tier3Guilds.map((guild) => (
                    <div
                      key={guild.id}
                      className="md:col-span-6 flex flex-col rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all overflow-hidden group"
                    >
                      <div className="p-5 flex flex-col justify-between gap-4">
                        <div className="flex items-start justify-between">
                          <div
                            onClick={() => navigate(`/communities/${guild.id}`)}
                            className="flex items-center gap-3 cursor-pointer group"
                          >
                            <div
                              className={cn(
                                'w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105',
                                guild.logoBg
                              )}
                            >
                              {guild.logoIcon ? <guild.logoIcon className="w-5 h-5" /> : null}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-display font-bold text-base text-slate-900 group-hover:text-primary transition-colors">
                                  {guild.name}
                                </h4>
                                <span
                                  className={cn(
                                    'px-2 py-0.2 font-mono text-[10px] rounded border font-medium',
                                    guild.statusBadge === 'Active'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border-amber-200'
                                  )}
                                >
                                  {guild.statusBadge}
                                </span>
                              </div>
                              <span className="text-xs font-mono text-slate-400">{guild.subtitle}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleJoinGuild(guild.id)}
                            className={cn(
                              'px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs',
                              guild.joined
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                : 'glow-dark-btn text-white'
                            )}
                          >
                            {guild.joined ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                <span>Joined</span>
                              </>
                            ) : (
                              <span>+ Join</span>
                            )}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-lg bg-slate-50 border border-slate-100 text-xs font-mono">
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase">Questions</span>
                            <span className="block font-bold text-slate-800">{guild.stats.questions}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase">Active Today</span>
                            <span className="block font-bold text-slate-800">{guild.stats.activeToday}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase">SLA Resolution</span>
                            <span className="block font-bold text-emerald-600">{guild.stats.sla}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Discovery & Stack Request Card */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Grid className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-display font-bold text-base text-slate-900">
                  Want to launch a tailored framework collective?
                </h4>
                <p className="text-xs text-slate-500 font-sans">
                  Community charters require 15 founding engineers and 3 community maintainers to unlock full
                  SLA matrix tracking.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="glow-dark-btn px-4 py-2 rounded-xl text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              Propose New Collective
            </button>
          </div>
        </div>

        {/* ================= DEDICATED RIGHT COMMUNITY COMPANION RAIL (310px Fixed Width) ================= */}
        <aside className="w-full xl:w-[310px] shrink-0 border border-slate-200/80 bg-white/70 backdrop-blur-xs p-5 rounded-2xl flex flex-col gap-6 sticky top-24 shadow-2xs">
          {/* 1. My Joined Hubs Quick Switcher */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-slate-700" />
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-900">
                  My Joined Hubs
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                {joinedGuilds.length} Hubs
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {joinedGuilds.map((g) => (
                <div
                  key={g.id}
                  onClick={() => navigate(`/communities/${g.id}`)}
                  className="p-2.5 rounded-xl border border-slate-200/70 hover:border-slate-300 hover:bg-slate-50/80 flex items-center justify-between transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-xs shrink-0 shadow-2xs',
                        g.logoBg
                      )}
                    >
                      {g.logoText ? g.logoText : g.logoIcon ? <g.logoIcon className="w-4 h-4" /> : '●'}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold text-slate-900 truncate group-hover:text-primary transition-colors">
                        {g.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {(g.onlineCount / 1000).toFixed(1)}k online
                      </span>
                    </div>
                  </div>
                  {g.unreadDiscussions ? (
                    <span className="px-1.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-primary font-mono text-[10px] font-bold">
                      {g.unreadDiscussions} unread
                    </span>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200/70" />

          {/* 2. Weekly Community Bounties & Quests */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-900">
                  Weekly Bounties
                </h3>
              </div>
              <span className="text-[10px] font-mono text-primary font-semibold">+750 XP active</span>
            </div>

            {quests.map((q) => (
              <div
                key={q.id}
                onClick={() => toast.info(`Quest status: ${q.title} (${q.percent}%)`)}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-2 hover:border-slate-300 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-800 leading-snug">{q.title}</span>
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded font-mono text-[10px] font-bold shrink-0',
                      q.xp === 250 ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                    )}
                  >
                    +{q.xp} XP
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>{q.current ? `Progress: ${q.current} of ${q.total}` : q.status}</span>
                  <span>{q.percent}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={cn('h-1.5 rounded-full transition-all duration-500', q.color)}
                    style={{ width: `${q.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200/70" />

          {/* 3. Community Health SLA Matrix */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-600" />
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-900">
                  Health SLA Matrix
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Live 1h</span>
            </div>

            <div className="flex flex-col gap-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium truncate">React Developers</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                  14m avg
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium truncate">MongoDB Guild</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                  8m avg
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium truncate">Next.js Builders</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                  11m avg
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium truncate">AI &amp; ML Lab</span>
                <span className="text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60">
                  19m avg
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200/70" />

          {/* 4. Minimal "Request New Community" Card */}
          <div className="p-3.5 rounded-xl bg-slate-900 text-white flex flex-col gap-2.5 shadow-md">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400/20" />
              <span className="font-display font-bold text-xs uppercase tracking-wider text-slate-100">
                Incubate a Guild
              </span>
            </div>
            <p className="text-[11px] text-slate-300 leading-normal">
              Need a dedicated channel for Svelte 5, Bun, or Zig? Request a stack incubate vote with 10
              co-sponsors.
            </p>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-[11px] font-semibold transition-colors cursor-pointer border border-white/10 text-center"
            >
              + Request Community
            </button>
          </div>
        </aside>
      </div>

      {/* ================= CREATE / PROPOSE GUILD MODAL ================= */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCreateModalOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 flex flex-col gap-5 z-10 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-display font-bold text-xs">
                  ▲
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Propose an Ecosystem Guild
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">Founding Charter Proposal</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Guild Name
                </label>
                <input
                  type="text"
                  value={newGuildName}
                  onChange={(e) => setNewGuildName(e.target.value)}
                  placeholder="e.g. Svelte 5 Architects, Bun Runtimes..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Primary Domain
                </label>
                <select
                  value={newGuildDomain}
                  onChange={(e) => setNewGuildDomain(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-slate-900"
                >
                  <option value="Frontend">Frontend (React, Svelte, Vue)</option>
                  <option value="Backend">Backend &amp; DB (Node, Postgres, Mongo)</option>
                  <option value="AI">AI &amp; ML (LLMs, PyTorch, LangChain)</option>
                  <option value="Cloud">Cloud &amp; DevOps (K8s, AWS, Docker)</option>
                  <option value="Systems">Systems &amp; WASM (Rust, Go, C++)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Charter Scope &amp; Target SLA
                </label>
                <textarea
                  rows={3}
                  value={newGuildDescription}
                  onChange={(e) => setNewGuildDescription(e.target.value)}
                  placeholder="Describe technical focus, maintainer commitments, and verified SLA goals..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newGuildName.trim()) {
                    toast.error('Please enter a guild name.');
                    return;
                  }
                  toast.success(
                    `Proposal for "${newGuildName}" submitted! Gather 15 co-sponsors to activate SLA matrix.`
                  );
                  setIsCreateModalOpen(false);
                  setNewGuildName('');
                  setNewGuildDescription('');
                }}
                className="glow-dark-btn px-4 py-2 rounded-xl text-white text-xs font-semibold"
              >
                Submit Proposal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default CommunitiesHub;
