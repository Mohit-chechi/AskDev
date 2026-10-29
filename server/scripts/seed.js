import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../models/User.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Vote from '../models/Vote.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';
import Flag from '../models/Flag.js';
import Community from '../models/Community.js';
import Bookmark from '../models/Bookmark.js';
import Follow from '../models/Follow.js';
import { generateUniqueSlug } from '../utils/slug.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devask';
    console.log(`[Seed] Connecting to: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('[Seed] Clearing all existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Question.deleteMany({}),
      Answer.deleteMany({}),
      Vote.deleteMany({}),
      Comment.deleteMany({}),
      Notification.deleteMany({}),
      Flag.deleteMany({}),
      Community.deleteMany({}),
      Bookmark.deleteMany({}),
      Follow.deleteMany({}),
    ]);

    console.log('[Seed] Ensuring collection indexes...');
    await Promise.all([
      User.syncIndexes(),
      Question.syncIndexes(),
      Answer.syncIndexes(),
      Vote.syncIndexes(),
      Comment.syncIndexes(),
      Notification.syncIndexes(),
      Flag.syncIndexes(),
      Community.syncIndexes(),
      Bookmark.syncIndexes(),
      Follow.syncIndexes(),
    ]);

    const devEmail = process.env.DEV_USER_EMAIL || 'developer@example.com';

    // 1. Seed 18 Realistic Developer Users
    console.log('[Seed] Creating 18 developer users...');
    const usersData = [
      {
        name: 'You (Demo)',
        email: devEmail,
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=You',
        bio: 'Full-stack developer building robust, concurrent developer community platforms.',
        role: 'admin',
        reputation: 1250,
      },
      {
        name: 'Arjun Mehta',
        email: 'arjun@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Arjun',
        bio: 'Staff Systems Architect & High-Concurrency Rust Contributor.',
        role: 'admin',
        reputation: 8450,
      },
      {
        name: 'Priya Sharma',
        email: 'priya@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Priya',
        bio: 'Distributed Database Engineer passionate about Raft consensus & storage engines.',
        role: 'moderator',
        reputation: 6200,
      },
      {
        name: 'Marcus Vance',
        email: 'marcus.v@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Marcus',
        bio: 'Next.js Core Contributor & RSC Streaming Specialist.',
        role: 'user',
        reputation: 4100,
      },
      {
        name: 'Elena Rostova',
        email: 'elena.r@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Elena',
        bio: 'Low-level systems hacker, SIMD vectorization & WebAssembly.',
        role: 'user',
        reputation: 5320,
      },
      {
        name: 'David Chen',
        email: 'david.chen@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=David',
        bio: 'Postgres Internals, WAL replication, and lock contention debugging.',
        role: 'user',
        reputation: 3800,
      },
      {
        name: 'Sarah Jenkins',
        email: 'sarah.j@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Sarah',
        bio: 'Kubernetes Operator Lead & Cloud-Native Infrastructure Engineer.',
        role: 'user',
        reputation: 2900,
      },
      {
        name: 'Aisha Patel',
        email: 'aisha.p@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Aisha',
        bio: 'Applied AI Researcher: LLM Fine-Tuning, vLLM & Quantized Inference.',
        role: 'user',
        reputation: 7150,
      },
      {
        name: 'Lucas Meyer',
        email: 'lucas.m@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Lucas',
        bio: 'Full-Stack TypeScript artisan, compiler macros & bundler internals.',
        role: 'user',
        reputation: 1850,
      },
      {
        name: 'Zoe Washington',
        email: 'zoe.w@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Zoe',
        bio: 'Wasm runtimes, Wasmtime, and Sandboxed execution environments.',
        role: 'user',
        reputation: 2200,
      },
      {
        name: 'Mateo Silva',
        email: 'mateo.s@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Mateo',
        bio: 'Linux Kernel & eBPF observability enthusiast.',
        role: 'user',
        reputation: 980,
      },
      {
        name: 'Hanna Lindqvist',
        email: 'hanna.l@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Hanna',
        bio: 'Frontend Performance Engineer & Modern CSS Architecture.',
        role: 'user',
        reputation: 3400,
      },
      {
        name: 'Kenji Sato',
        email: 'kenji.s@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Kenji',
        bio: 'Go microservices, gRPC streaming, and zero-allocation networking.',
        role: 'user',
        reputation: 4900,
      },
      {
        name: 'Olivia Brooks',
        email: 'olivia.b@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Olivia',
        bio: 'SRE & OpenTelemetry tracing at high volume.',
        role: 'user',
        reputation: 1420,
      },
      {
        name: 'Tariq Al-Mansoor',
        email: 'tariq.m@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Tariq',
        bio: 'Distributed SQL, CockroachDB, and Geo-Partitioning.',
        role: 'user',
        reputation: 2750,
      },
      {
        name: 'Nina Kowalski',
        email: 'nina.k@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Nina',
        bio: 'Junior Developer exploring backend concurrency and web standards.',
        role: 'user',
        reputation: 650,
      },
      {
        name: 'Alex Rivera',
        email: 'alex.r@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alex',
        bio: 'Frontend enthusiast exploring React concurrency & modern design.',
        role: 'user',
        reputation: 520,
      },
      {
        name: 'Devlin Frost',
        email: 'devlin.f@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Devlin',
        bio: 'Computer Science student & Systems Tinkerer.',
        role: 'user',
        reputation: 110,
      },
    ];

    const users = await User.create(usersData);
    const devUser = users[0];

    // 2. Seed Follow Graph (Dev user follows 10 peers; mutual follows configured)
    console.log('[Seed] Creating follow graph...');
    const followsToInsert = [];
    // Dev follows first 10 peers (index 1 through 10)
    for (let i = 1; i <= 10; i++) {
      followsToInsert.push({ followerId: devUser._id, followeeId: users[i]._id });
    }
    // Peers 1, 2, 3, 4 follow dev user back (mutual)
    for (let i = 1; i <= 4; i++) {
      followsToInsert.push({ followerId: users[i]._id, followeeId: devUser._id });
    }
    // Inter-peer follows
    followsToInsert.push(
      { followerId: users[1]._id, followeeId: users[2]._id },
      { followerId: users[2]._id, followeeId: users[1]._id },
      { followerId: users[3]._id, followeeId: users[4]._id },
      { followerId: users[4]._id, followeeId: users[5]._id },
      { followerId: users[6]._id, followeeId: users[7]._id }
    );
    await Follow.create(followsToInsert);

    // 3. Seed 6 Communities
    console.log('[Seed] Creating 6 communities...');
    const allUserIds = users.map((u) => u._id);
    const communitiesData = [
      {
        name: 'Next.js Builders',
        slug: 'nextjs',
        description: 'App Router, Turbopack, Server Actions, and Streaming SSR architecture.',
        topics: ['Frontend', 'React', 'Next.js'],
        type: 'public',
        baseColor: '#000000',
        creatorId: users[3]._id,
        admins: [users[3]._id, devUser._id],
        members: allUserIds,
        membersCount: 18,
        onlineCount: 9,
      },
      {
        name: 'React Core',
        slug: 'react',
        description: 'React 19, Server Components, Concurrent Mode, and state management.',
        topics: ['Frontend', 'JavaScript', 'React'],
        type: 'public',
        baseColor: '#0284c7',
        creatorId: devUser._id,
        admins: [devUser._id],
        members: allUserIds,
        membersCount: 18,
        onlineCount: 12,
      },
      {
        name: 'Rust Systems',
        slug: 'rust',
        description: 'Async runtimes, lock-free concurrency, memory safety, and WebAssembly.',
        topics: ['Systems', 'Rust', 'WASM'],
        type: 'public',
        baseColor: '#ea580c',
        creatorId: users[1]._id,
        admins: [users[1]._id, users[4]._id],
        members: allUserIds.slice(0, 14),
        membersCount: 14,
        onlineCount: 7,
      },
      {
        name: 'PostgreSQL Guild',
        slug: 'postgresql',
        description: 'Query planning, indexing, WAL replication, MVCC, and high availability.',
        topics: ['Database', 'SQL', 'PostgreSQL'],
        type: 'public',
        baseColor: '#3b82f6',
        creatorId: users[2]._id,
        admins: [users[2]._id, users[5]._id],
        members: allUserIds.slice(0, 15),
        membersCount: 15,
        onlineCount: 8,
      },
      {
        name: 'DevOps & K8s',
        slug: 'devops',
        description: 'Kubernetes operators, eBPF telemetry, CI/CD pipelines, and cloud native.',
        topics: ['DevOps', 'Kubernetes', 'Docker'],
        type: 'public',
        baseColor: '#059669',
        creatorId: users[6]._id,
        admins: [users[6]._id],
        members: allUserIds.slice(0, 12),
        membersCount: 12,
        onlineCount: 6,
      },
      {
        name: 'AI & LLM Systems',
        slug: 'ai-ml',
        description: 'LLM inference runtimes, vLLM, quantization, and agentic workflows.',
        topics: ['AI', 'Python', 'Machine Learning'],
        type: 'public',
        baseColor: '#8b5cf6',
        creatorId: users[7]._id,
        admins: [users[7]._id],
        members: allUserIds,
        membersCount: 18,
        onlineCount: 11,
      },
    ];

    const communities = await Community.create(communitiesData);
    const commMap = {};
    communities.forEach((c) => {
      commMap[c.slug] = c;
    });

    // Helper to generate past dates within the last 7 days
    const pastDate = (hoursAgo) => new Date(Date.now() - hoursAgo * 3600 * 1000);

    // 4. Seed 28 Posts Across 7 Days (Mixed Media Types)
    console.log('[Seed] Creating 28 mixed-media posts...');

    const postsData = [
      // --- 6 TEXT POSTS (devtea / discussion) ---
      {
        title: 'Hot Take: ORMs have done more damage to production latency than unindexed columns',
        body: 'Over the last 5 years consulting on backend systems, 80% of severe N+1 query bottlenecks and memory spikes were traced back to ORM abstraction leaks. Writing raw SQL with typed compile-time query builders (like sqlc or kysely) gives developers 10x better intuition about index scans and join algorithms.',
        tags: ['database', 'sql', 'performance', 'architecture'],
        postType: 'devtea',
        mediaType: 'none',
        authorId: users[2]._id, // Priya
        communityId: commMap['postgresql']._id,
        createdAt: pastDate(140),
        voteScore: 42,
      },
      {
        title: 'The silent death of microservices: why we migrated 14 services back to a modular monolith',
        body: 'Distributed tracing showed that 45% of our p99 latency was network serialization and gRPC hops between services that were essentially authored by the same team. Consolidating into a clean Go modular monolith reduced our AWS bill by 60% and made local integration testing instant.',
        tags: ['architecture', 'microservices', 'devops', 'golang'],
        postType: 'discussion',
        mediaType: 'none',
        authorId: users[1]._id, // Arjun
        communityId: commMap['devops']._id,
        createdAt: pastDate(120),
        voteScore: 56,
      },
      {
        title: 'DevTea: What is the absolute worst legacy codebase hack you have seen survive in production?',
        body: 'Found a 12-year-old Perl script that queries a MySQL replica, outputs a CSV to `/tmp`, and a Node.js daemon watches the directory using inotify to ingest the data into MongoDB. The comment literally said: `Temporary bridge for Q3 2013 launch. Remove next sprint.` What are your horror stories?',
        tags: ['devtea', 'humor', 'legacy', 'production'],
        postType: 'devtea',
        mediaType: 'none',
        authorId: users[8]._id, // Lucas
        communityId: commMap['react']._id,
        createdAt: pastDate(100),
        voteScore: 31,
      },
      {
        title: 'Are Next.js Server Actions blurring the lines between frontend and backend too much?',
        body: 'While zero-bundle RPCs feel magical in development, we are seeing teams accidentally leaking internal DB schemas or bypassing authorization middleware because mutations look like regular JavaScript function calls. Do you mandate a separate service layer, or keep mutations colocated?',
        tags: ['nextjs', 'react', 'security', 'frontend'],
        postType: 'discussion',
        mediaType: 'none',
        authorId: users[3]._id, // Marcus
        communityId: commMap['nextjs']._id,
        createdAt: pastDate(85),
        voteScore: 28,
      },
      {
        title: 'Why senior engineers refuse to adopt new JavaScript frameworks every 6 months',
        body: 'The churn in modern web ecosystems is exhausting. When you have seen the cycle from Backbone to Angular to React to Svelte to Solid to Qwik, you realize the fundamentals—DOM mutation budgets, network payloads, cache invalidation, and data modeling—never actually change.',
        tags: ['javascript', 'careers', 'frontend', 'opinion'],
        postType: 'discussion',
        mediaType: 'none',
        authorId: devUser._id, // Dev User
        communityId: commMap['react']._id,
        createdAt: pastDate(70),
        voteScore: 39,
      },
      {
        title: 'Engineering culture: why async code reviews beat 2-hour synchronous PR walkthroughs',
        body: 'Synchronous PR reviews often prioritize politeness and verbal persuasion over deep verification. An asynchronous review with reproducible test runs, unit diffs, and written commentary forces both author and reviewer to think clearly.',
        tags: ['culture', 'engineering', 'productivity'],
        postType: 'devtea',
        mediaType: 'none',
        authorId: users[6]._id, // Sarah
        communityId: commMap['devops']._id,
        createdAt: pastDate(50),
        voteScore: 24,
      },

      // --- 4 CODE POSTS (code mediaType) ---
      {
        title: 'Zero-cost type-level parser for SQL statements in TypeScript',
        body: 'Here is an experimental type-level parser that validates SQL queries against a schema interface at compile time. If you misspell a column name, the TypeScript compiler catches it directly in your IDE without runtime cost.',
        tags: ['typescript', 'sql', 'types', 'compiler'],
        postType: 'showdev',
        mediaType: 'code',
        codeLanguage: 'typescript',
        codeSnippet: `type ParseSelect<T extends string> = 
  T extends \`SELECT \${infer Fields} FROM \${infer Table}\`
    ? { fields: Split<Fields, ','>; table: Table }
    : never;

type Query = ParseSelect<"SELECT id, name, email FROM users">;
// Resolves to: { fields: ["id", "name", "email"]; table: "users" }`,
        authorId: users[8]._id, // Lucas
        communityId: commMap['react']._id,
        createdAt: pastDate(95),
        voteScore: 37,
      },
      {
        title: 'Lock-free ring buffer implementation with atomic CAS operations in Rust',
        body: 'Benchmarking a single-producer single-consumer lock-free ring buffer using crossbeam atomic primitives. Reached 42 million operations per second with sub-microsecond latency on an AMD Ryzen 9 7950X.',
        tags: ['rust', 'concurrency', 'systems', 'lockfree'],
        postType: 'showdev',
        mediaType: 'code',
        codeLanguage: 'rust',
        codeSnippet: `use std::sync::atomic::{AtomicUsize, Ordering};

pub struct RingBuffer<T, const CAP: usize> {
    head: AtomicUsize,
    tail: AtomicUsize,
    buffer: [Option<T>; CAP],
}

impl<T, const CAP: usize> RingBuffer<T, CAP> {
    pub fn push(&self, item: T) -> Result<(), T> {
        let current_head = self.head.load(Ordering::Relaxed);
        let current_tail = self.tail.load(Ordering::Acquire);
        if current_head.wrapping_sub(current_tail) >= CAP {
            return Err(item);
        }
        self.head.store(current_head.wrapping_add(1), Ordering::Release);
        Ok(())
    }
}`,
        authorId: users[4]._id, // Elena
        communityId: commMap['rust']._id,
        createdAt: pastDate(72),
        voteScore: 48,
      },
      {
        title: 'Vector similarity search in 30 lines of pure NumPy without FAISS',
        body: 'If you want to understand how cosine similarity and cosine ranking work in modern vector databases, this clean 30-line implementation illustrates matrix dot-product normalization directly in NumPy.',
        tags: ['python', 'ai', 'vectors', 'numpy'],
        postType: 'showdev',
        mediaType: 'code',
        codeLanguage: 'python',
        codeSnippet: `import numpy as np

def cosine_similarity_search(query_vec, doc_embeddings, top_k=5):
    # Normalize query and document embeddings to unit length
    q_norm = query_vec / np.linalg.norm(query_vec)
    d_norms = doc_embeddings / np.linalg.norm(doc_embeddings, axis=1, keepdims=True)
    
    # Cosine score via dot product
    scores = np.dot(d_norms, q_norm)
    top_indices = np.argsort(scores)[::-1][:top_k]
    return top_indices, scores[top_indices]`,
        authorId: users[7]._id, // Aisha
        communityId: commMap['ai-ml']._id,
        createdAt: pastDate(58),
        voteScore: 33,
      },
      {
        title: 'Modern CSS Subgrid layout system for complex tabular telemetry cards',
        body: 'CSS Subgrid allows nested telemetry cards to align their headers, charts, and metrics with sibling cards across both rows and columns without hacky fixed heights.',
        tags: ['css', 'frontend', 'subgrid', 'responsive'],
        postType: 'showdev',
        mediaType: 'code',
        codeLanguage: 'css',
        codeSnippet: `.telemetry-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  grid-template-rows: auto auto auto;
}

.telemetry-card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  gap: 0.5rem;
}`,
        authorId: users[11]._id, // Hanna
        communityId: commMap['react']._id,
        createdAt: pastDate(40),
        voteScore: 21,
      },

      // --- 5 IMAGE POSTS (image mediaType) ---
      {
        title: 'System topology map of our multi-region Kubernetes cluster failover',
        body: 'Visualizing our active-active multi-region Kubernetes ingress topology using Cilium eBPF mesh and AWS Global Accelerator with zero packet loss during node drain.',
        tags: ['devops', 'kubernetes', 'networking', 'cloud'],
        postType: 'showdev',
        mediaType: 'image',
        mediaUrl: 'https://picsum.photos/seed/devask1/800/450',
        authorId: users[6]._id, // Sarah
        communityId: commMap['devops']._id,
        createdAt: pastDate(130),
        voteScore: 29,
      },
      {
        title: 'Memory profiling flamegraph before and after jemalloc tuning in production',
        body: 'Notice how swapping the standard glibc allocator for jemalloc eliminated 3.2 GB of heap fragmentation under sustained 45k req/sec load.',
        tags: ['performance', 'memory', 'jemalloc', 'linux'],
        postType: 'showdev',
        mediaType: 'image',
        mediaUrl: 'https://picsum.photos/seed/devask2/800/450',
        authorId: users[1]._id, // Arjun
        communityId: commMap['rust']._id,
        createdAt: pastDate(110),
        voteScore: 44,
      },
      {
        title: 'Our physical homelab cluster rack: 4x Raspberry Pi 5 + NVMe hat running k3s',
        body: 'Spent the weekend building this custom 3D-printed rack running k3s, Prometheus, Grafana, and local Ollama inference models. Silent, runs under 40W total.',
        tags: ['homelab', 'hardware', 'kubernetes', 'raspberrypi'],
        postType: 'showdev',
        mediaType: 'image',
        mediaUrl: 'https://picsum.photos/seed/devask3/800/450',
        authorId: users[10]._id, // Mateo
        communityId: commMap['devops']._id,
        createdAt: pastDate(90),
        voteScore: 52,
      },
      {
        title: 'Compiler benchmark comparisons: Rust 1.80 vs Zig 0.13 vs Go 1.23 throughput',
        body: 'Ran standardized JSON parsing and cryptographic hashing benchmarks across compilers. Visual chart detailing compilation speed vs runtime throughput.',
        tags: ['benchmarks', 'rust', 'zig', 'golang'],
        postType: 'news',
        mediaType: 'image',
        mediaUrl: 'https://picsum.photos/seed/devask4/800/450',
        authorId: users[4]._id, // Elena
        communityId: commMap['rust']._id,
        createdAt: pastDate(65),
        voteScore: 38,
      },
      {
        title: 'PostgreSQL EXPLAIN ANALYZE visual execution tree showing index scan vs bitmap heap scan',
        body: 'Diagram showing how adding a composite index on `(user_id, created_at DESC)` switched an expensive 4.2-second sequential scan into a 1.2ms index-only scan.',
        tags: ['postgresql', 'indexing', 'database', 'tuning'],
        postType: 'showdev',
        mediaType: 'image',
        mediaUrl: 'https://picsum.photos/seed/devask5/800/450',
        authorId: users[5]._id, // David
        communityId: commMap['postgresql']._id,
        createdAt: pastDate(35),
        voteScore: 36,
      },

      // --- 3 VIDEO POSTS (video mediaType) ---
      {
        title: 'Live Demonstration: Real-time distributed tracing with OpenTelemetry and Jaeger',
        body: 'Watch how an incoming user request traverses 4 microservices with distributed baggage propagation, pinpointing a slow database transaction in under 3 seconds.',
        tags: ['opentelemetry', 'tracing', 'observability', 'demo'],
        postType: 'showdev',
        mediaType: 'video',
        mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        authorId: users[13]._id, // Olivia
        communityId: commMap['devops']._id,
        createdAt: pastDate(80),
        voteScore: 26,
      },
      {
        title: 'Benchmarking cold-start latency across AWS Lambda, Vercel Edge, and Cloudflare Workers',
        body: 'Side-by-side video recording of request latencies during a 1,000-concurrent request spike from global test runners.',
        tags: ['serverless', 'edge', 'benchmarks', 'cloud'],
        postType: 'showdev',
        mediaType: 'video',
        mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        authorId: users[3]._id, // Marcus
        communityId: commMap['nextjs']._id,
        createdAt: pastDate(55),
        voteScore: 31,
      },
      {
        title: 'Full walkthrough of zero-downtime database schema migration using pg_repack',
        body: 'Screen capture demonstrating how to rewrite a 50GB PostgreSQL table without taking an exclusive table lock or impacting live user writes.',
        tags: ['postgresql', 'database', 'migrations', 'devops'],
        postType: 'showdev',
        mediaType: 'video',
        mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        authorId: users[5]._id, // David
        communityId: commMap['postgresql']._id,
        createdAt: pastDate(25),
        voteScore: 40,
      },

      // --- 4 GIF POSTS (gif mediaType) ---
      {
        title: 'Deploying a critical hotfix directly to production at 4:59 PM on a Friday',
        body: 'When your test suite passes locally but CI takes 25 minutes and customers are already filing tickets. We have all lived this exact moment.',
        tags: ['humor', 'devtea', 'deployment', 'friday'],
        postType: 'devtea',
        mediaType: 'gif',
        mediaUrl: 'https://media.giphy.com/media/LmN8OYiChhm3m/giphy.gif',
        authorId: users[8]._id, // Lucas
        communityId: commMap['react']._id,
        createdAt: pastDate(105),
        voteScore: 47,
      },
      {
        title: 'Watching your 3-line CSS fix accidentally invert the entire website layout',
        body: 'Added `position: relative` to a parent container and somehow broke sticky navigation, modals, and footer z-index in one commit.',
        tags: ['css', 'frontend', 'humor', 'bugs'],
        postType: 'devtea',
        mediaType: 'gif',
        mediaUrl: 'https://media.giphy.com/media/3oKIPnAiaMCws8nOsE/giphy.gif',
        authorId: users[11]._id, // Hanna
        communityId: commMap['react']._id,
        createdAt: pastDate(75),
        voteScore: 35,
      },
      {
        title: 'When your 800-line pull request gets approved with zero changes after 4 days of anxiety',
        body: 'Senior architect simply comments: `LGTM, clean implementation.` Highest level of dopamine a developer can experience.',
        tags: ['humor', 'codereview', 'git', 'engineering'],
        postType: 'devtea',
        mediaType: 'gif',
        mediaUrl: 'https://media.giphy.com/media/unQ3IJU2RG7DO/giphy.gif',
        authorId: devUser._id, // Dev User
        communityId: commMap['nextjs']._id,
        createdAt: pastDate(45),
        voteScore: 50,
      },
      {
        title: 'Live reaction of the SRE on call when the P0 pager alert starts ringing at 3 AM',
        body: 'Opening the Datadog dashboard and seeing CPU load at 100% across all API pods while your terminal takes 15 seconds to open SSH.',
        tags: ['sre', 'oncall', 'humor', 'infrastructure'],
        postType: 'devtea',
        mediaType: 'gif',
        mediaUrl: 'https://media.giphy.com/media/ZVik7pBtu9dNS/giphy.gif',
        authorId: users[13]._id, // Olivia
        communityId: commMap['devops']._id,
        createdAt: pastDate(18),
        voteScore: 32,
      },

      // --- 3 POLL POSTS (poll mediaType) ---
      {
        title: 'Poll: What is your team primary database engine in production for 2026?',
        body: 'As document stores and relational databases converge with JSONB and vector search capabilities, what engine powers your primary application state?',
        tags: ['poll', 'database', 'postgresql', 'mongodb'],
        postType: 'question',
        mediaType: 'poll',
        pollOptions: [
          { text: 'PostgreSQL', votes: 142 },
          { text: 'MongoDB', votes: 89 },
          { text: 'MySQL / MariaDB', votes: 34 },
          { text: 'Distributed SQL (Cockroach/TiDB)', votes: 19 },
        ],
        authorId: users[2]._id, // Priya
        communityId: commMap['postgresql']._id,
        createdAt: pastDate(60),
        voteScore: 27,
      },
      {
        title: 'Poll: What styling approach do you prefer for large greenfield React applications?',
        body: 'Balancing developer ergonomics, bundle size budgets, design system consistency, and dynamic theming.',
        tags: ['poll', 'react', 'css', 'tailwind'],
        postType: 'question',
        mediaType: 'poll',
        pollOptions: [
          { text: 'Tailwind CSS', votes: 198 },
          { text: 'CSS Modules / Vanilla CSS', votes: 84 },
          { text: 'StyleX / Zero-Runtime CSS', votes: 41 },
          { text: 'Styled Components / Emotion', votes: 23 },
        ],
        authorId: users[11]._id, // Hanna
        communityId: commMap['react']._id,
        createdAt: pastDate(30),
        voteScore: 38,
      },
      {
        title: 'Poll: How do you handle frontend client state management in modern React?',
        body: 'With server state tools like TanStack Query and Server Components handling data fetching, what manages your purely client-side UI state?',
        tags: ['poll', 'state', 'zustand', 'react'],
        postType: 'question',
        mediaType: 'poll',
        pollOptions: [
          { text: 'Zustand', votes: 165 },
          { text: 'React Context + useState', votes: 92 },
          { text: 'TanStack Query alone', votes: 71 },
          { text: 'Redux Toolkit', votes: 38 },
        ],
        authorId: devUser._id, // Dev User
        communityId: commMap['nextjs']._id,
        createdAt: pastDate(12),
        voteScore: 41,
      },

      // --- 3 DOC / ATTACHMENT POSTS (doc mediaType) ---
      {
        title: 'RFC 104: Proposed architecture for real-time collaborative code editing over WebRTC',
        body: 'Full technical specification detailing our CRDT (Conflict-free Replicated Data Type) sync algorithm, operational transformation fallback, and end-to-end encrypted peer channels.',
        tags: ['rfc', 'architecture', 'webrtc', 'crdt'],
        postType: 'news',
        mediaType: 'doc',
        mediaUrl: 'https://raw.githubusercontent.com/ietf-wg-cellar/matroska-specification/master/ebml_matroska.xml',
        authorId: users[9]._id, // Zoe
        communityId: commMap['rust']._id,
        createdAt: pastDate(92),
        voteScore: 30,
      },
      {
        title: 'Internal Whitepaper: Zero-Trust Network Micro-Segmentation Architecture',
        body: 'Comprehensive guide covering mutual TLS (mTLS), SPIFFE/SPIRE workload identities, and Kubernetes network policy enforcement across multi-tenant clusters.',
        tags: ['security', 'whitepaper', 'zerotrust', 'network'],
        postType: 'news',
        mediaType: 'doc',
        mediaUrl: 'https://csrc.nist.gov/publications/detail/sp/800-207/final',
        authorId: users[6]._id, // Sarah
        communityId: commMap['devops']._id,
        createdAt: pastDate(48),
        voteScore: 25,
      },
      {
        title: 'Production Runbook: Kubernetes etcd cluster backup, restore, and disaster recovery SLA',
        body: 'Detailed step-by-step operational runbook for backing up etcd snapshots, verifying snapshot integrity, and executing point-in-time recovery during quorum loss.',
        tags: ['runbook', 'devops', 'kubernetes', 'etcd'],
        postType: 'news',
        mediaType: 'doc',
        mediaUrl: 'https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/',
        authorId: users[13]._id, // Olivia
        communityId: commMap['devops']._id,
        createdAt: pastDate(16),
        voteScore: 34,
      },
    ];

    // Create questions with unique slugs
    const createdQuestions = [];
    for (const post of postsData) {
      const slug = await generateUniqueSlug(post.title);
      const q = await Question.create({
        ...post,
        slug,
      });
      createdQuestions.push(q);
    }

    // 5. Seed Matching Votes to Keep voteScore Consistent
    console.log('[Seed] Seeding matching votes for all posts...');
    const votesToInsert = [];
    for (const q of createdQuestions) {
      // Pick `q.voteScore` distinct voters from users (excluding author)
      const eligibleVoters = users.filter((u) => !u._id.equals(q.authorId));
      const voteCount = Math.min(q.voteScore, eligibleVoters.length);
      for (let i = 0; i < voteCount; i++) {
        votesToInsert.push({
          userId: eligibleVoters[i]._id,
          targetType: 'Question',
          targetId: q._id,
          value: 1,
        });
      }
    }
    await Vote.create(votesToInsert);

    // 6. Seed 45+ Realistic Comments Across the Posts
    console.log('[Seed] Seeding 45+ comments...');
    const sampleComments = [
      'Spot on. We saw identical performance regressions with Prisma when fetching nested relations in Next.js.',
      'Could not agree more. A modular monolith with clear domain boundaries is underrated.',
      'Have you tested this under high write concurrency? What does lock contention look like?',
      'Awesome snippet! Added this to our internal shared library today.',
      'The flamegraph comparison is incredible. Did you measure RSS memory overhead as well?',
      'This saved me at least 4 hours of debugging. Thanks for sharing the detailed walkthrough!',
      'What happens if the primary node reboots while this operation is in flight?',
      'Bookmarking this immediately. Essential reading for every senior engineer on our team.',
      'Our team switched to Zustand 6 months ago and we have never looked back. Zero boilerplate.',
      'The Friday 4:59 PM deploy gif is painfully accurate. Reminds me of our outage last month.',
      'Subgrid support across Safari, Chrome, and Firefox has finally made CSS grids truly expressive.',
      'Great poll. Surprised PostgreSQL is winning by such a wide margin, but completely justified.',
      'How does the vector similarity search scale when embedding dimensions hit 1536?',
      'Very clean implementation. One suggestion: use `AtomicUsize::compare_exchange_weak` inside the loop for x86.',
      'Do you have Grafana dashboard templates for the OpenTelemetry collector setup?',
      'The zero-downtime pg_repack demonstration is top tier. Running this on production next Tuesday.',
    ];

    const commentsToInsert = [];
    for (let i = 0; i < createdQuestions.length; i++) {
      const q = createdQuestions[i];
      // Add 1 to 3 comments per question
      const numComments = 1 + (i % 3);
      for (let c = 0; c < numComments; c++) {
        const commenter = users[(i + c + 1) % users.length];
        const commentText = sampleComments[(i * 2 + c) % sampleComments.length];
        commentsToInsert.push({
          targetType: 'Question',
          targetId: q._id,
          authorId: commenter._id,
          body: commentText,
        });
      }
    }
    await Comment.create(commentsToInsert);

    // 7. Seed Bookmarks for Dev User
    console.log('[Seed] Seeding bookmarks for dev user...');
    // Bookmark 4 standout posts (posts 0, 1, 7, 10)
    const bookmarksToInsert = [
      { userId: devUser._id, questionId: createdQuestions[0]._id },
      { userId: devUser._id, questionId: createdQuestions[1]._id },
      { userId: devUser._id, questionId: createdQuestions[7]._id },
      { userId: devUser._id, questionId: createdQuestions[10]._id },
    ];
    await Bookmark.create(bookmarksToInsert);

    // 8. Seed Sample Answers for Q&A posts
    console.log('[Seed] Seeding sample answers...');
    const qaPost = createdQuestions[4]; // Dev User's question
    const answer1 = await Answer.create({
      questionId: qaPost._id,
      authorId: users[1]._id, // Arjun
      body: 'The real issue is maintenance overhead. Every framework comes with an implicit cognitive tax and a ticking dependency obsolescence clock. Stick to standard web primitives.',
      voteScore: 12,
      isAccepted: true,
    });
    const answer2 = await Answer.create({
      questionId: qaPost._id,
      authorId: users[2]._id, // Priya
      body: 'Totally agree. We evaluate frameworks based on their ecosystem longevity, not GitHub star velocity in week 1.',
      voteScore: 6,
      isAccepted: false,
    });
    await Question.updateOne(
      { _id: qaPost._id },
      { $set: { answerCount: 2, acceptedAnswerId: answer1._id } }
    );

    // 9. Print Per-Collection Counts
    console.log('\n========================================');
    console.log('       SEEDING COMPLETED SUCCESSFULLY   ');
    console.log('========================================');

    const counts = await Promise.all([
      User.countDocuments(),
      Question.countDocuments(),
      Answer.countDocuments(),
      Vote.countDocuments(),
      Comment.countDocuments(),
      Community.countDocuments(),
      Follow.countDocuments(),
      Bookmark.countDocuments(),
      Notification.countDocuments(),
    ]);

    console.log(`Users:         ${counts[0]}`);
    console.log(`Questions:     ${counts[1]} (All 28 mixed-media posts)`);
    console.log(`Answers:       ${counts[2]}`);
    console.log(`Votes:         ${counts[3]}`);
    console.log(`Comments:      ${counts[4]}`);
    console.log(`Communities:   ${counts[5]}`);
    console.log(`Follows:       ${counts[6]}`);
    console.log(`Bookmarks:     ${counts[7]}`);
    console.log(`Notifications: ${counts[8]}`);
    console.log('========================================\n');

    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exit(1);
  }
};

seedDatabase();
