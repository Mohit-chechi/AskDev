import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Search,
  Sparkles,
  Flame,
  Check,
  ShieldCheck,
  Code2,
  Layers,
  MousePointerClick,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AnswerPill } from '@/components/ui/AnswerPill';
import { TagChip } from '@/components/ui/TagChip';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Avatar } from '@/components/ui/Avatar';
import { VoteControl } from '@/components/ui/VoteControl';
import { Tabs } from '@/components/ui/Tabs';
import { SortTabs } from '@/components/ui/SortTabs';
import { QuestionCard } from '@/components/ui/QuestionCard';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { PageHeader } from '@/components/ui/PageHeader';
import { toast } from '@/components/ui/Toaster';

export function StyleGuide() {
  const [activeTab, setActiveTab] = useState('newest');
  const [currentSort, setCurrentSort] = useState('votes');
  const [verticalVote, setVerticalVote] = useState(12);
  const [verticalMyVote, setVerticalMyVote] = useState(0);
  const [horizontalVote, setHorizontalVote] = useState(42);
  const [horizontalMyVote, setHorizontalMyVote] = useState(1);
  const [xssCheckPassed, setXssCheckPassed] = useState(false);

  // SPEC Acceptance Test 2: Verify XSS script injection does not execute
  const XSS_PAYLOAD = `### Safe Markdown Preview
Here is normal formatted code:
\`\`\`javascript
function calculateScore(upvotes, downvotes) {
  return upvotes - downvotes;
}
\`\`\`

> This is a blockquote demonstrating custom Stitch indentation and styling.

#### XSS Defense Test (SPEC Test 2)
The raw HTML tags below MUST be safely escaped or sanitized without executing:
<script>window.__xss_vulnerable = true;</script>
<img src="invalid-image-trigger" onerror="window.__xss_vulnerable = true" />
`;

  useEffect(() => {
    // Check after component mounts if XSS payload breached
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined' && window.__xss_vulnerable === undefined) {
        setXssCheckPassed(true);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-12 pb-16">
      {/* Page Header */}
      <PageHeader
        title="Design System & Component Kit"
        description="Live showcase of all design tokens, primitives, states, and condition-verified components derived from Stitch project 4106446678811818188."
        badge={
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-xs font-semibold">
            v1.0.0 Approved
          </span>
        }
      />

      {/* 1. BRAND IDENTITY & LOGO MARK */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          <Terminal className="w-4 h-4 text-primary" />
          <span>Condition 1 — Brand Identity Specification</span>
        </div>

        <div className="flex flex-wrap items-center gap-8 p-6 bg-slate-50/80 rounded-xl border border-slate-200/60">
          {/* Logo Mark + DevQuery [hub] */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Terminal className="w-6 h-6 text-white stroke-[2.2]" />
              </div>
              <span
                data-testid="live-status-dot"
                className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-white"
                title="Platform Online"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                  Dev<span className="text-primary">ASK</span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-700 font-mono text-xs font-bold uppercase tracking-wider">
                  hub
                </span>
              </div>
              <p className="text-xs text-slate-500">Developer Knowledge Network</p>
            </div>
          </div>

          <div className="h-10 w-[1px] bg-slate-200 hidden sm:block" />

          {/* Color Tokens Preview */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono">
              <span className="w-3.5 h-3.5 rounded-md bg-[#4F46E5]" />
              <span>Primary #4F46E5</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono">
              <span className="w-3.5 h-3.5 rounded-md bg-[#10B981]" />
              <span>Secondary #10B981</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono">
              <span className="w-3.5 h-3.5 rounded-md bg-[#F8FAFC] border border-slate-300" />
              <span>Canvas #F8FAFC</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ANSWERS PILL THREE-STATE LOGIC (Condition 2) */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
            <Check className="w-4 h-4 text-emerald-500" />
            <span>Condition 2 — Answers Pill Logic (Live Data Contract)</span>
          </div>
          <span className="text-xs text-slate-500 font-mono">3 Live States</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
            <div className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
              State 1: Solved (Accepted Answer Exists)
            </div>
            <div className="py-2">
              <AnswerPill acceptedAnswerId="mock-ans-id" answerCount={3} />
            </div>
            <p className="text-xs text-slate-600 leading-snug">
              Solid emerald background + check icon + count. Highest priority badge indicating solved problem.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
            <div className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
              State 2: Answered / Unsolved (answerCount &gt; 0)
            </div>
            <div className="py-2">
              <AnswerPill answerCount={5} />
            </div>
            <p className="text-xs text-slate-600 leading-snug">
              Soft indigo background + indigo border + count. Active community thread with proposed answers.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
            <div className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
              State 3: Unanswered (answerCount === 0)
            </div>
            <div className="py-2">
              <AnswerPill answerCount={0} />
            </div>
            <p className="text-xs text-slate-600 leading-snug">
              Slate background + dashed gray border + "0 answers". Needs attention from specialists.
            </p>
          </div>
        </div>
      </section>

      {/* 3. BUTTONS MATRIX */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          <MousePointerClick className="w-4 h-4 text-primary" />
          <span>Button Variants & States</span>
        </div>

        <div className="space-y-4">
          <div className="text-xs font-semibold text-slate-700">Variants:</div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="glow">Glow Primary CTA</Button>
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="outline">Outline Button</Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button variant="solved">Solved Status</Button>
            <Button variant="destructive">Destructive</Button>
          </div>

          <div className="text-xs font-semibold text-slate-700 pt-2">Sizes & Loading States:</div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" variant="primary">Small (sm)</Button>
            <Button size="md" variant="primary">Default (md)</Button>
            <Button size="lg" variant="primary">Large (lg)</Button>
            <Button variant="glow" isLoading>Saving Answer...</Button>
            <Button variant="secondary" disabled>Disabled State</Button>
          </div>
        </div>
      </section>

      {/* 4. BADGES, PILLS & TAG CHIPS */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          <Layers className="w-4 h-4 text-primary" />
          <span>Badges & Pastel Tag Chips</span>
        </div>

        <div className="space-y-4">
          <div className="text-xs font-semibold text-slate-700">Status Badges:</div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="hub">hub</Badge>
            <Badge variant="demo">Demo Mode</Badge>
            <Badge variant="trending">
              <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>Trending</span>
            </Badge>
            <Badge variant="reputation">
              <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>1,240 rep</span>
            </Badge>
            <Badge variant="flair">Staff Engineer</Badge>
          </div>

          <div className="text-xs font-semibold text-slate-700 pt-2">Tag Chips:</div>
          <div className="flex flex-wrap items-center gap-2">
            <TagChip tag="react" count={128} />
            <TagChip tag="mongodb" count={84} />
            <TagChip tag="typescript" count={215} />
            <TagChip tag="tailwindcss" count={42} />
            <TagChip tag="removable-demo" removable onRemove={() => toast.info('Tag removed')} />
          </div>
        </div>
      </section>

      {/* 5. VOTE ENGINE CONTROLS */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
            <Code2 className="w-4 h-4 text-primary" />
            <span>Vote Controls (Vertical Desktop & Horizontal Mobile Derived)</span>
          </div>
          <span className="text-xs text-slate-400 font-mono">Self-Vote Guard Active</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Vertical Control */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/60 flex flex-col items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Vertical (Desktop Post Detail)</span>
            <VoteControl
              voteScore={verticalVote}
              myVote={verticalMyVote}
              onVote={(dir) => {
                setVerticalVote((prev) => prev + (dir - verticalMyVote));
                setVerticalMyVote(dir);
                toast.success(dir === 0 ? 'Vote withdrawn' : dir === 1 ? 'Upvoted (+1)' : 'Downvoted (-1)');
              }}
            />
            <span className="text-[11px] text-slate-400 font-mono">Click chevron to vote / toggle</span>
          </div>

          {/* Horizontal Control (Condition 3 Derived) */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/60 flex flex-col items-center gap-3">
            <span className="text-xs font-semibold text-slate-700">Horizontal (Mobile Detail Derived)</span>
            <VoteControl
              orientation="horizontal"
              voteScore={horizontalVote}
              myVote={horizontalMyVote}
              onVote={(dir) => {
                setHorizontalVote((prev) => prev + (dir - horizontalMyVote));
                setHorizontalMyVote(dir);
                toast.success(dir === 0 ? 'Vote withdrawn' : dir === 1 ? 'Upvoted (+1)' : 'Downvoted (-1)');
              }}
            />
            <span className="text-[11px] text-slate-400 font-mono">Derived horizontal bar for mobile</span>
          </div>

          {/* Self-Vote Protected Control */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/60 flex flex-col items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Self-Vote Guard (isAuthor=true)</span>
            <VoteControl
              voteScore={8}
              myVote={0}
              isAuthor={true}
              onVote={() => {}}
            />
            <span className="text-[11px] text-rose-500 font-mono font-medium">Click to test 403 prevention</span>
          </div>
        </div>
      </section>

      {/* 6. TABS & SORT TABS */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          <Layers className="w-4 h-4 text-primary" />
          <span>Feed Tabs & Sort Toolbar</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50/70 rounded-xl border border-slate-200/60">
          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">Primary Tabs:</div>
            <Tabs
              tabs={[
                { id: 'all', label: 'All Questions', count: 184 },
                { id: 'unanswered', label: 'Unanswered', count: 23 },
                { id: 'bountied', label: 'Trending', count: 12 },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">Live Sort Toolbar (Pulse Dot):</div>
            <SortTabs currentSort={currentSort} onSortChange={setCurrentSort} />
          </div>
        </div>
      </section>

      {/* 7. FULL QUESTION CARD COMPOSITE */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
            <Layers className="w-4 h-4 text-primary" />
            <span>QuestionCard Composite (Hover Lift & Exact Stitch Specs)</span>
          </div>
          <span className="text-xs text-slate-400 font-mono">Hover to test elevation</span>
        </div>

        <div className="space-y-4">
          {/* Card 1: Solved */}
          <QuestionCard
            question={{
              slug: 'how-to-fix-react-hydration-mismatch-in-next-14',
              title: 'How to fix React hydration mismatch in Next.js 14 App Router with local storage state?',
              body: 'I am running into hydration warnings when accessing window.localStorage during initial render inside an SSR layout...',
              author: {
                name: 'Arjun Mehta',
                avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                reputation: 420,
              },
              tags: ['react', 'next.js', 'ssr', 'typescript'],
              voteScore: 24,
              answerCount: 3,
              acceptedAnswerId: 'mock-answer-1',
              isAccepted: true,
              views: 1840,
              createdAt: new Date(Date.now() - 3600000 * 4),
            }}
          />

          {/* Card 2: Active Answers */}
          <QuestionCard
            question={{
              slug: 'mongodb-atomic-inc-concurrency-protection-pattern',
              title: 'Best atomic pattern for concurrency-safe vote increments without duplicate keys in MongoDB?',
              body: 'When multiple parallel requests update a counter, what is the best pattern to guarantee exactly-once accounting using findOneAndUpdate?',
              author: {
                name: 'Priya Sharma',
                avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
                reputation: 310,
              },
              tags: ['mongodb', 'concurrency', 'nodejs'],
              voteScore: 18,
              answerCount: 2,
              views: 920,
              createdAt: new Date(Date.now() - 3600000 * 12),
            }}
          />

          {/* Card 3: Unanswered */}
          <QuestionCard
            question={{
              slug: 'tailwind-css-custom-font-metrics-with-font-display',
              title: 'How to configure custom display font metrics in Tailwind without cumulative layout shift (CLS)?',
              body: 'I want to preload Space Grotesk and Inter with fallback font metric overrides for sub-50ms render performance.',
              author: {
                name: 'Rahul Nair',
                avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
                reputation: 150,
              },
              tags: ['css', 'tailwind', 'fonts', 'web-perf'],
              voteScore: 5,
              answerCount: 0,
              views: 114,
              createdAt: new Date(Date.now() - 3600000 * 24),
            }}
          />
        </div>
      </section>

      {/* 8. SAFE MARKDOWN RENDERER & SPEC ACCEPTANCE TEST 2 */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>MarkdownRenderer & SPEC Test 2 Verification</span>
          </div>

          <div className="flex items-center gap-2">
            <span
              data-testid="xss-test-status"
              className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-bold ${
                xssCheckPassed
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {xssCheckPassed ? 'SPEC TEST 2: PASSED (XSS Neutralized)' : 'Verifying XSS Defense...'}
            </span>
          </div>
        </div>

        <div className="p-5 bg-slate-50/70 rounded-xl border border-slate-200/70">
          <MarkdownRenderer content={XSS_PAYLOAD} />
        </div>
      </section>

      {/* 9. FORM CONTROLS */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          <Search className="w-4 h-4 text-primary" />
          <span>Input & Textarea Fields</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            icon={Search}
            placeholder="Search with shortcut..."
            shortcut="/"
          />
          <Input
            placeholder="Title with error message..."
            error="Question title must be at least 15 characters"
            defaultValue="Too short"
          />
          <div className="md:col-span-2">
            <Textarea
              placeholder="Detailed description of your coding problem... (Supports markdown)"
              rows={3}
            />
          </div>
        </div>
      </section>

      {/* 10. SKELETON LOADERS & EMPTY STATE */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          <Info className="w-4 h-4 text-primary" />
          <span>Async Loading Shimmers & Empty States</span>
        </div>

        <div className="space-y-6">
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-3">Shimmer Placeholder (Question Feed):</div>
            <SkeletonLoader type="question-card" count={1} />
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-700 mb-3">Empty State:</div>
            <EmptyState
              title="No questions found in this category"
              description="Be the pioneer to kick off this discussion, or broaden your search criteria to explore related topics."
              actionLabel="Ask the First Question"
              onAction={() => toast.info('Redirecting to /ask')}
            />
          </div>
        </div>
      </section>

      {/* 11. TOAST NOTIFICATIONS TEST */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          <Sparkles className="w-4 h-4 text-primary" />
          <span>Sonner Toast Engine Feedback</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.success('Upvoted! Reputation +10 awarded.')}
          >
            Trigger Success Toast
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.error('You cannot vote on your own post (403 Forbidden)')}
          >
            Trigger 403 Error Toast
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.info('Copied link to clipboard')}
          >
            Trigger Info Toast
          </Button>
        </div>
      </section>
    </div>
  );
}
