import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Radio,
  Flame,
  Mic,
  Headphones,
  ArrowRight,
  Zap,
  Gauge,
  Shield,
  MessageSquare,
  Bookmark,
  Check,
  Sparkles,
  Users,
  Terminal,
  Vote,
  Send,
  Plus,
  Filter,
  Volume2,
  CheckCircle2,
  Cpu,
  Layers,
  Code2,
  Database,
  Globe,
  SlidersHorizontal,
  Share2,
  Eye,
  Activity,
  Heart,
  Lightbulb,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/Toaster';
import api from '@/api/axios';

// Channel filters matching Stitch specification
const CHANNELS = [
  { id: 'all', label: '⚡ All Live', count: 612 },
  { id: 'ai', label: '🧠 AI & LLM Systems', count: 184 },
  { id: 'rust', label: '🦀 Rust & Systems', count: 97 },
  { id: 'db', label: '🌐 Distributed & DB', count: 142 },
  { id: 'frontend', label: '⚡ Frontend & RSC', count: 120 },
  { id: 'security', label: '🛡️ Kernel & Security', count: 69 },
];

export function DiscussionsFeed() {
  const navigate = useNavigate();

  // Active Filter States
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [sortVelocity, setSortVelocity] = useState('surging'); // surging | ops | rca
  const [formatFilter, setFormatFilter] = useState('all'); // all | code | benchmarks | debates
  const [autoStream, setAutoStream] = useState(true);

  // Standout Card Poll State
  const [pollVoted, setPollVoted] = useState(null);
  const [pollVotes, setPollVotes] = useState({
    jemalloc: 58,
    mimalloc: 27,
    glibc: 15,
  });

  // Debate of the Hour Poll State
  const [debateVote, setDebateVote] = useState(null);
  const [debateVotes, setDebateVotes] = useState({
    rawSql: 64,
    orm: 36,
  });

  // Reactions state for Bento cards
  const [reactions, setReactions] = useState({
    pgvector: { light: 188, fire: 104, think: 19, userReacted: null },
    serverActions: { light: 114, fire: 96, think: 41, userReacted: null },
    wasmRecorder: { light: 95, fire: 61, think: 2, userReacted: null },
    kraft: { light: 79, fire: 33, think: 8, userReacted: null },
  });

  // Bookmarks State
  const [bookmarkedThreads, setBookmarkedThreads] = useState({});

  // Active Audio Stage Tuning State
  const [activeAudioStage, setActiveAudioStage] = useState(null);

  // Pinged Architects State
  const [pingedArchitects, setPingedArchitects] = useState({});

  // Toggle Reaction handler
  const handleReaction = (cardKey, type) => {
    setReactions((prev) => {
      const card = prev[cardKey];
      const isAlready = card.userReacted === type;
      return {
        ...prev,
        [cardKey]: {
          ...card,
          [type]: isAlready ? card[type] - 1 : card[type] + 1,
          userReacted: isAlready ? null : type,
        },
      };
    });
    toast.success(
      `Reaction recorded!`,
      { title: type === 'fire' ? '🔥 Hot Take' : type === 'light' ? '💡 High Signal' : '🤔 Thoughtful' }
    );
  };

  // Toggle Bookmark handler
  const toggleBookmark = (id, title) => {
    setBookmarkedThreads((prev) => {
      const next = !prev[id];
      if (next) {
        toast.success(`Saved "${title.slice(0, 36)}..." to your bookmarks.`);
      } else {
        toast.info(`Removed from your bookmarks.`);
      }
      return { ...prev, [id]: next };
    });
  };

  // Poll Vote Handlers
  const handleVotePoll = (option) => {
    if (pollVoted) return;
    setPollVoted(option);
    setPollVotes((prev) => ({
      ...prev,
      [option]: prev[option] + 1,
    }));
    toast.success(`Vote submitted for ${option}!`, { title: 'Architect Poll' });
  };

  const handleVoteDebate = (option) => {
    if (debateVote) return;
    setDebateVote(option);
    setDebateVotes((prev) => ({
      ...prev,
      [option]: prev[option] + 1,
    }));
    toast.success(`Your vote has been counted in the live tally.`, { title: 'Debate of the Hour' });
  };

  // Audio Stage Tuning
  const handleTuneIn = (stageTitle) => {
    if (activeAudioStage === stageTitle) {
      setActiveAudioStage(null);
      toast.info(`Left audio room: ${stageTitle}`);
    } else {
      setActiveAudioStage(stageTitle);
      toast.success(`Connected to live audio stream: ${stageTitle}`, { title: '🎙️ Live Audio Space' });
    }
  };

  // Architect Ping Handler
  const handlePingArchitect = (username) => {
    setPingedArchitects((prev) => ({ ...prev, [username]: true }));
    toast.success(`Ping dispatched to @${username}. They will be notified on their terminal dashboard.`);
  };

  return (
    <div className="w-full flex flex-col pb-20 animate-in fade-in-50 duration-300">
      {/* Active Audio Player Mini-Bar (if user tuned into a room) */}
      {activeAudioStage && (
        <div className="sticky top-[68px] z-30 mb-4 p-3 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/40 shadow-xl text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500" />
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-mono font-bold text-indigo-300 uppercase tracking-wider">
                Listening to Live Space
              </span>
              <span className="text-sm font-semibold text-white truncate">{activeAudioStage}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Audio Stream 64kbps Opus
            </span>
            <button
              type="button"
              onClick={() => setActiveAudioStage(null)}
              className="px-3 py-1 rounded-xl bg-white/10 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-white/10 text-xs font-mono transition-colors"
            >
              Disconnect
            </button>
          </div>
        </div>
      )}

      {/* TOP "Live Rooms & Audio Spaces / Hot Topics" Story Rail */}
      <div className="relative bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/80 p-4 shadow-sm mb-6 overflow-hidden">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-pink-100 text-pink-600">
              <Radio className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
            <h2 className="font-display font-semibold text-sm text-slate-800 tracking-tight">
              Live Rooms &amp; Hot Topics
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 font-mono text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" /> LIVE NOW
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
            <span>Slide to explore</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>

        {/* Story Rail Scroll Area */}
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1 px-1">
          {/* Story 1: DeepSeek v3 RFC (Live Room) */}
          <button
            type="button"
            onClick={() => handleTuneIn('DeepSeek v3 RFC: MoE Routing Debrief')}
            className="group shrink-0 flex flex-col items-center gap-1.5 focus:outline-none text-center cursor-pointer"
          >
            <div className="relative p-[2.5px] rounded-full story-ring-live animate-pulse transition-transform group-hover:scale-105 group-active:scale-95 shadow-md shadow-rose-500/20">
              <div className="bg-white p-[2px] rounded-full">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-slate-900 to-indigo-950 flex flex-col items-center justify-center text-white relative overflow-hidden">
                  <span className="text-lg">🔴</span>
                  <span className="text-[9px] font-mono font-bold tracking-tighter text-rose-300">RFC</span>
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <span className="w-20 truncate text-[11px] font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
              DeepSeek v3 RFC
            </span>
            <span className="text-[10px] font-mono text-rose-600 font-bold -mt-1">142 listening</span>
          </button>

          {/* Story 2: React 19 Action Pitfalls (Hot Debate) */}
          <button
            type="button"
            onClick={() => toast.info('Opened thread: React 19 Action Pitfalls')}
            className="group shrink-0 flex flex-col items-center gap-1.5 focus:outline-none text-center cursor-pointer"
          >
            <div className="relative p-[2.5px] rounded-full story-ring-hot transition-transform group-hover:scale-105 group-active:scale-95 shadow-md shadow-orange-500/20">
              <div className="bg-white p-[2px] rounded-full">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex flex-col items-center justify-center text-white relative">
                  <span className="text-xl">🔥</span>
                  <span className="text-[8px] font-mono font-bold tracking-tighter uppercase text-amber-100">
                    React 19
                  </span>
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-amber-500 ring-2 ring-white flex items-center justify-center text-[8px] text-white font-bold">
                ⚡
              </span>
            </div>
            <span className="w-20 truncate text-[11px] font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
              React 19 Pitfalls
            </span>
            <span className="text-[10px] font-mono text-slate-500 -mt-1">89 replies</span>
          </button>

          {/* Story 3: Rust Memory Hack (Audio Space) */}
          <button
            type="button"
            onClick={() => handleTuneIn('Rust Memory Hack: Arena Allocator Benchmark')}
            className="group shrink-0 flex flex-col items-center gap-1.5 focus:outline-none text-center cursor-pointer"
          >
            <div className="relative p-[2.5px] rounded-full story-ring-audio transition-transform group-hover:scale-105 group-active:scale-95 shadow-md shadow-cyan-500/20">
              <div className="bg-white p-[2px] rounded-full">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-teal-600 to-indigo-700 flex flex-col items-center justify-center text-white relative">
                  <span className="text-xl">🎙️</span>
                  <span className="text-[8px] font-mono font-bold tracking-tighter uppercase text-emerald-200">
                    Rust Arena
                  </span>
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <span className="w-20 truncate text-[11px] font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
              Rust Memory Hack
            </span>
            <span className="text-[10px] font-mono text-emerald-600 font-bold -mt-1">🎙️ Stage open</span>
          </button>

          {/* Story 4: pgvector vs Pinecone (Benchmark Battle) */}
          <button
            type="button"
            onClick={() => toast.info('Opened thread: pgvector vs Pinecone')}
            className="group shrink-0 flex flex-col items-center gap-1.5 focus:outline-none text-center cursor-pointer"
          >
            <div className="relative p-[2.5px] rounded-full story-ring-live transition-transform group-hover:scale-105 group-active:scale-95 shadow-md shadow-indigo-500/20">
              <div className="bg-white p-[2px] rounded-full">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-700 to-violet-800 flex flex-col items-center justify-center text-white relative">
                  <span className="text-xl">⚡</span>
                  <span className="text-[8px] font-mono font-bold tracking-tighter uppercase text-indigo-200">
                    pgvector
                  </span>
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <span className="w-20 truncate text-[11px] font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
              pgvector vs Pine
            </span>
            <span className="text-[10px] font-mono text-indigo-600 font-bold -mt-1">64 engaging</span>
          </button>

          {/* Story 5: CrowdStrike Post-Mortem (War Room) */}
          <button
            type="button"
            onClick={() => toast.info('Opened war room: CrowdStrike Post-Mortem')}
            className="group shrink-0 flex flex-col items-center gap-1.5 focus:outline-none text-center cursor-pointer"
          >
            <div className="relative p-[2.5px] rounded-full story-ring-hot transition-transform group-hover:scale-105 group-active:scale-95 shadow-md shadow-red-500/20">
              <div className="bg-white p-[2px] rounded-full">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-rose-900 to-slate-900 flex flex-col items-center justify-center text-white relative">
                  <span className="text-xl">🛡️</span>
                  <span className="text-[8px] font-mono font-bold tracking-tighter uppercase text-rose-300">
                    Kernel Dump
                  </span>
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-rose-500 ring-2 ring-white" />
            </div>
            <span className="w-20 truncate text-[11px] font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
              CrowdStrike Breakdown
            </span>
            <span className="text-[10px] font-mono text-rose-600 font-bold -mt-1">310 live</span>
          </button>

          {/* Story 6: Bun 1.2 Full-Stack */}
          <button
            type="button"
            onClick={() => toast.info('Opened release drop: Bun 1.2 Full-Stack')}
            className="group shrink-0 flex flex-col items-center gap-1.5 focus:outline-none text-center cursor-pointer"
          >
            <div className="relative p-[2.5px] rounded-full story-ring-audio transition-transform group-hover:scale-105 group-active:scale-95 shadow-md shadow-amber-500/20">
              <div className="bg-white p-[2px] rounded-full">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-600 to-yellow-500 flex flex-col items-center justify-center text-white relative">
                  <span className="text-xl">🥟</span>
                  <span className="text-[8px] font-mono font-bold tracking-tighter uppercase text-amber-100">
                    Bun v1.2
                  </span>
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <span className="w-20 truncate text-[11px] font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
              Bun 1.2 Drop
            </span>
            <span className="text-[10px] font-mono text-slate-500 -mt-1">51 replies</span>
          </button>

          {/* Action Button: Host a Space */}
          <button
            type="button"
            onClick={() => toast.success('Space creation wizard opened! Choose topic and invite co-hosts.', { title: 'Host Space' })}
            className="group shrink-0 flex flex-col items-center gap-1.5 focus:outline-none text-center cursor-pointer"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-indigo-300 hover:border-indigo-600 hover:bg-indigo-50/60 p-1 flex items-center justify-center transition-all">
              <div className="w-11 h-11 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6" />
              </div>
            </div>
            <span className="text-[11px] font-semibold text-indigo-600">Start Room</span>
            <span className="text-[10px] font-mono text-slate-400 -mt-1">Host audio</span>
          </button>
        </div>
      </div>

      {/* Header Banner & Advanced Multi-Tier Category / Velocity Filters */}
      <div className="flex flex-col gap-4 mb-6 pb-3 border-b border-slate-200/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚡</span>
              <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
                The Social Engineering Feed
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-xs font-mono font-bold">
                Explore Bento v2.4
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              Visual artifacts, audio debriefs, benchmark debates, and code drops from verified systems engineers.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toast.info('Advanced filters active: Showing verified L6+ system threads')}
              className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
              <span>Filter Feed</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoStream((prev) => !prev);
                toast.info(`Auto-stream ${!autoStream ? 'enabled (live updates active)' : 'paused'}`);
              }}
              className={cn(
                'px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer',
                autoStream
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                  : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
              )}
            >
              <span className={cn('w-2 h-2 rounded-full', autoStream ? 'bg-indigo-600 animate-pulse' : 'bg-slate-400')} />
              <span>{autoStream ? 'Auto-Stream (Live)' : 'Stream Paused'}</span>
            </button>
          </div>
        </div>

        {/* Multi-Tier Filter Controls: Live Channel Pills with Active Counts */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {CHANNELS.map((ch) => {
            const active = selectedChannel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChannel(ch.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer',
                  active
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                )}
              >
                <span>{ch.label}</span>
                <span
                  className={cn(
                    'px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold',
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {ch.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter Bar: Sort Velocity & Media Type Segmented Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-100/70 p-2 rounded-xl border border-slate-200/70">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-mono text-[11px] font-medium ml-1">Sort Velocity:</span>
            <button
              type="button"
              onClick={() => setSortVelocity('surging')}
              className={cn(
                'px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer',
                sortVelocity === 'surging'
                  ? 'bg-white text-indigo-700 shadow-2xs border border-indigo-100'
                  : 'text-slate-600 hover:bg-white/80'
              )}
            >
              🔥 Surging Now
            </button>
            <button
              type="button"
              onClick={() => setSortVelocity('ops')}
              className={cn(
                'px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer',
                sortVelocity === 'ops'
                  ? 'bg-white text-indigo-700 shadow-2xs border border-indigo-100'
                  : 'text-slate-600 hover:bg-white/80'
              )}
            >
              ⚡ Highest OPS/sec
            </button>
            <button
              type="button"
              onClick={() => setSortVelocity('rca')}
              className={cn(
                'px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer',
                sortVelocity === 'rca'
                  ? 'bg-white text-indigo-700 shadow-2xs border border-indigo-100'
                  : 'text-slate-600 hover:bg-white/80'
              )}
            >
              🔬 Deepest RCA
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-mono text-[11px] font-medium">Format:</span>
            <div className="inline-flex rounded-lg bg-white p-0.5 border border-slate-200/80">
              {['all', 'code', 'benchmarks', 'debates'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={cn(
                    'px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer capitalize',
                    formatFilter === fmt
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {fmt === 'code' ? 'Code Drops' : fmt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN FEED CONTENT CONTAINER: Explore Bento Grid (Left) + Right Discussions Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        {/* LEFT COLUMN / BENTO MASONRY FEED (Spans 8 or 9 cols on wide displays) */}
        <div className="xl:col-span-8 2xl:col-span-9 flex flex-col gap-6">
          {/* ITEM 1: CRITICAL REQUIREMENT #1: STANDOUT MOST ENGAGING / TRENDING THREAD (DOUBLE SPAN BENTO HERO) */}
          <article className="relative rounded-3xl bg-gradient-to-br from-white via-[#faf9ff] to-indigo-50/50 standout-halo border border-indigo-300/80 overflow-hidden group transition-all duration-300 p-0.5">
            {/* Gradient Glow Top Bar Accent */}
            <div className="h-2 w-full bg-gradient-to-r from-rose-500 via-violet-600 to-indigo-600" />
            <div className="p-6 md:p-7">
              {/* Pulsing Standout Top Badge & Telemetry Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-mono text-[11px] font-bold shadow-md shadow-indigo-600/30 tracking-tight">
                    <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
                    <span>🔥 #1 SURGING THREAD (480 devs active)</span>
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 font-mono text-[11px] font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    <span>High Velocity</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  <span className="inline-flex items-center gap-1 text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded-md">
                    <Gauge className="w-3.5 h-3.5" /> 24 ops/min
                  </span>
                  <span className="text-slate-400">• Updated live</span>
                </div>
              </div>

              {/* Thread Author Bar */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-700 via-purple-600 to-pink-500 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-500/25">
                      MD
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm hover:underline cursor-pointer">
                        @marcus_dev
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100/80 text-indigo-800 text-[10px] font-mono font-bold">
                        Verified L6 Kernel Arch
                      </span>
                      <span className="text-slate-400 text-xs">• Meta Systems</span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">systems • Linux eBPF • Low Latency</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleBookmark('marcus_hero', 'We traced a 60-second micro-freeze in high-throughput clusters')}
                    className={cn(
                      'p-2 rounded-xl transition-colors cursor-pointer',
                      bookmarkedThreads['marcus_hero']
                        ? 'text-indigo-600 bg-indigo-50'
                        : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                    )}
                    title="Bookmark Thread"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText?.(window.location.href);
                      toast.success('Thread share link copied to clipboard!');
                    }}
                    className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Standout Headline & High Context Abstract */}
              <div className="mb-5">
                <h2 className="font-display font-bold text-xl md:text-2xl text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                  We traced a 60-second micro-freeze in high-throughput clusters to jemalloc dirty page purging.
                </h2>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  If you're running high-concurrency Go or Rust microservices with default memory allocator sweeps, dirty page sweeps can block async worker loops for up to 80ms under memory saturation. Here is our live kernel reproduction script, eBPF stacktrace, and kernel patch.
                </p>
              </div>

              {/* Standout Rich Embedded Artifact: Dual Column Code Trace & Telemetry Visual */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-5">
                {/* Terminal Trace Block (Span 7) */}
                <div className="lg:col-span-7 rounded-2xl bg-[#0f172a] text-slate-200 p-4 font-mono text-[11.5px] leading-relaxed shadow-lg border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800/80 text-slate-400 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                        <span className="ml-2 font-medium text-slate-300">trace_sigsegv.d (eBPF Kprobe)</span>
                      </div>
                      <span className="text-rose-400 font-bold animate-pulse">● CRITICAL REPRO</span>
                    </div>
                    <div className="space-y-1.5 overflow-x-auto">
                      <p className="text-slate-500">// 14M req/sec synthetic load reproduction</p>
                      <p className="text-rose-400 font-semibold">[0.00412s] PANIC: alloc_pages failed! zone=DMA32</p>
                      <p className="text-amber-300">kernel: slab_out_of_memory: order:3 flags:0x140dca</p>
                      <div className="py-1 px-2.5 my-1.5 rounded-lg bg-rose-950/70 border border-rose-800/60 text-rose-200 font-medium">
                        &gt; free_pages() called with mismatched refcount: 0 != 1
                      </div>
                      <p className="text-emerald-400 font-medium">+ Fix: swap atomic_dec_and_test() to seqlock barrier</p>
                    </div>
                  </div>
                  <div className="pt-3 mt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Reproduced on Kernel 6.8.2</span>
                    <span className="text-cyan-300 font-bold font-mono">Throughput: 18.4M IOPS (+31%)</span>
                  </div>
                </div>

                {/* Rich Live Poll / Take Widget Inside Standout Card (Span 5) */}
                <div className="lg:col-span-5 rounded-2xl bg-indigo-50/70 border border-indigo-100/90 p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1">
                        <Vote className="w-3.5 h-3.5 text-indigo-600" /> Quick Architect Poll
                      </span>
                      <span className="text-[10px] font-mono text-indigo-600 font-bold">294 votes</span>
                    </div>
                    <p className="text-xs font-medium text-slate-800 mb-3">
                      Which memory allocator do you ship in production microservices?
                    </p>
                    <div className="space-y-2 text-xs">
                      {/* Option A: jemalloc */}
                      <button
                        type="button"
                        onClick={() => handleVotePoll('jemalloc')}
                        className={cn(
                          'w-full text-left relative overflow-hidden rounded-xl border bg-white p-2.5 cursor-pointer transition-all',
                          pollVoted === 'jemalloc' ? 'border-indigo-600 ring-2 ring-indigo-500/20' : 'border-indigo-200 hover:border-indigo-400'
                        )}
                      >
                        <div className="absolute inset-y-0 left-0 bg-indigo-100/70 transition-all duration-500" style={{ width: `${pollVotes.jemalloc}%` }} />
                        <div className="relative flex items-center justify-between font-mono text-[11.5px]">
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            {pollVoted === 'jemalloc' && <Check className="w-3 h-3 text-indigo-600" />}
                            jemalloc (custom tuned)
                          </span>
                          <span className="font-bold text-indigo-700">{pollVotes.jemalloc}%</span>
                        </div>
                      </button>

                      {/* Option B: mimalloc */}
                      <button
                        type="button"
                        onClick={() => handleVotePoll('mimalloc')}
                        className={cn(
                          'w-full text-left relative overflow-hidden rounded-xl border bg-white p-2.5 cursor-pointer transition-all',
                          pollVoted === 'mimalloc' ? 'border-indigo-600 ring-2 ring-indigo-500/20' : 'border-slate-200 hover:border-indigo-400'
                        )}
                      >
                        <div className="absolute inset-y-0 left-0 bg-indigo-50/60 transition-all duration-500" style={{ width: `${pollVotes.mimalloc}%` }} />
                        <div className="relative flex items-center justify-between font-mono text-[11.5px]">
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            {pollVoted === 'mimalloc' && <Check className="w-3 h-3 text-indigo-600" />}
                            mimalloc (Microsoft)
                          </span>
                          <span className="font-bold text-slate-600">{pollVotes.mimalloc}%</span>
                        </div>
                      </button>

                      {/* Option C: glibc */}
                      <button
                        type="button"
                        onClick={() => handleVotePoll('glibc')}
                        className={cn(
                          'w-full text-left relative overflow-hidden rounded-xl border bg-white p-2.5 cursor-pointer transition-all',
                          pollVoted === 'glibc' ? 'border-indigo-600 ring-2 ring-indigo-500/20' : 'border-slate-200 hover:border-indigo-400'
                        )}
                      >
                        <div className="absolute inset-y-0 left-0 bg-indigo-50/40 transition-all duration-500" style={{ width: `${pollVotes.glibc}%` }} />
                        <div className="relative flex items-center justify-between font-mono text-[11.5px]">
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            {pollVoted === 'glibc' && <Check className="w-3 h-3 text-indigo-600" />}
                            glibc / standard libc
                          </span>
                          <span className="font-bold text-slate-600">{pollVotes.glibc}%</span>
                        </div>
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 pt-2 text-[10px] font-mono text-slate-500 flex items-center justify-between border-t border-indigo-100">
                    <span>Poll closes in 4 hours</span>
                    <button
                      type="button"
                      onClick={() => toast.info('Detailed telemetry: jemalloc is favored by 74% of C++ and Rust engineers in the survey')}
                      className="text-indigo-600 font-semibold cursor-pointer hover:underline"
                    >
                      View Breakdown →
                    </button>
                  </div>
                </div>
              </div>

              {/* Standout Card Bottom Action & Telemetry Deck */}
              <div className="pt-4 border-t border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Participant Stack & Count */}
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2.5 overflow-hidden">
                    <div className="relative inline-block w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
                      AR
                      <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                    </div>
                    <div className="relative inline-block w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-amber-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
                      KL
                      <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                    </div>
                    <div className="relative inline-block w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
                      DV
                    </div>
                    <div className="inline-block w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center ring-2 ring-white font-mono shadow-sm">
                      +62
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 font-mono text-xs">👥 64 engineers in discussion</span>
                    <span className="text-[11px] text-emerald-600 font-medium font-mono">● 14 live commenting right now</span>
                  </div>
                </div>

                {/* Center & Right Metrics & Jump Button */}
                <div className="flex items-center gap-3 ml-auto">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs font-mono text-xs text-indigo-700 font-bold">
                    <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                    <span>52 replies</span>
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="font-mono text-[11px] text-slate-400">Streaming 14m</div>
                    <div className="font-mono text-[10px] text-emerald-600 font-bold">Active 2m ago</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toast.success('Joined War Room #1: Dirty Page Sweeps Debugging. Live terminal syncing.');
                    }}
                    className="glow-primary-btn px-5 py-2.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-md shadow-indigo-600/30 cursor-pointer"
                  >
                    <span>Enter War Room</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* EXPLORE BENTO MASONRY: Natural Dynamic Heights and Widths (2-Col Responsive Grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* BENTO COLUMN 1 */}
            <div className="flex flex-col gap-6">
              {/* CARD: TALL CARD - BENCHMARK CURVE & SIDE-BY-SIDE METRICS */}
              <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                        EG
                      </div>
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 text-xs">@elena_g</span>
                        <span className="px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 text-[10px] font-mono font-bold">
                          DB Benchmarks
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">vector-search • HNSW</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-mono font-bold">
                    Benchmark Curve
                  </span>
                </div>

                {/* Embedded Benchmark Card Media */}
                <div className="px-4 pb-2">
                  <div className="rounded-xl bg-[#0b0f19] p-3.5 border border-slate-800 text-white font-mono text-[11px]">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-2 mb-2.5">
                      <span>10M Vectors (1536-dim OpenAI)</span>
                      <span className="text-emerald-400 font-semibold">Recall @ 10: 98.4%</span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-cyan-400 font-bold">pgvector 0.7 (HNSW)</span>
                          <span className="text-slate-300">4.2ms p99</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div className="bg-cyan-400 h-2 rounded-full" style={{ width: '88%' }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-indigo-400 font-bold">Pinecone Serverless</span>
                          <span className="text-slate-300">11.8ms p99</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div className="bg-indigo-500 h-2 rounded-full" style={{ width: '52%' }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-purple-400 font-bold">Qdrant In-Memory</span>
                          <span className="text-slate-300">3.8ms p99</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div className="bg-purple-400 h-2 rounded-full" style={{ width: '93%' }} />
                        </div>
                      </div>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Cost/month: $48 vs $310</span>
                      <span className="text-amber-400 font-bold">6.4x Savings</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-2">
                  <h3 className="font-display font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                    pgvector vs dedicated vector databases: we ran 10M vector load tests on a $40 Hetzner box.
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    Unless you cross 50M embeddings with dynamic metadata filter graphs, vanilla Postgres with pgvector 0.7 handles production traffic with faster p99s and zero data sync latency.
                  </p>
                </div>

                {/* Inline Reactions */}
                <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between gap-1 text-xs bg-slate-50/50">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleReaction('pgvector', 'light')}
                      className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer',
                        reactions.pgvector.userReacted === 'light'
                          ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                          : 'bg-white hover:bg-indigo-50 border-slate-200/80 text-slate-700'
                      )}
                    >
                      <span>💡</span> <span>{reactions.pgvector.light}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('pgvector', 'fire')}
                      className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer',
                        reactions.pgvector.userReacted === 'fire'
                          ? 'bg-rose-100 text-rose-800 border-rose-300'
                          : 'bg-white hover:bg-rose-50 border-slate-200/80 text-slate-700'
                      )}
                    >
                      <span>🔥</span> <span>{reactions.pgvector.fire}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('pgvector', 'think')}
                      className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer',
                        reactions.pgvector.userReacted === 'think'
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : 'bg-white hover:bg-amber-50 border-slate-200/80 text-slate-700'
                      )}
                    >
                      <span>🤔</span> <span>{reactions.pgvector.think}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark('pgvector_card', 'pgvector vs dedicated vector databases')}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    title="Bookmark Thread"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                {/* Card Bottom Telemetry Deck */}
                <div className="mt-auto p-3.5 bg-slate-50 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2 overflow-hidden">
                      <div className="relative inline-block w-6 h-6 rounded-full bg-purple-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        EG
                      </div>
                      <div className="relative inline-block w-6 h-6 rounded-full bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        MC
                      </div>
                      <div className="inline-block w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        +142
                      </div>
                    </div>
                    <span className="font-semibold text-slate-700 font-mono text-[11px]">👥 144 engaging</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-indigo-700 font-mono text-[11px] flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" /> 87 replies
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">Active 4m ago</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info('Navigating to full thread: pgvector load tests')}
                  className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-center text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Jump into Thread</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>

              {/* CARD: COMPACT PUNCHY SQUARE CARD - Micro-Roast / Hot Take */}
              <article className="bg-gradient-to-br from-amber-50/60 via-white to-orange-50/40 rounded-2xl border border-amber-200/80 shadow-sm hover:shadow-lg transition-all duration-300 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-[10px]">
                        TH
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 text-xs">@troy_hunt_dev</span>
                        <span className="text-[10px] font-mono text-slate-400 block -mt-0.5">Infra Lead</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-mono font-bold flex items-center gap-1">
                      <span className="text-xs">🌶️</span> Micro Hot Take
                    </span>
                  </div>
                  <p className="font-display font-bold text-sm text-slate-900 leading-snug">
                    "Stop putting Kubernetes inside Kubernetes to simulate multi-tenancy. You don't need a service mesh, you need three SQLite files and a read replica."
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-mono text-[10px]">
                      #Architecture
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-mono text-[10px]">
                      #Overengineering
                    </span>
                  </div>
                </div>

                {/* Compact Bottom Telemetry */}
                <div className="mt-4 pt-3 border-t border-amber-200/60 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-1.5">
                      <div className="w-5 h-5 rounded-full bg-amber-600 text-white text-[8px] flex items-center justify-center font-bold ring-1 ring-white">
                        TH
                      </div>
                      <div className="w-5 h-5 rounded-full bg-rose-500 text-white text-[8px] flex items-center justify-center font-bold ring-1 ring-white">
                        JL
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-slate-700">👥 48 engaging</span>
                  </div>
                  <span className="text-indigo-700 font-bold text-[11px]">💬 41 replies</span>
                  <span className="text-[10px] text-slate-400">Active 12m ago</span>
                </div>
              </article>

              {/* CARD: SHOW & TELL INTERACTIVE WASM PLAYGROUND */}
              <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center font-bold text-xs">
                        OA
                      </div>
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 text-xs">@omar_av</span>
                        <span className="px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 text-[10px] font-mono font-bold">
                          Graphics
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">zig • canvas renderers</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 text-[11px] font-mono font-bold">
                    ✨ Show &amp; Tell
                  </span>
                </div>
                <div className="px-4 pb-2">
                  <div className="rounded-xl bg-slate-900 p-4 border border-slate-800 text-slate-200">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-pink-500" />
                        wasm-recorder.zig
                      </span>
                      <span className="text-emerald-400 font-bold">14.2 KB gzipped</span>
                    </div>
                    <div className="bg-black/60 rounded-lg p-3 font-mono text-xs text-emerald-400 space-y-1">
                      <p>
                        <span className="text-slate-500">$</span> rec --target=svg --fps=60
                      </p>
                      <p className="text-slate-300">Recording pty: 80x24 ANSI sequence...</p>
                      <p className="text-cyan-400">✓ Exported 3,420 frames to standalone interactive SVG</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 pt-2">
                  <h3 className="font-display font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                    I built a zero-dependency terminal recorder in WebAssembly that emits raw animated SVGs.
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    No GIF compression artifacts, completely selectable text in the SVG, and renders at 60 FPS directly in browser memory without sending keystrokes to an external API.
                  </p>
                </div>

                {/* Inline Quick Reactions */}
                <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between gap-1 text-xs bg-slate-50/50">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleReaction('wasmRecorder', 'light')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>💡</span> <span>{reactions.wasmRecorder.light}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('wasmRecorder', 'fire')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>🔥</span> <span>{reactions.wasmRecorder.fire}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('wasmRecorder', 'think')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>🤔</span> <span>{reactions.wasmRecorder.think}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark('wasm_card', 'zero-dependency terminal recorder in WebAssembly')}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    title="Bookmark Thread"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                {/* Bottom Telemetry */}
                <div className="mt-auto p-3.5 bg-slate-50 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2 overflow-hidden">
                      <div className="relative inline-block w-6 h-6 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        OA
                      </div>
                      <div className="relative inline-block w-6 h-6 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        TH
                      </div>
                      <div className="inline-block w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        +48
                      </div>
                    </div>
                    <span className="font-semibold text-slate-700 font-mono text-[11px]">👥 51 engaging</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-indigo-700 font-mono text-[11px]">💬 32 replies</span>
                    <span className="text-[10px] text-slate-400 font-mono">Active 24m ago</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info('Interactive playground loaded: wasm-recorder demo')}
                  className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-center text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Jump into Thread</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            </div>

            {/* BENTO COLUMN 2 */}
            <div className="flex flex-col gap-6">
              {/* CARD: HEATED DUAL PERSPECTIVE DEBATE CARD */}
              <article className="bg-white rounded-2xl border-2 border-indigo-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col relative">
                <div className="absolute top-0 right-0 bg-gradient-to-l from-indigo-600 to-violet-600 text-white px-3 py-1 text-[10px] font-mono font-bold uppercase rounded-bl-xl tracking-wider">
                  🔥 Heated Stance
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 text-white flex items-center justify-center font-bold text-xs">
                        CL
                      </div>
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 text-xs">@claire_wasm</span>
                        <span className="px-1.5 py-0.2 rounded bg-pink-50 text-pink-700 text-[10px] font-mono font-bold">
                          WASM Core
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">browser • compilers</p>
                    </div>
                  </div>
                </div>
                <div className="px-4">
                  <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold font-mono">
                    ⚡ Tech Debate
                  </span>
                  <h3 className="font-display font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug mt-1.5">
                    Are Server Actions making standard REST endpoints obsolete for modern fullstack devs?
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border-l-4 border-emerald-500 text-xs text-slate-700 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                      <span className="flex items-center gap-1">
                        <span>✅</span> Pro Server Actions:
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">@claire_wasm</span>
                    </div>
                    <p className="italic text-slate-600">
                      "We deleted 4,200 lines of Zod fetch wrappers and hydration glue. End-to-end TypeScript typesafety without tRPC overhead is an unmatched DX upgrade."
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border-l-4 border-amber-500 text-xs text-slate-700 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-amber-800">
                      <span className="flex items-center gap-1">
                        <span>⚠️</span> Counterpoint Critique:
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">@elena_g</span>
                    </div>
                    <p className="italic text-slate-600">
                      "Until mobile apps and 3rd party webhooks can execute your Server Actions directly, you end up maintaining two parallel backends anyway."
                    </p>
                  </div>
                </div>

                {/* Inline Reactions */}
                <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between gap-1 text-xs bg-slate-50/50">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleReaction('serverActions', 'light')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>💡</span> <span>{reactions.serverActions.light}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('serverActions', 'fire')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>🔥</span> <span>{reactions.serverActions.fire}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('serverActions', 'think')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>🤔</span> <span>{reactions.serverActions.think}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark('server_actions_card', 'Are Server Actions making standard REST endpoints obsolete?')}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    title="Bookmark Thread"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                {/* Card Bottom Telemetry */}
                <div className="mt-auto p-3.5 bg-slate-50 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2 overflow-hidden">
                      <div className="relative inline-block w-6 h-6 rounded-full bg-pink-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        CL
                      </div>
                      <div className="relative inline-block w-6 h-6 rounded-full bg-indigo-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        EG
                      </div>
                      <div className="inline-block w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        +118
                      </div>
                    </div>
                    <span className="font-semibold text-slate-700 font-mono text-[11px]">👥 121 engaging</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-indigo-700 font-mono text-[11px]">💬 88 replies</span>
                    <span className="text-[10px] text-slate-400 font-mono">Active 4m ago</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info('Opened thread: Server Actions vs REST debate')}
                  className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-center text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Jump into Thread</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>

              {/* CARD: TECH DIAGRAM SNAPSHOT CARD */}
              <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-xs">
                        DK
                      </div>
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 text-xs">@david_k</span>
                        <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 text-[10px] font-mono font-bold">
                          Staff Infra
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">distributed • Raft consensus</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-mono font-bold">
                    Tech Diagram
                  </span>
                </div>
                <div className="px-4 pb-2">
                  <div className="h-44 w-full rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 relative overflow-hidden flex flex-col justify-between border border-slate-800">
                    <div className="flex items-center justify-between text-[11px] font-mono text-indigo-200">
                      <span className="px-2 py-1 rounded bg-indigo-900/80 border border-indigo-700 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" /> Client Ingest
                      </span>
                      <span className="text-slate-400">── gRPC Stream ──&gt;</span>
                      <span className="px-2 py-1 rounded bg-indigo-900/80 border border-indigo-700 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-cyan-400" /> Envoy Gateway
                      </span>
                    </div>
                    <div className="my-auto py-2 flex items-center justify-around font-mono text-[10px]">
                      <div className="p-2 rounded-lg bg-slate-800/90 border border-indigo-500/40 text-center w-28 shadow-lg">
                        <div className="text-rose-400 font-bold">Node A (Leader)</div>
                        <div className="text-slate-400 text-[9px]">Term 14 • 120k QPS</div>
                      </div>
                      <div className="text-indigo-400 font-bold text-base animate-pulse">⇌ Heartbeat</div>
                      <div className="p-2 rounded-lg bg-slate-800/90 border border-slate-700 text-center w-28">
                        <div className="text-emerald-400 font-bold">Node B (Follower)</div>
                        <div className="text-slate-400 text-[9px]">Replication Lag: 1ms</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800/70 pt-2">
                      <span>Architecture Draft v3.4</span>
                      <span className="text-emerald-400 font-semibold">Zero-downtime Partition Proof</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 pt-2">
                  <h3 className="font-display font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                    Why we dropped ZooKeeper and moved our 80-broker Kafka cluster to KRaft metadata mode.
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    Controller failover dropped from 42 seconds to 450 milliseconds under network partitions. Full diagram and rollout plan inside.
                  </p>
                </div>

                {/* Inline Quick Reactions */}
                <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between gap-1 text-xs bg-slate-50/50">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleReaction('kraft', 'light')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>💡</span> <span>{reactions.kraft.light}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('kraft', 'fire')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>🔥</span> <span>{reactions.kraft.fire}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReaction('kraft', 'think')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 border border-slate-200/80 text-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      <span>🤔</span> <span>{reactions.kraft.think}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark('kraft_card', 'Kafka KRaft metadata mode rollout')}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    title="Bookmark Thread"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                {/* Card Bottom Meta */}
                <div className="mt-auto p-3.5 bg-slate-50 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2 overflow-hidden">
                      <div className="relative inline-block w-6 h-6 rounded-full bg-teal-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        DK
                      </div>
                      <div className="relative inline-block w-6 h-6 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        SL
                      </div>
                      <div className="inline-block w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        +91
                      </div>
                    </div>
                    <span className="font-semibold text-slate-700 font-mono text-[11px]">👥 94 engaging</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-indigo-700 font-mono text-[11px]">💬 84 replies</span>
                    <span className="text-[10px] text-slate-400 font-mono">Started 2h ago • Active now</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info('Opened architecture diagram: KRaft Raft consensus')}
                  className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-center text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Jump into Thread</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>

              {/* CARD: COMPACT QUICK COMMUNITY QUERY / ASK */}
              <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg transition-all duration-300 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold text-[10px]">
                        SK
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 text-xs">@sam_keebs</span>
                        <span className="text-[10px] font-mono text-slate-400 block -mt-0.5">Solo Founder</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-mono font-bold">
                      🌱 Career &amp; Health
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-900 leading-snug">
                    How do you gracefully handle being the sole engineer on an undocumented 8-year monolith?
                  </h4>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                    Zero integration tests, zero runbooks, customer cron jobs failing silently. 4 defensive survival rules preventing burnout.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-1.5">
                      <div className="w-5 h-5 rounded-full bg-sky-500 text-white text-[8px] flex items-center justify-center font-bold ring-1 ring-white">
                        SK
                      </div>
                      <div className="w-5 h-5 rounded-full bg-purple-500 text-white text-[8px] flex items-center justify-center font-bold ring-1 ring-white">
                        NR
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-slate-700">👥 59 engaging</span>
                  </div>
                  <span className="text-indigo-700 font-bold text-[11px]">💬 59 replies</span>
                  <span className="text-[10px] text-slate-400">Active 1h ago</span>
                </div>
              </article>
            </div>
          </div>

          {/* End of Social Stream Indicator */}
          <div className="text-center py-10 flex flex-col items-center justify-center gap-2 text-slate-500">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-700">You're caught up with today's engineering drops.</p>
            <p className="text-xs text-slate-400 font-mono">
              Check back in 15 minutes for fresh broadcast takes and benchmark replays.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: DEDICATED DISCUSSIONS SIDEBAR (Spans 4 or 3 cols) */}
        <aside className="xl:col-span-4 2xl:col-span-3 flex flex-col gap-5 sticky top-24">
          {/* 1. LIVE AUDIO STAGES / SPACES HAPPENING NOW */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                </span>
                <h3 className="font-display font-bold text-sm text-slate-900 tracking-tight">Live Audio Stages</h3>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200/70">
                2 Spaces
              </span>
            </div>

            {/* Active Stages List */}
            <div className="space-y-3 pt-3">
              {/* Audio Room 1 */}
              <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-50/50 to-slate-50 border border-indigo-100/80 hover:border-indigo-300 transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-mono font-bold">
                    🦀 Systems
                  </span>
                  <span className="text-[10px] font-mono text-rose-600 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" /> 142 tuning in
                  </span>
                </div>
                <h4 className="font-semibold text-xs text-slate-900 leading-snug">
                  DeepSeek v3 Architecture: MoE Routing Debrief
                </h4>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-indigo-100/60">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[8px] flex items-center justify-center font-bold">
                      AP
                    </div>
                    <span className="text-[11px] text-slate-600 font-medium">Host: @alex_p</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTuneIn('DeepSeek v3 Architecture: MoE Routing Debrief')}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold font-mono flex items-center gap-1 shadow-xs transition-colors cursor-pointer',
                      activeAudioStage === 'DeepSeek v3 Architecture: MoE Routing Debrief'
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    )}
                  >
                    <Headphones className="w-3 h-3" />
                    <span>{activeAudioStage === 'DeepSeek v3 Architecture: MoE Routing Debrief' ? 'Tuned In' : 'Tune In'}</span>
                  </button>
                </div>
              </div>

              {/* Audio Room 2 */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-indigo-300 transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 text-[10px] font-mono font-bold">
                    ⚡ Kernel
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 font-medium">88 listening</span>
                </div>
                <h4 className="font-semibold text-xs text-slate-900 leading-snug">
                  Rust Async Runtimes vs Go Channels in High IOPS
                </h4>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200/60">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-teal-600 text-white text-[8px] flex items-center justify-center font-bold">
                      MK
                    </div>
                    <span className="text-[11px] text-slate-600 font-medium">Host: @m_kline</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTuneIn('Rust Async Runtimes vs Go Channels in High IOPS')}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 text-[11px] font-semibold font-mono flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Mic className="w-3 h-3 text-indigo-600" />
                    <span>Join Mic</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Start Huddle Button */}
            <div className="mt-3.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => toast.success('Live Huddle initialized! Share join token with teammates.', { title: 'Huddle Active' })}
                className="w-full py-2 px-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-100/60 text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Host Live Engineering Huddle</span>
              </button>
            </div>
          </div>

          {/* 2. SURGING DEBATE OF THE HOUR */}
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-[#18113c] text-white rounded-2xl p-4 shadow-md relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between mb-2.5">
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                <span>🔥 Debate of the Hour</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ends in 28m</span>
            </div>
            <h3 className="font-display font-bold text-sm text-white leading-snug">
              "Should all new cloud services ban ORMs in favor of typed raw SQL builders?"
            </h3>

            {/* Interactive Mini Take Voting */}
            <div className="mt-3.5 space-y-2">
              <button
                type="button"
                onClick={() => handleVoteDebate('rawSql')}
                className={cn(
                  'w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer group',
                  debateVote === 'rawSql'
                    ? 'bg-indigo-600/30 border-indigo-400 text-white'
                    : 'bg-white/10 hover:bg-white/15 border-white/10'
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full border border-indigo-400 flex items-center justify-center text-[10px] text-indigo-300 font-bold">
                    A
                  </span>
                  <span className="text-xs text-slate-200">Yes, ORMs conceal slow queries</span>
                </div>
                <span className="font-mono text-[11px] text-emerald-400 font-bold">
                  {debateVotes.rawSql}%
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleVoteDebate('orm')}
                className={cn(
                  'w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer group',
                  debateVote === 'orm'
                    ? 'bg-indigo-600/30 border-indigo-400 text-white'
                    : 'bg-white/5 hover:bg-white/10 border-white/10'
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full border border-slate-500 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                    B
                  </span>
                  <span className="text-xs text-slate-300">No, Prisma/Drizzle DX saves time</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 font-bold">
                  {debateVotes.orm}%
                </span>
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-white/10">
              <span>340 votes tallied</span>
              <button
                type="button"
                onClick={() => toast.success('Take composer opened for Debate of the Hour')}
                className="text-indigo-300 hover:text-white font-semibold underline underline-offset-2 cursor-pointer"
              >
                Drop Take →
              </button>
            </div>
          </div>

          {/* 3. LIVE ACTIVE ARCHITECTS ONLINE NOW */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display font-bold text-sm text-slate-900 tracking-tight flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Verified Architects Online
              </h3>
              <span className="text-[11px] font-mono text-slate-400 font-semibold">18 active</span>
            </div>

            <div className="space-y-3 pt-3">
              {/* Architect 1 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 text-white text-[10px] font-bold flex items-center justify-center">
                      JL
                    </div>
                    <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-xs text-slate-900">@jon_latency</span>
                      <span className="text-[9px] font-mono text-indigo-700 bg-indigo-50 px-1 rounded">L7</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono block">Reviewing eBPF threads</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handlePingArchitect('jon_latency')}
                  disabled={pingedArchitects['jon_latency']}
                  className={cn(
                    'px-2 py-1 rounded-md text-[11px] font-semibold font-mono cursor-pointer transition-colors',
                    pingedArchitects['jon_latency']
                      ? 'text-slate-400 bg-slate-100'
                      : 'text-indigo-600 hover:bg-indigo-50'
                  )}
                >
                  {pingedArchitects['jon_latency'] ? 'Pinged' : 'Ping'}
                </button>
              </div>

              {/* Architect 2 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                      MR
                    </div>
                    <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-xs text-slate-900">@maria_rust</span>
                      <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1 rounded">Compiler</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono block">Stage Speaker #2</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handlePingArchitect('maria_rust')}
                  disabled={pingedArchitects['maria_rust']}
                  className={cn(
                    'px-2 py-1 rounded-md text-[11px] font-semibold font-mono cursor-pointer transition-colors',
                    pingedArchitects['maria_rust']
                      ? 'text-slate-400 bg-slate-100'
                      : 'text-indigo-600 hover:bg-indigo-50'
                  )}
                >
                  {pingedArchitects['maria_rust'] ? 'Pinged' : 'Ping'}
                </button>
              </div>

              {/* Architect 3 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                      KL
                    </div>
                    <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-xs text-slate-900">@kevin_k8s</span>
                      <span className="text-[9px] font-mono text-cyan-700 bg-cyan-50 px-1 rounded">SRE</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono block">Author of 12 RCAs</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handlePingArchitect('kevin_k8s')}
                  disabled={pingedArchitects['kevin_k8s']}
                  className={cn(
                    'px-2 py-1 rounded-md text-[11px] font-semibold font-mono cursor-pointer transition-colors',
                    pingedArchitects['kevin_k8s']
                      ? 'text-slate-400 bg-slate-100'
                      : 'text-indigo-600 hover:bg-indigo-50'
                  )}
                >
                  {pingedArchitects['kevin_k8s'] ? 'Pinged' : 'Ping'}
                </button>
              </div>
            </div>
          </div>

          {/* 4. QUICK COMMUNITY GUIDELINES & RSS EXPORT */}
          <div className="p-3.5 rounded-2xl bg-slate-100/80 border border-slate-200/70 text-slate-500 text-[11px] space-y-1.5">
            <div className="flex items-center justify-between text-slate-700 font-semibold font-mono">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                Verified Engineering Rules
              </span>
              <button
                type="button"
                onClick={() => toast.info('Protocol 1.0: All claims require flamegraphs, reproducible repo links, or compiler traces.')}
                className="text-indigo-600 text-[10px] hover:underline cursor-pointer"
              >
                Protocol
              </button>
            </div>
            <p className="leading-relaxed">
              All claims require reproducible flamegraphs, compiler benchmarks, or repository links. High signal only.
            </p>
          </div>
        </aside>
      </div>

      {/* Floating Action Button (New Discussion / Broadcast Take) */}
      <aside className="fixed bottom-8 right-8 z-40">
        <button
          type="button"
          onClick={() => navigate('/ask')}
          className="glow-primary-btn group flex items-center gap-2.5 px-5 py-3.5 rounded-full text-white font-semibold text-sm shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
          <span className="tracking-tight">New Discussion</span>
        </button>
      </aside>
    </div>
  );
}
