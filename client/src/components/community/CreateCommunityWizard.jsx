import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Globe,
  Eye,
  Lock,
  ArrowRight,
  ArrowLeft,
  Check,
  Pencil,
  Sparkles,
  Shield,
  HelpCircle,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/api/axios';
import { cn } from '@/lib/utils';

// Multi-select Topics matching Image 1
export const COMMUNITY_TOPICS = [
  { id: 'anime', label: 'Anime & Cosplay', emoji: '🍣' },
  { id: 'art', label: 'Art', emoji: '🎨' },
  { id: 'business', label: 'Business & Finance', emoji: '💵' },
  { id: 'collectibles', label: 'Collectibles & Other Hobbies', emoji: '🧩' },
  { id: 'education', label: 'Education & Career', emoji: '🧑‍🏫' },
  { id: 'fashion', label: 'Fashion & Beauty', emoji: '🪙' },
  { id: 'food', label: 'Food & Drinks', emoji: '🍔' },
  { id: 'games', label: 'Games', emoji: '👾' },
  { id: 'health', label: 'Health', emoji: '💗' },
  { id: 'home', label: 'Home & Garden', emoji: '🏡' },
  { id: 'humanities', label: 'Humanities & Law', emoji: '📜' },
  { id: 'identity', label: 'Identity & Relationships', emoji: '🌈' },
  { id: 'internet', label: 'Internet Culture', emoji: '👩‍🎤' },
  { id: 'movies', label: 'Movies & TV', emoji: '🎬' },
  { id: 'music', label: 'Music', emoji: '🎶' },
  { id: 'nature', label: 'Nature & Outdoors', emoji: '🌿' },
  { id: 'news', label: 'News & Politics', emoji: '📰' },
  { id: 'places', label: 'Places & Travel', emoji: '🌐' },
  { id: 'popculture', label: 'Pop Culture', emoji: '✨' },
  { id: 'qna', label: 'Q&As & Stories', emoji: '✏️' },
  { id: 'reading', label: 'Reading & Writing', emoji: '📖' },
  { id: 'sciences', label: 'Sciences', emoji: '🧪' },
  { id: 'spooky', label: 'Spooky', emoji: '💀' },
  { id: 'sports', label: 'Sports', emoji: '🏅' },
  { id: 'technology', label: 'Technology', emoji: '🛸' },
  { id: 'vehicles', label: 'Vehicles', emoji: '🚗' },
  { id: 'wellness', label: 'Wellness', emoji: '🧘' },
  { id: 'adult', label: 'Adult Content', emoji: '🟫' },
  { id: 'mature', label: 'Mature Topics', emoji: '🔞' },
];

// Canvas Confetti Celebration Engine for Step 4
function ConfettiCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const colors = ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#3b82f6', '#fbbf24', '#e11d48'];
    const particles = [];
    const particleCount = 85;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 200,
        y: canvas.height * 0.35 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 10 - 4,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        gravity: 0.28,
        drag: 0.98,
        opacity: 1,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.opacity = Math.max(0, p.opacity - 0.006);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });

      if (particles.some((p) => p.opacity > 0)) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
}

export function CreateCommunityWizard({ isOpen, onClose, onCreated }) {
  const navigate = useNavigate();

  // Wizard Step (1, 2, 3, 4)
  const [step, setStep] = useState(1);

  // Form State
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [communityType, setCommunityType] = useState('public'); // 'public' | 'restricted' | 'private'
  const [isMature, setIsMature] = useState(false);
  const [communityName, setCommunityName] = useState('');
  const [description, setDescription] = useState('');
  const [baseColor, setBaseColor] = useState('#eab308');

  // Loading & Created Community
  const [loading, setLoading] = useState(false);
  const [createdCommunity, setCreatedCommunity] = useState(null);

  // Reset when opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedTopics([]);
      setCommunityType('public');
      setIsMature(false);
      setCommunityName('');
      setDescription('');
      setBaseColor('#eab308');
      setCreatedCommunity(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Toggle Topic Multi-Select
  const toggleTopic = (topicLabel) => {
    setSelectedTopics((prev) =>
      prev.includes(topicLabel)
        ? prev.filter((t) => t !== topicLabel)
        : [...prev, topicLabel]
    );
  };

  // Step 3 -> 4 Submission: Save in Database
  const handleCreateCommunity = async () => {
    if (!communityName.trim()) {
      toast.error('Please enter a community name.');
      return;
    }
    if (!description.trim()) {
      toast.error('Please enter a community description.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: communityName.trim(),
        description: description.trim(),
        topics: selectedTopics,
        type: communityType,
        isMature,
        baseColor,
      };

      const res = await api.post('/communities', payload);
      const newComm = res.data?.community;

      setCreatedCommunity(newComm);
      setStep(4);
      toast.success(`🎉 You created r/${newComm.name}! You are now the Admin.`);
      onCreated?.(newComm);
    } catch (err) {
      console.error('Failed to create community:', err);
      toast.error(err.response?.data?.error || 'Failed to create community. Try another name.');
    } finally {
      setLoading(false);
    }
  };

  // Clean formatted name
  const formattedSlug = communityName
    .toLowerCase()
    .replace(/^r\//, '')
    .replace(/^c\//, '')
    .trim()
    .replace(/\s+/g, '-');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in-50 duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={step === 4 ? undefined : onClose}
      />

      {/* Main Modal Dialog (Theme: Sleek Dark / Charcoal matching screenshots) */}
      <div className="relative w-full max-w-2xl bg-[#121418] border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-slate-100 z-10 flex flex-col max-h-[92vh]">
        {/* Close button at top right */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-40 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Step 4 Celebration Confetti Animation */}
        {step === 4 && <ConfettiCanvas />}

        {/* ================= STEP 1: TOPIC SELECTION ================= */}
        {step === 1 && (
          <div className="flex flex-col flex-1 p-6 sm:p-7 overflow-y-auto no-scrollbar">
            <div className="mb-5">
              <h2 className="font-display font-bold text-2xl sm:text-[26px] text-white tracking-tight leading-snug">
                What will your community be about?
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Choose a topic to help redditors discover your community
              </p>
            </div>

            {/* Topics Multi-Select Pill Grid */}
            <div className="flex flex-wrap gap-2 pt-1 pb-4">
              {COMMUNITY_TOPICS.map((topic) => {
                const isSelected = selectedTopics.includes(topic.label);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => toggleTopic(topic.label)}
                    className={cn(
                      'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium border transition-all cursor-pointer select-none',
                      isSelected
                        ? 'bg-white text-slate-900 border-white shadow-xs font-semibold scale-102'
                        : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10 hover:border-white/20'
                    )}
                  >
                    <span>{topic.emoji}</span>
                    <span>{topic.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Footer with Pagination Dots, Cancel, Next */}
            <div className="mt-auto pt-6 border-t border-white/10 flex items-center justify-between">
              {/* Pagination Dots (Step 1 active) */}
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={selectedTopics.length === 0}
                  onClick={() => setStep(2)}
                  className={cn(
                    'px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer',
                    selectedTopics.length > 0
                      ? 'bg-white text-slate-900 hover:bg-slate-100 shadow-md'
                      : 'bg-white/10 text-slate-500 cursor-not-allowed'
                  )}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 2: PRIVACY & TYPE ================= */}
        {step === 2 && (
          <div className="flex flex-col flex-1 p-6 sm:p-7 overflow-y-auto no-scrollbar">
            <div className="mb-5">
              <h2 className="font-display font-bold text-2xl sm:text-[26px] text-white tracking-tight leading-snug">
                What kind of community is this?
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                Decide who can view and contribute in your community. Only public communities show up in
                search. <strong className="text-slate-300">Important:</strong> Once set, you will need to
                submit a request to change your community type.
              </p>
            </div>

            {/* Privacy Radio List */}
            <div className="flex flex-col gap-2.5">
              {/* Public */}
              <div
                onClick={() => setCommunityType('public')}
                className={cn(
                  'flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer',
                  communityType === 'public'
                    ? 'bg-white/10 border-white/30'
                    : 'bg-white/5 border-white/10 hover:bg-white/8'
                )}
              >
                <div className="flex items-center gap-3.5">
                  <Globe className="w-5 h-5 text-slate-300 shrink-0" />
                  <div>
                    <h4 className="font-semibold text-sm text-white leading-tight">Public</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Anyone can view, post, and comment to this community
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0',
                    communityType === 'public' ? 'border-white' : 'border-slate-500'
                  )}
                >
                  {communityType === 'public' && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                </div>
              </div>

              {/* Restricted */}
              <div
                onClick={() => setCommunityType('restricted')}
                className={cn(
                  'flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer',
                  communityType === 'restricted'
                    ? 'bg-white/10 border-white/30'
                    : 'bg-white/5 border-white/10 hover:bg-white/8'
                )}
              >
                <div className="flex items-center gap-3.5">
                  <Eye className="w-5 h-5 text-slate-300 shrink-0" />
                  <div>
                    <h4 className="font-semibold text-sm text-white leading-tight">Restricted</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Anyone can view, but only approved users can contribute
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0',
                    communityType === 'restricted' ? 'border-white' : 'border-slate-500'
                  )}
                >
                  {communityType === 'restricted' && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                </div>
              </div>

              {/* Private */}
              <div
                onClick={() => setCommunityType('private')}
                className={cn(
                  'flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer',
                  communityType === 'private'
                    ? 'bg-white/10 border-white/30'
                    : 'bg-white/5 border-white/10 hover:bg-white/8'
                )}
              >
                <div className="flex items-center gap-3.5">
                  <Lock className="w-5 h-5 text-slate-300 shrink-0" />
                  <div>
                    <h4 className="font-semibold text-sm text-white leading-tight">Private</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Only approved users can view and contribute
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0',
                    communityType === 'private' ? 'border-white' : 'border-slate-500'
                  )}
                >
                  {communityType === 'private' && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                </div>
              </div>

              {/* Mature Toggle (18+) */}
              <div className="mt-2 pt-3 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-xs font-mono font-bold text-slate-300">
                    18
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-white">Mature (18+)</h4>
                    <p className="text-xs text-slate-400">Users must be over 18 to view and contribute</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMature(!isMature)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative cursor-pointer',
                    isMature ? 'bg-indigo-600' : 'bg-white/20'
                  )}
                >
                  <span
                    className={cn(
                      'block w-5 h-5 rounded-full bg-white transition-transform absolute top-0.5 left-0.5 shadow-sm',
                      isMature && 'translate-x-5'
                    )}
                  />
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-4 leading-normal">
              By continuing, you agree to our{' '}
              <span className="text-slate-200 underline cursor-pointer">Mod Code of Conduct</span> and
              acknowledge that you understand the{' '}
              <span className="text-slate-200 underline cursor-pointer">Community Rules</span>.
            </p>

            {/* Footer */}
            <div className="mt-auto pt-5 border-t border-white/10 flex items-center justify-between">
              {/* Pagination Dots (Step 2 active) */}
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white text-slate-900 hover:bg-slate-100 transition-all cursor-pointer shadow-md"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 3: NAME, DESCRIPTION & LIVE PREVIEW ================= */}
        {step === 3 && (
          <div className="flex flex-col flex-1 p-6 sm:p-7 overflow-y-auto no-scrollbar">
            <div className="mb-5">
              <h2 className="font-display font-bold text-2xl sm:text-[26px] text-white tracking-tight leading-snug">
                Tell us about your community
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                A name and description help people understand what your community is all about.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Left Column: Inputs */}
              <div className="md:col-span-7 flex flex-col gap-4">
                {/* Community Name Input */}
                <div>
                  <div className="relative rounded-xl border border-white/20 bg-white/5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 p-3 transition-all">
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Community name <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex items-center text-sm font-mono text-white">
                      <span className="text-slate-400 select-none mr-1">r/</span>
                      <input
                        type="text"
                        maxLength={21}
                        value={communityName}
                        onChange={(e) => setCommunityName(e.target.value.replace(/\s+/g, '_'))}
                        placeholder="communityname"
                        className="w-full bg-transparent outline-none text-white placeholder:text-slate-500 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end text-[10px] font-mono text-slate-400 mt-1 pr-1">
                    {communityName.length}/21
                  </div>
                </div>

                {/* Description Textarea */}
                <div>
                  <div className="relative rounded-xl border border-white/20 bg-white/5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 p-3 transition-all">
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Description <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      rows={5}
                      maxLength={500}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Your community description..."
                      className="w-full bg-transparent outline-none text-white placeholder:text-slate-500 text-xs sm:text-sm resize-none"
                    />
                  </div>
                  <div className="flex justify-end text-[10px] font-mono text-slate-400 mt-1 pr-1">
                    {description.length}/500
                  </div>
                </div>
              </div>

              {/* Right Column: Live Card Preview matching Image 3 & 4 */}
              <div className="md:col-span-5 flex flex-col">
                <div className="rounded-2xl border border-white/10 bg-[#161a20] overflow-hidden shadow-lg flex flex-col">
                  {/* Banner placeholder */}
                  <div className="h-20 w-full bg-gradient-to-r from-slate-800 to-zinc-900 relative" />

                  {/* Card Content */}
                  <div className="p-4 pt-0 -mt-6 flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 border-2 border-[#161a20] shadow-md flex items-center justify-center font-bold text-white font-mono text-sm shrink-0">
                        r/
                      </div>
                      <div className="min-w-0 pt-3">
                        <h4 className="font-display font-bold text-sm text-white truncate leading-tight">
                          r/{formattedSlug || 'communityname'}
                        </h4>
                        <p className="text-[10px] font-mono text-slate-400">
                          1 weekly visitor · 1 weekly contributor
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                      {description || 'Your community description'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-6 border-t border-white/10 flex items-center justify-between">
              {/* Pagination Dots (Step 3 active) */}
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={loading || !communityName.trim() || !description.trim()}
                  onClick={handleCreateCommunity}
                  className={cn(
                    'px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-md',
                    communityName.trim() && description.trim()
                      ? 'bg-white text-slate-900 hover:bg-slate-100'
                      : 'bg-white/10 text-slate-500 cursor-not-allowed'
                  )}
                >
                  {loading ? 'Creating…' : 'Create Community'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 4: CELEBRATION & SUCCESS ================= */}
        {step === 4 && (
          <div className="relative flex flex-col md:flex-row flex-1 overflow-hidden min-h-[460px]">
            {/* Left Column: Celebration message & guidelines */}
            <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between z-20">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-semibold border border-amber-500/30">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Privileges Granted</span>
                </div>

                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight leading-tight">
                  You launched a new community!
                </h2>

                <div>
                  <h3 className="font-display font-bold text-sm text-slate-200">
                    Here’s what you should know
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                    We’ve applied some settings to help you get started. You can view and edit them anytime
                    in your mod tools.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-emerald-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                    <span>Rules</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-emerald-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                    <span>Welcome guide</span>
                  </span>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const slug = createdCommunity?.slug || formattedSlug;
                    onClose();
                    navigate(`/communities/${slug}`);
                  }}
                  className="px-5 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Go To Community Page
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const slug = createdCommunity?.slug || formattedSlug;
                    onClose();
                    navigate(`/communities/${slug}`);
                  }}
                  className="px-6 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white text-slate-900 hover:bg-slate-100 transition-all cursor-pointer shadow-md"
                >
                  View Next Steps
                </button>
              </div>
            </div>

            {/* Right Column: Golden Warm Preview Container matching Image 5 */}
            <div className="w-full md:w-[320px] bg-gradient-to-br from-amber-700 via-amber-800 to-amber-950 p-6 flex flex-col items-center justify-center relative border-t md:border-t-0 md:border-l border-white/10 z-20">
              {/* Floating Community Card */}
              <div className="w-full rounded-2xl bg-[#161a20] border border-white/15 overflow-hidden shadow-2xl flex flex-col">
                {/* Golden banner with pattern + pencil icon */}
                <div
                  className="h-24 w-full relative flex items-center justify-center"
                  style={{ backgroundColor: baseColor }}
                >
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.8)_0%,transparent_100%)]" />
                  <button
                    type="button"
                    onClick={() => {
                      const colors = ['#eab308', '#6366f1', '#10b981', '#ec4899', '#f97316'];
                      const next = colors[(colors.indexOf(baseColor) + 1) % colors.length];
                      setBaseColor(next);
                      toast.success('Updated banner accent color!');
                    }}
                    className="absolute right-3 top-3 p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors cursor-pointer"
                    title="Change banner color"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Card Content */}
                <div className="p-4 pt-0 -mt-6 flex flex-col gap-2">
                  <div className="relative w-12 h-12">
                    <div className="w-12 h-12 rounded-full bg-white text-amber-600 border-2 border-[#161a20] shadow-md flex items-center justify-center font-bold text-xl font-display">
                      ?
                    </div>
                    <span className="absolute bottom-0 right-0 p-1 rounded-full bg-black text-white text-[9px]">
                      <Pencil className="w-2.5 h-2.5" />
                    </span>
                  </div>

                  <div className="mt-1">
                    <h4 className="font-display font-bold text-base text-white truncate leading-tight">
                      r/{createdCommunity?.name || formattedSlug || 'communityname'}
                    </h4>
                    <p className="text-[10px] font-mono text-slate-400">
                      1 weekly visitor · 1 weekly contributor
                    </p>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mt-1">
                    {createdCommunity?.description || description || 'dfaff'}
                  </p>

                  {/* Base Color Picker Trigger */}
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        const colors = ['#eab308', '#6366f1', '#10b981', '#ec4899', '#f97316', '#3b82f6'];
                        const next = colors[(colors.indexOf(baseColor) + 1) % colors.length];
                        setBaseColor(next);
                        toast.success('Base color adjusted!');
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 py-1.5 px-3 rounded-full border border-white/20 hover:border-white/40 text-xs font-semibold text-white transition-all cursor-pointer"
                    >
                      <Pencil className="w-3 h-3 text-slate-300" />
                      <span>Base Color</span>
                      <span
                        className="w-3 h-3 rounded-full border border-white/40 inline-block ml-1"
                        style={{ backgroundColor: baseColor }}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default CreateCommunityWizard;
