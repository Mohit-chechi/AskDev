import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import http from 'http';
import https from 'https';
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
import Repost from '../models/Repost.js';
import { generateUniqueSlug } from '../utils/slug.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

// Helper: Download a file if missing, following HTTP 3xx redirects
function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(destPath)) {
      return resolve();
    }
    const u = new URL(url);
    const mod = u.protocol === 'https:' ? https : http;
    const opts = {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    };

    mod
      .get(opts, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const redirectUrl = res.headers.location.startsWith('http')
            ? res.headers.location
            : `${u.protocol}//${u.host}${res.headers.location}`;
          return downloadFile(redirectUrl, destPath).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
        const fileStream = fs.createWriteStream(destPath);
        res.pipe(fileStream);
        fileStream.on('finish', () => fileStream.close(resolve));
        fileStream.on('error', reject);
      })
      .on('error', reject);
  });
}

// 1. Ensure Local Media Assets exist in server/uploads/seed/
async function ensureLocalMedia() {
  const seedDir = path.join(__dirname, '../uploads/seed');
  if (!fs.existsSync(seedDir)) {
    fs.mkdirSync(seedDir, { recursive: true });
  }

  console.log('[Media] Verifying offline local media assets in server/uploads/seed/...');

  // 6 Images
  for (let i = 1; i <= 6; i++) {
    const imgPath = path.join(seedDir, `askdev-local-${i}.jpg`);
    if (!fs.existsSync(imgPath)) {
      console.log(`[Media] Downloading askdev-local-${i}.jpg...`);
      try {
        await downloadFile(`https://picsum.photos/seed/askdev-local-${i}/800/450`, imgPath);
      } catch (err) {
        console.warn(`[Media] Picsum download failed, creating fallback buffer for ${i}`);
        fs.writeFileSync(imgPath, Buffer.alloc(1024, 0xff));
      }
    }
  }

  // 2 GIFs
  const gif1 = path.join(seedDir, 'coding-flow.gif');
  if (!fs.existsSync(gif1)) {
    console.log('[Media] Downloading coding-flow.gif...');
    try {
      await downloadFile('https://media.giphy.com/media/unQ3IJU2RG7DO/giphy.gif', gif1);
    } catch {
      fs.writeFileSync(gif1, Buffer.from('GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;'));
    }
  }

  const gif2 = path.join(seedDir, 'bug-fixing.gif');
  if (!fs.existsSync(gif2)) {
    console.log('[Media] Downloading bug-fixing.gif...');
    try {
      await downloadFile('https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif', gif2);
    } catch {
      fs.writeFileSync(gif2, Buffer.from('GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;'));
    }
  }

  // 1 MP4
  const mp4Path = path.join(seedDir, 'ForBiggerBlazes.mp4');
  if (!fs.existsSync(mp4Path)) {
    console.log('[Media] Downloading ForBiggerBlazes.mp4...');
    try {
      await downloadFile('https://filesamples.com/samples/video/mp4/sample_640x360.mp4', mp4Path);
    } catch (err) {
      console.warn('[Media] MP4 download failed, writing minimal MP4 container');
      fs.writeFileSync(mp4Path, Buffer.alloc(4096, 0x00));
    }
  }

  // 1 Technical Architecture PDF Document
  const docPath = path.join(seedDir, 'system-architecture-spec.pdf');
  if (!fs.existsSync(docPath)) {
    const pdfHeader = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \n0000000108 00000 n \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n185\n%%EOF\n';
    fs.writeFileSync(docPath, pdfHeader);
  }

  console.log('[Media] All local offline media files confirmed in server/uploads/seed/');
}

// 2. Base Users (18 users from original seed)
const baseUsersData = [
  {
    name: 'You (Demo)',
    email: process.env.DEV_USER_EMAIL || 'developer@example.com',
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
    bio: 'Cloud Native & Kubernetes Platform Architect.',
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
    bio: 'Frontend Performance Obsessive, AST Optimizations & Compiler Tooling.',
    role: 'user',
    reputation: 3400,
  },
  {
    name: 'Kenji Sato',
    email: 'kenji.s@example.com',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Kenji',
    bio: 'Observability & Distributed Tracing Evangelist (eBPF + OpenTelemetry).',
    role: 'user',
    reputation: 5800,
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
    bio: 'Distributed Consensus & Blockchain Core Protocol Developer.',
    role: 'user',
    reputation: 2750,
  },
  {
    name: 'Nina Kowalski',
    email: 'nina.k@example.com',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Nina',
    bio: 'Application Security Researcher & Fuzzing Specialist.',
    role: 'user',
    reputation: 6400,
  },
  {
    name: 'Alex Rivera',
    email: 'alex.r@example.com',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alex',
    bio: 'Mobile Infrastructure Architect (React Native JSI & Swift Concurrency).',
    role: 'user',
    reputation: 3100,
  },
  {
    name: 'Devlin Frost',
    email: 'devlin.f@example.com',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Devlin',
    bio: 'Developer Tooling & CLI UX Engineer building next-gen terminal workflows.',
    role: 'user',
    reputation: 2750,
  },
];


// 3. 12 New Developer Users (Re-runnable check via email suffix @enrich.devask.io)
const newEnrichmentUsersData = [
  {
    name: 'Zoe Chen',
    email: 'zoe.chen@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=ZoeChen99',
    bio: 'Staff Frontend Architect. Vite ecosystem contributor & reactive compiler optimization.',
    role: 'moderator',
    reputation: 9420,
  },
  {
    name: 'Mateo Silva',
    email: 'mateo.silva@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=MateoSilva88',
    bio: 'Distributed storage systems hacker. Tinkering with Raft consensus and LSM-trees in Go.',
    role: 'user',
    reputation: 7150,
  },
  {
    name: 'Fatima Al-Mansoor',
    email: 'fatima.m@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=FatimaMansoor77',
    bio: 'Zero-Knowledge Proofs & Cryptography researcher. Circom, Halo2, Rust arithmetic circuits.',
    role: 'admin',
    reputation: 11200,
  },
  {
    name: 'Soren Lindqvist',
    email: 'soren.l@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=SorenLindqvist66',
    bio: 'Linux kernel tracing, eBPF observer tools & high-throughput packet processing pipelines.',
    role: 'user',
    reputation: 8850,
  },
  {
    name: 'Anya Patel',
    email: 'anya.patel@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=AnyaPatel55',
    bio: 'Kubernetes platform engineer. Custom controllers, ArgoCD, and multi-cloud resilience.',
    role: 'user',
    reputation: 4890,
  },
  {
    name: 'Lucas Dubois',
    email: 'lucas.dubois@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=LucasDubois44',
    bio: 'Database performance enthusiast. PostgreSQL query planning, vacuum tuning & WAL internals.',
    role: 'user',
    reputation: 6340,
  },
  {
    name: 'Chioma Okonjo',
    email: 'chioma.o@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=ChiomaOkonjo33',
    bio: 'Mobile engineer. Kotlin Multiplatform, SwiftUI declarative animations, offline-first sync.',
    role: 'user',
    reputation: 5210,
  },
  {
    name: 'Jin-Woo Park',
    email: 'jinwoo.park@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=JinWooPark22',
    bio: 'ML Systems & inference pipelines. FlashAttention, vLLM, and custom Triton fused kernels.',
    role: 'moderator',
    reputation: 10450,
  },
  {
    name: 'Maya Lin',
    email: 'maya.lin@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=MayaLin11',
    bio: 'Design systems & CSS wizard. Subgrid, View Transitions API, fluid web typography.',
    role: 'user',
    reputation: 3120,
  },
  {
    name: 'Nikolai Volkov',
    email: 'nikolai.v@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=NikolaiVolkov00',
    bio: 'Application security & static binary analysis. AST fuzzing, memory safety, and secure CI.',
    role: 'user',
    reputation: 7800,
  },
  {
    name: 'Carmen Morales',
    email: 'carmen.m@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=CarmenMorales90',
    bio: 'Data streaming architect. Apache Kafka, Flink real-time stateful aggregations, ClickHouse.',
    role: 'user',
    reputation: 4320,
  },
  {
    name: 'Liam O\'Connor',
    email: 'liam.oc@enrich.devask.io',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=LiamOConnor25',
    bio: 'Junior full-stack dev learning microservices, Next.js 15, and building side projects.',
    role: 'user',
    reputation: 45,
  },
];

// Main ADD-ONLY Seeder
const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devask';
    console.log(`[Seed] Connecting to: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('[Seed] Ensuring collection indexes (ADD-ONLY, NO wiping)...');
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
      Repost.syncIndexes(),
    ]);

    // 1. Ensure local media assets are present in server/uploads/seed/
    await ensureLocalMedia();

    // 2. Insert Base Users if not present
    for (const u of baseUsersData) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        const joinDaysAgo = Math.floor(Math.random() * 600) + 60;
        await User.create({
          ...u,
          createdAt: new Date(Date.now() - joinDaysAgo * 24 * 60 * 60 * 1000),
        });
      }
    }

    // 3. Insert 12 Enrichment Users if not present (Total 30)
    for (const u of newEnrichmentUsersData) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        const joinDaysAgo = Math.floor(Math.random() * 650) + 30; // Random over last 2 years
        await User.create({
          ...u,
          createdAt: new Date(Date.now() - joinDaysAgo * 24 * 60 * 60 * 1000),
        });
      }
    }

    // Fetch all users into a fast lookup map
    const allUsers = await User.find().lean();
    console.log(`[Seed] Active Users in DB: ${allUsers.length}`);

    const userMap = new Map();
    allUsers.forEach((u) => {
      userMap.set(u.email, u);
      userMap.set(u.name, u);
    });

    const devUser = allUsers.find((u) => u.email === (process.env.DEV_USER_EMAIL || 'developer@example.com')) || allUsers[0];

    // Fetch communities
    const communities = await Community.find().lean();
    const commMap = new Map();
    communities.forEach((c) => commMap.set(c.slug, c));

    // 4. ADD-ONLY: 43 New Mixed-Media Posts (Guaranteeing all combinations)
    // Every postType >= 3 authors
    // Every mediaType >= 4 posts (code in 6 languages, images, video, gif, polls, docs)
    const enrichmentPostsDefs = [
      {
        slugMarker: 'rust-zero-alloc-h3-parser',
        authorEmail: 'arjun@example.com',
        title: 'Building a Zero-Allocation HTTP/3 Frame Parser in 800 lines of Rust',
        body: 'We spent the last two sprints profiling HTTP/3 QUIC connection handshakes under 50k concurrent streams. Standard stream buffers incurred 14% CPU penalty on small allocations. Here is our zero-copy Cursor implementation using bitwise varint slicing.',
        postType: 'showdev',
        mediaType: 'code',
        codeLanguage: 'rust',
        codeSnippet: `use std::io::{self, Cursor, Read};\n\n#[derive(Debug, PartialEq)]\npub enum H3Frame {\n    Data(Vec<u8>),\n    Headers(Vec<u8>),\n    CancelPush(u64),\n    Settings(Vec<(u64, u64)>),\n}\n\npub fn parse_frame(cursor: &mut Cursor<&[u8]>) -> io::Result<H3Frame> {\n    let frame_type = read_varint(cursor)?;\n    let length = read_varint(cursor)?;\n    let mut payload = vec![0u8; length as usize];\n    cursor.read_exact(&mut payload)?;\n\n    match frame_type {\n        0x00 => Ok(H3Frame::Data(payload)),\n        0x01 => Ok(H3Frame::Headers(payload)),\n        0x03 => Ok(H3Frame::CancelPush(read_varint(&mut Cursor::new(&payload))?)),\n        _ => Err(io::Error::new(io::ErrorKind::InvalidData, "Unknown frame type")),\n    }\n}`,
        tags: ['rust', 'networking', 'http3', 'performance'],
        communitySlug: 'rust',
        daysAgo: 0.2,
      },
      {
        slugMarker: 'css-subgrid-flexbox-obsolete',
        authorEmail: 'maya.lin@enrich.devask.io',
        title: 'Hot Take: CSS Subgrid renders 90% of complex nested flexbox wrappers obsolete',
        body: 'Card layouts where the header, content snippet, and footer buttons all align across sibling cards without JS height recalculations used to require grotesque hacks. Subgrid solves this natively in 3 lines of CSS across all modern evergreen browsers.',
        postType: 'devtea',
        mediaType: 'none',
        tags: ['css', 'webdev', 'frontend', 'design'],
        communitySlug: 'react',
        daysAgo: 0.5,
      },
      {
        slugMarker: 'poll-consensus-protocol-production',
        authorEmail: 'priya@example.com',
        title: 'Poll: Which distributed consensus protocol do you trust most in production?',
        body: 'When building strongly-consistent state machines with replication, what is your team relying on for distributed leader election and log replication?',
        postType: 'poll',
        mediaType: 'poll',
        pollOptions: [
          { text: 'Raft (etcd / HashiCorp)', votes: 24 },
          { text: 'Multi-Paxos', votes: 8 },
          { text: 'Zab (ZooKeeper)', votes: 5 },
          { text: 'Viewstamped Replication / Custom', votes: 3 },
        ],
        tags: ['distributed-systems', 'raft', 'architecture', 'databases'],
        communitySlug: 'rust',
        daysAgo: 0.8,
      },
      {
        slugMarker: 'react-19-actions-vs-tanstack',
        authorEmail: 'zoe.chen@enrich.devask.io',
        title: 'React 19 Server Actions vs TanStack Form: Architectural trade-offs after 3 months in prod',
        body: 'We migrated our enterprise dashboard form pipelines from legacy react-hook-form to a hybrid strategy. Here is our teardown on optimistic UI rollbacks, field-level validation latency, and SSR hydration overhead.',
        postType: 'discussion',
        mediaType: 'none',
        tags: ['react', 'nextjs', 'forms', 'typescript'],
        communitySlug: 'nextjs',
        daysAgo: 1.1,
      },
      {
        slugMarker: 'pg17-vacuum-freeze-benchmark-chart',
        authorEmail: 'lucas.dubois@enrich.devask.io',
        title: 'PostgreSQL 17 VACUUM freeze optimization visual benchmark chart',
        body: 'Postgres 17 introduced significant enhancements to memory usage during aggressive autovacuum freeze cycles. Here is our benchmark running on 4TB NVMe SSD instances with 80% write saturation.',
        postType: 'media',
        mediaType: 'image',
        mediaUrl: '/uploads/seed/askdev-local-1.jpg',
        tags: ['postgresql', 'database', 'performance', 'devops'],
        communitySlug: 'postgresql',
        daysAgo: 1.4,
      },
      {
        slugMarker: 'pytorch-26-native-fp4-quantization',
        authorEmail: 'jinwoo.park@enrich.devask.io',
        title: 'PyTorch 2.6 introduces native FP4 quantization primitives for transformer inference',
        body: 'The latest PyTorch release includes native support for NVIDIA Blackwell FP4 tensor core operations and memory packing. Quantized LLaMA-3.1 70B now runs on consumer hardware with minimal perplexity degradation.',
        postType: 'news',
        mediaType: 'none',
        tags: ['ai-ml', 'pytorch', 'deeplearning', 'gpu'],
        communitySlug: 'ai-ml',
        daysAgo: 1.7,
      },
      {
        slugMarker: 'typescript-recursive-json-circular-prevention',
        authorEmail: 'liam.oc@enrich.devask.io',
        title: 'How do I type recursive JSON objects with strict circular reference prevention in TypeScript?',
        body: 'I am building an API response validator and want a clean type helper that enforces valid serializable JSON primitives without allowing infinite recursive self-references.',
        postType: 'question',
        mediaType: 'code',
        codeLanguage: 'typescript',
        codeSnippet: `export type JsonPrimitive = string | number | boolean | null;\n\nexport type JsonValue = JsonPrimitive | JsonObject | JsonArray;\n\nexport interface JsonObject {\n  [key: string]: JsonValue;\n}\n\nexport type JsonArray = JsonValue[];\n\n// Strict compile-time immutability helper\nexport type DeepReadonly<T> = T extends JsonPrimitive\n  ? T\n  : T extends Array<infer U>\n  ? ReadonlyArray<DeepReadonly<U>>\n  : { readonly [K in keyof T]: DeepReadonly<T[K]> };`,
        tags: ['typescript', 'javascript', 'types', 'webdev'],
        communitySlug: 'react',
        daysAgo: 2.1,
      },
      {
        slugMarker: 'live-trace-kernel-packet-drops-video',
        authorEmail: 'soren.l@enrich.devask.io',
        title: 'Live trace capture: Visualizing kernel socket buffer drops under 100Gbps traffic',
        body: 'Captured an active packet drop incident in production using custom eBPF probes attached to net_dev_xmit and skb:kfree_skb tracepoints. Watch the socket buffer overflow when ring buffer allocations stall.',
        postType: 'media',
        mediaType: 'video',
        mediaUrl: '/uploads/seed/ForBiggerBlazes.mp4',
        tags: ['linux', 'ebpf', 'networking', 'kernel'],
        communitySlug: 'devops',
        daysAgo: 2.4,
      },
      {
        slugMarker: 'zk-rollup-data-availability-spec',
        authorEmail: 'fatima.m@enrich.devask.io',
        title: 'Published: Comprehensive ZK-Rollup Data Availability Audit & Proof Verification Spec',
        body: 'Our cryptography research group has released the formal verification specification for sub-second validity proofs over decentralized data availability committees. Download the full design document below.',
        postType: 'showdev',
        mediaType: 'doc',
        mediaUrl: '/uploads/seed/system-architecture-spec.pdf',
        tags: ['cryptography', 'security', 'rust', 'math'],
        communitySlug: 'rust',
        daysAgo: 2.7,
      },
      {
        slugMarker: 'pr-passes-all-412-tests-friday',
        authorEmail: 'marcus.v@example.com',
        title: 'When your PR passes all 412 integration tests on the first try on a Friday afternoon',
        body: 'Touched 42 files across authentication, session cookies, and database connection pooling. Everything went green on CI without a single flaking retry.',
        postType: 'media',
        mediaType: 'gif',
        mediaUrl: '/uploads/seed/coding-flow.gif',
        tags: ['devtea', 'humor', 'testing', 'programming'],
        communitySlug: 'nextjs',
        daysAgo: 3.0,
      },
      {
        slugMarker: 'go-minimal-lock-free-ring-buffer',
        authorEmail: 'mateo.silva@enrich.devask.io',
        title: 'Minimal lock-free Ring Buffer queue implementation in pure Go with atomic memory fences',
        body: 'Channel contention under 64 goroutines became our biggest bottleneck in event ingestion. This lock-free single-producer multi-consumer ring buffer achieves 28 million ops/sec with zero heap allocations.',
        postType: 'code',
        mediaType: 'code',
        codeLanguage: 'go',
        codeSnippet: `package ringbuffer\n\nimport (\n\t"sync/atomic"\n)\n\ntype RingBuffer[T any] struct {\n\tnodes []node[T]\n\tmask  uint64\n\thead  atomic.Uint64\n\ttail  atomic.Uint64\n}\n\ntype node[T any] struct {\n\tseq  atomic.Uint64\n\tdata T\n}\n\nfunc New[T any](capacity uint64) *RingBuffer[T] {\n\tcap := nextPowerOfTwo(capacity)\n\trb := &RingBuffer[T]{\n\t\tnodes: make([]node[T], cap),\n\t\tmask:  cap - 1,\n\t}\n\tfor i := range rb.nodes {\n\t\trb.nodes[i].seq.Store(uint64(i))\n\t}\n\treturn rb\n}`,
        tags: ['go', 'concurrency', 'algorithms', 'backend'],
        communitySlug: 'devops',
        daysAgo: 3.3,
      },
      {
        slugMarker: 'argocd-applicationsets-vs-helmfile',
        authorEmail: 'anya.patel@enrich.devask.io',
        title: 'ArgoCD ApplicationSets vs Helmfile for multi-tenant cluster management at scale',
        body: 'We manage 38 Kubernetes clusters across 3 cloud providers. How are teams structuring environmental promotion without duplicating 10,000 lines of Helm values YAML?',
        postType: 'question',
        mediaType: 'none',
        tags: ['kubernetes', 'argocd', 'devops', 'cloud'],
        communitySlug: 'devops',
        daysAgo: 3.6,
      },
      {
        slugMarker: 'why-we-abandoned-graphql-for-openapi',
        authorEmail: 'elena.r@example.com',
        title: 'Why our team abandoned GraphQL and returned to OpenAPI-generated TypeScript SDKs',
        body: 'After 3 years of maintaining complex schema stitching, N+1 query batching dataloaders, and caching headaches at the CDN edge, we switched back to REST with Orval-generated query hooks.',
        postType: 'devtea',
        mediaType: 'image',
        mediaUrl: '/uploads/seed/askdev-local-2.jpg',
        tags: ['api', 'graphql', 'rest', 'typescript'],
        communitySlug: 'react',
        daysAgo: 3.9,
      },
      {
        slugMarker: 'poll-container-image-security-ci',
        authorEmail: 'nikolai.v@enrich.devask.io',
        title: 'Poll: What is your primary tool for securing container images in CI/CD pipelines?',
        body: 'With supply chain attacks on base images escalating, what scanner is actively blocking your vulnerable pull requests?',
        postType: 'poll',
        mediaType: 'poll',
        pollOptions: [
          { text: 'Trivy (Aqua Security)', votes: 31 },
          { text: 'Grype / Syft (Anchore)', votes: 14 },
          { text: 'Snyk Container', votes: 11 },
          { text: 'Docker Scout / AWS Inspector', votes: 6 },
        ],
        tags: ['security', 'docker', 'devops', 'cicd'],
        communitySlug: 'devops',
        daysAgo: 4.2,
      },
      {
        slugMarker: 'showdev-pocketquery-sqlite-offline-engine',
        authorEmail: 'chioma.o@enrich.devask.io',
        title: 'ShowDev: PocketQuery — SQLite + React Native offline-first sync engine with CRDTs',
        body: 'Built an open-source sync engine that allows mobile users to read and write without connectivity, seamlessly resolving merge conflicts using state-based CRDTs when coming back online.',
        postType: 'showdev',
        mediaType: 'image',
        mediaUrl: '/uploads/seed/askdev-local-3.jpg',
        tags: ['react-native', 'mobile', 'sqlite', 'crdt'],
        communitySlug: 'react',
        daysAgo: 4.5,
      },
      {
        slugMarker: 'triton-vs-pytorch-fused-gelu-benchmark',
        authorEmail: 'jinwoo.park@enrich.devask.io',
        title: 'Triton vs PyTorch 2 compile: Custom GELU fused kernel benchmark comparisons',
        body: 'Wrote an explicit Triton GPU kernel fusing matrix multiplication with activation. Profiling shows 1.8x memory bandwidth savings by eliminating intermediate SRAM writebacks.',
        postType: 'discussion',
        mediaType: 'code',
        codeLanguage: 'python',
        codeSnippet: `import torch\nimport triton\nimport triton.language as tl\n\n@triton.jit\ndef fused_gelu_kernel(\n    x_ptr, y_ptr, n_elements,\n    BLOCK_SIZE: tl.constexpr\n):\n    pid = tl.program_id(axis=0)\n    offsets = pid * BLOCK_SIZE + tl.arange(0, BLOCK_SIZE)\n    mask = offsets < n_elements\n    x = tl.load(x_ptr + offsets, mask=mask)\n    y = 0.5 * x * (1.0 + tl.tanh(0.79788456 * (x + 0.044715 * x * x * x)))\n    tl.store(y_ptr + offsets, y, mask=mask)`,
        tags: ['python', 'ai-ml', 'gpu', 'performance'],
        communitySlug: 'ai-ml',
        daysAgo: 4.8,
      },
      {
        slugMarker: 'pgvector-hnsw-tuning-at-50m-vectors',
        authorEmail: 'lucas.dubois@enrich.devask.io',
        title: 'Is anyone running PostgreSQL pgvector with HNSW index at 50M+ vectors? Reviewing our tuning doc',
        body: 'We are evaluating pgvector for our production semantic vector search. Sharing our memory allocation, maintenance_work_mem, and ef_search tuning benchmarks for community review.',
        postType: 'question',
        mediaType: 'doc',
        mediaUrl: '/uploads/seed/system-architecture-spec.pdf',
        tags: ['postgresql', 'ai-ml', 'pgvector', 'database'],
        communitySlug: 'postgresql',
        daysAgo: 5.1,
      },
      {
        slugMarker: 'kafka-partition-rebalance-storm-3am',
        authorEmail: 'carmen.m@enrich.devask.io',
        title: 'Debugging a distributed Kafka partition rebalance storm at 3 AM',
        body: 'One consumer pod experienced a GC pause of 12 seconds, exceeding max.poll.interval.ms. The entire consumer group threw a fit and triggered a cascading rebalance spiral across 120 partitions.',
        postType: 'media',
        mediaType: 'gif',
        mediaUrl: '/uploads/seed/bug-fixing.gif',
        tags: ['kafka', 'distributed-systems', 'devops', 'humor'],
        communitySlug: 'devops',
        daysAgo: 5.4,
      },
      {
        slugMarker: 'linux-613-bcachefs-stability-enhancements',
        authorEmail: 'soren.l@enrich.devask.io',
        title: 'Linux Kernel 6.13 brings major Bcachefs stability enhancements and I/O scheduler rewrites',
        body: 'The 6.13 merge window includes crucial fixes for multithreaded btree key lookups and atomic snapshot rollbacks in Bcachefs. Here is our benchmark running on 16 NVMe drives.',
        postType: 'news',
        mediaType: 'image',
        mediaUrl: '/uploads/seed/askdev-local-4.jpg',
        tags: ['linux', 'kernel', 'filesystems', 'storage'],
        communitySlug: 'devops',
        daysAgo: 5.7,
      },
      {
        slugMarker: 'clickhouse-aggregating-merge-tree-optimization',
        authorEmail: 'carmen.m@enrich.devask.io',
        title: 'Optimizing ClickHouse AggregatingMergeTree tables for billions of daily analytics events',
        body: 'Pre-aggregating unique user counts with HyperLogLog and exact quantiles directly in table projections reduces our dashboard query latency from 4.2 seconds to 45 milliseconds.',
        postType: 'code',
        mediaType: 'code',
        codeLanguage: 'sql',
        codeSnippet: `CREATE TABLE analytics.event_metrics (\n    event_date Date,\n    tenant_id UUID,\n    event_type LowCardinality(String),\n    total_events SimpleAggregateFunction(sum, UInt64),\n    unique_users AggregateFunction(uniqExact, UUID),\n    latency_p99 AggregateFunction(quantilesExactWeighted(0.99), Float32, UInt32)\n)\nENGINE = AggregatingMergeTree()\nPARTITION BY toYYYYMM(event_date)\nPRIMARY KEY (tenant_id, event_type)\nORDER BY (tenant_id, event_type, event_date);`,
        tags: ['clickhouse', 'sql', 'analytics', 'database'],
        communitySlug: 'postgresql',
        daysAgo: 6.0,
      },
      {
        slugMarker: 'showdev-interactive-ast-explorer-tailwind-v4',
        authorEmail: 'zoe.chen@enrich.devask.io',
        title: 'ShowDev: Interactive AST explorer for Tailwind v4 CSS parsing pipelines',
        body: 'Built a live in-browser compiler playground that visualizes CSS cascade layers, theme token resolutions, and lightningcss transformations in real time.',
        postType: 'showdev',
        mediaType: 'video',
        mediaUrl: '/uploads/seed/ForBiggerBlazes.mp4',
        tags: ['css', 'tailwind', 'compilers', 'frontend'],
        communitySlug: 'react',
        daysAgo: 6.3,
      },
      {
        slugMarker: 'poll-default-ui-component-strategy-2026',
        authorEmail: 'maya.lin@enrich.devask.io',
        title: 'Poll: What is your default UI component strategy for new SaaS dashboards in 2026?',
        body: 'When starting a greenfield enterprise web product today, which foundation are you choosing for accessible, themeable UI components?',
        postType: 'poll',
        mediaType: 'poll',
        pollOptions: [
          { text: 'shadcn/ui (Radix Primitives + Tailwind)', votes: 48 },
          { text: 'Tailwind Catalyst / Headless UI', votes: 12 },
          { text: 'Chakra UI / Mantine', votes: 8 },
          { text: 'Custom in-house design system tokens', votes: 16 },
        ],
        tags: ['frontend', 'react', 'design-systems', 'css'],
        communitySlug: 'react',
        daysAgo: 6.6,
      },
      {
        slugMarker: 'micro-frontends-increased-incidents-400pct',
        authorEmail: 'david.chen@example.com',
        title: 'Why Micro-frontends caused a 400% increase in build pipeline incidents at our org',
        body: 'We split our monolith into 7 micro-apps with module federation. The result: mismatched peer dependencies, duplicate React instances in production, and fragmented design tokens. Read our post-mortem.',
        postType: 'devtea',
        mediaType: 'doc',
        mediaUrl: '/uploads/seed/system-architecture-spec.pdf',
        tags: ['architecture', 'microfrontends', 'devops', 'webdev'],
        communitySlug: 'nextjs',
        daysAgo: 6.9,
      },
      {
        slugMarker: 'nextjs15-partial-prerendering-memory-footprint',
        authorEmail: 'marcus.v@example.com',
        title: 'Next.js 15 Partial Prerendering (PPR) memory footprint in Kubernetes pods under sustained load',
        body: 'Testing PPR with React Suspense boundaries streaming dynamic user headers while caching static marketing sections. Observing gradual heap growth over 72 hours.',
        postType: 'question',
        mediaType: 'image',
        mediaUrl: '/uploads/seed/askdev-local-5.jpg',
        tags: ['nextjs', 'react', 'performance', 'kubernetes'],
        communitySlug: 'nextjs',
        daysAgo: 7.2,
      },
      {
        slugMarker: 'video-demo-live-raft-failover-sub50ms',
        authorEmail: 'arjun@example.com',
        title: 'Video Demo: Live failover of 3-node Raft cluster with sub-50ms leader reelection',
        body: 'Killed leader process with SIGKILL while running a 10,000 req/sec benchmark. Watch the followers detect missing heartbeats and elect a new term leader without dropping a single write.',
        postType: 'media',
        mediaType: 'video',
        mediaUrl: '/uploads/seed/ForBiggerBlazes.mp4',
        tags: ['rust', 'distributed-systems', 'concurrency', 'high-availability'],
        communitySlug: 'rust',
        daysAgo: 7.5,
      },
      {
        slugMarker: 'css-linear-easing-60fps-springs',
        authorEmail: 'maya.lin@enrich.devask.io',
        title: 'Creating ultra-smooth 60fps spring transitions without Framer Motion using CSS linear()',
        body: 'You can generate accurate spring curves ahead of time into a single CSS linear() declaration, reducing runtime JavaScript bundles to zero bytes.',
        postType: 'code',
        mediaType: 'code',
        codeLanguage: 'css',
        codeSnippet: `/* 60fps physics-accurate spring curve computed via linear() */\n.card-spring-enter {\n  animation: enterSpring 650ms cubic-bezier(0.16, 1, 0.3, 1) forwards;\n  transition: transform 400ms linear(\n    0, 0.006, 0.025 2.8%, 0.101 6.1%, 0.539 18.9%,\n    0.721 25.3%, 0.849 31.5%, 0.932 37.7%, 0.978 44.1%,\n    0.997 50.8%, 1.001 60.2%, 1\n  );\n}\n\n@container (min-width: 640px) {\n  .subgrid-layout {\n    display: grid;\n    grid-template-columns: subgrid;\n    grid-column: span 3;\n  }\n}`,
        tags: ['css', 'animation', 'performance', 'frontend'],
        communitySlug: 'react',
        daysAgo: 7.8,
      },
      {
        slugMarker: 'schema-migrations-distributed-shards-zero-downtime',
        authorEmail: 'priya@example.com',
        title: 'How do you handle schema migrations across distributed database shards without downtime?',
        body: 'When altering tables with 500 million rows across 16 database shards, online DDL tools like gh-ost or pg_repack work locally, but orchestrating the cutover simultaneously across all shards requires careful locking.',
        postType: 'discussion',
        mediaType: 'none',
        tags: ['databases', 'sharding', 'architecture', 'postgresql'],
        communitySlug: 'postgresql',
        daysAgo: 8.1,
      },
      {
        slugMarker: 'opentelemetry-continuous-profiling-beta',
        authorEmail: 'anya.patel@enrich.devask.io',
        title: 'CNCF announces OpenTelemetry Profiling specification graduation to Beta',
        body: 'Continuous CPU and memory profiling is now officially integrated into the OTel collector protocol, bridging the gap between distributed traces, metrics, and low-level stack frames.',
        postType: 'news',
        mediaType: 'none',
        tags: ['opentelemetry', 'observability', 'devops', 'monitoring'],
        communitySlug: 'devops',
        daysAgo: 8.4,
      },
      {
        slugMarker: 'showdev-fast-ast-secret-scanner-rust',
        authorEmail: 'nikolai.v@enrich.devask.io',
        title: 'ShowDev: Fast AST-based secret scanner that catches regex-resistant bearer tokens in Rust',
        body: 'Standard regex scanners miss secrets built via string concatenation or environment interpolations. Our tool parses the AST and tracks dataflow into network call sinks.',
        postType: 'showdev',
        mediaType: 'code',
        codeLanguage: 'rust',
        codeSnippet: `use syn::visit::{self, Visit};\nuse syn::{Expr, Lit, LitStr};\n\npub struct TokenVisitor {\n    pub findings: Vec<(usize, String)>,\n}\n\nimpl<'ast> Visit<'ast> for TokenVisitor {\n    fn visit_lit_str(&mut self, node: &'ast LitStr) {\n        let val = node.value();\n        if val.starts_with("ghp_") || val.starts_with("sk_live_") {\n            let span = node.span().start();\n            self.findings.push((span.line, val));\n        }\n        visit::visit_lit_str(self, node);\n    }\n}`,
        tags: ['rust', 'security', 'ast', 'devsecops'],
        communitySlug: 'rust',
        daysAgo: 8.7,
      },
      {
        slugMarker: 'poll-team-primary-cache-layer',
        authorEmail: 'mateo.silva@enrich.devask.io',
        title: 'Poll: What is your team\'s preferred primary distributed cache storage layer?',
        body: 'For sub-millisecond session caching and key-value state persistence, which technology powers your high-scale backends?',
        postType: 'poll',
        mediaType: 'poll',
        pollOptions: [
          { text: 'Redis (OSS or Valkey fork)', votes: 52 },
          { text: 'Memcached (Simple & Reliable)', votes: 9 },
          { text: 'DragonflyDB (High concurrency)', votes: 14 },
          { text: 'In-memory local cache (Go sync.Map / Ristretto)', votes: 7 },
        ],
        tags: ['caching', 'redis', 'architecture', 'backend'],
        communitySlug: 'devops',
        daysAgo: 9.0,
      },
      {
        slugMarker: 'myth-zero-cost-abstractions-async-thread-pool',
        authorEmail: 'fatima.m@enrich.devask.io',
        title: 'The myth of "zero-cost abstractions" in async runtime thread pool starvation',
        body: 'Async/await in Rust and Go hides thread context switching, but a single blocking I/O operation inside an async worker can starve the runtime reactor and trigger massive latency spikes.',
        postType: 'devtea',
        mediaType: 'none',
        tags: ['rust', 'concurrency', 'async', 'systems'],
        communitySlug: 'rust',
        daysAgo: 9.3,
      },
      {
        slugMarker: 'vllm-cuda-fragmentation-variable-prompts',
        authorEmail: 'jinwoo.park@enrich.devask.io',
        title: 'Why does vLLM continuous batching cause CUDA memory fragmentation with variable length prompts?',
        body: 'When serving user queries with prompt tokens ranging from 10 to 4,000 tokens, PyTorch native caching allocators leave small fragmented holes in VRAM. Here is our paged block size analysis.',
        postType: 'question',
        mediaType: 'code',
        codeLanguage: 'python',
        codeSnippet: `import torch\nfrom vllm import LLM, SamplingParams\n\nsampling_params = SamplingParams(temperature=0.7, top_p=0.95, max_tokens=256)\nllm = LLM(\n    model="meta-llama/Llama-3-8B-Instruct",\n    tensor_parallel_size=1,\n    gpu_memory_utilization=0.90,\n    block_size=16  # Key parameter to prevent fragmentation\n)`,
        tags: ['ai-ml', 'python', 'vllm', 'gpu'],
        communitySlug: 'ai-ml',
        daysAgo: 9.6,
      },
      {
        slugMarker: 'visualizing-kmp-memory-model-runtimes',
        authorEmail: 'chioma.o@enrich.devask.io',
        title: 'Visualizing Kotlin Multiplatform memory model across iOS Objective-C ARC and Android ART',
        body: 'Understanding reference cycle handling when bridge pointers cross between Kotlin Native garbage collection and Apple\'s Automatic Reference Counting.',
        postType: 'media',
        mediaType: 'image',
        mediaUrl: '/uploads/seed/askdev-local-6.jpg',
        tags: ['mobile', 'kotlin', 'ios', 'android'],
        communitySlug: 'react',
        daysAgo: 9.9,
      },
      {
        slugMarker: 'rfc-wasm-simd-browser-video-processing',
        authorEmail: 'elena.r@example.com',
        title: 'Architecture RFC: Moving from Web Workers to WebAssembly SIMD for client-side video processing',
        body: 'We compiled FFmpeg with 128-bit SIMD vector instructions to WebAssembly. Client-side transcoding of 1080p clips is now 3.4x faster than vanilla JavaScript workers.',
        postType: 'discussion',
        mediaType: 'doc',
        mediaUrl: '/uploads/seed/system-architecture-spec.pdf',
        tags: ['webassembly', 'simd', 'performance', 'frontend'],
        communitySlug: 'react',
        daysAgo: 10.2,
      },
      {
        slugMarker: 'typescript-type-safe-event-bus',
        authorEmail: 'zoe.chen@enrich.devask.io',
        title: 'Type-safe Event Bus in TypeScript with zero dependencies and compile-time wildcard topic matching',
        body: 'Eliminate stringly-typed publish/subscribe bugs in micro-frontends with compile-time type validation on event payloads.',
        postType: 'code',
        mediaType: 'code',
        codeLanguage: 'typescript',
        codeSnippet: `type EventMap = Record<string, any>;\n\nexport class TypedEventBus<T extends EventMap> {\n  private handlers = new Map<keyof T, Set<(data: any) => void>>();\n\n  emit<K extends keyof T>(event: K, payload: T[K]): void {\n    const subs = this.handlers.get(event);\n    if (!subs) return;\n    subs.forEach(fn => fn(payload));\n  }\n\n  on<K extends keyof T>(event: K, handler: (data: T[K]) => void): () => void {\n    if (!this.handlers.has(event)) {\n      this.handlers.set(event, new Set());\n    }\n    this.handlers.get(event)!.add(handler);\n    return () => this.handlers.get(event)?.delete(handler);\n  }\n}`,
        tags: ['typescript', 'design-patterns', 'frontend', 'architecture'],
        communitySlug: 'nextjs',
        daysAgo: 10.5,
      },
      {
        slugMarker: 'postgres-global-summit-pluggable-storage',
        authorEmail: 'lucas.dubois@enrich.devask.io',
        title: 'PostgreSQL Global Summit keynote recap: Pluggable storage engines & columnar support',
        body: 'Recorded highlights from the core development discussions on unifying transactional row stores with columnar analytical engines under the Table Access Method API.',
        postType: 'news',
        mediaType: 'video',
        mediaUrl: '/uploads/seed/ForBiggerBlazes.mp4',
        tags: ['postgresql', 'database', 'open-source', 'news'],
        communitySlug: 'postgresql',
        daysAgo: 10.8,
      },
      {
        slugMarker: 'showdev-cli-tool-conventional-commits',
        authorEmail: 'liam.oc@enrich.devask.io',
        title: 'ShowDev: Built my first open-source CLI tool for auto-generating conventional git commits!',
        body: 'Built in Node.js using ink for rich terminal interactive selects. It parses your staged diffs, suggests semantic commit prefixes, and prevents invalid commit messages before git push.',
        postType: 'showdev',
        mediaType: 'none',
        tags: ['cli', 'opensource', 'git', 'javascript'],
        communitySlug: 'nextjs',
        daysAgo: 11.1,
      },
      {
        slugMarker: 'reading-legacy-todo-comments-from-2014',
        authorEmail: 'arjun@example.com',
        title: 'Reading legacy code comments written in 2014 that say "TODO: temporary hack, fix next sprint"',
        body: '12 years later, the temporary hack is processing $40M daily and nobody dares delete the load balancer bypass logic.',
        postType: 'devtea',
        mediaType: 'gif',
        mediaUrl: '/uploads/seed/bug-fixing.gif',
        tags: ['humor', 'legacy-code', 'programming', 'devlife'],
        communitySlug: 'rust',
        daysAgo: 11.4,
      },
      {
        slugMarker: 'clickhouse-vs-duckdb-adhoc-parquet-s3',
        authorEmail: 'carmen.m@enrich.devask.io',
        title: 'ClickHouse vs DuckDB for ad-hoc analytical queries on Parquet files in S3',
        body: 'When querying multi-terabyte data lakes directly from object storage without ingestion, DuckDB zero-copy thread pooling beats standalone clusters for interactive analyst notebooks.',
        postType: 'question',
        mediaType: 'none',
        tags: ['duckdb', 'clickhouse', 'data-engineering', 'sql'],
        communitySlug: 'postgresql',
        daysAgo: 11.7,
      },
      {
        slugMarker: 'poll-mobile-cross-platform-state-sync',
        authorEmail: 'chioma.o@enrich.devask.io',
        title: 'Poll: How does your team handle mobile cross-platform state synchronization?',
        body: 'When managing application state across iOS, Android, and Web, what architecture is currently running in your production apps?',
        postType: 'poll',
        mediaType: 'poll',
        pollOptions: [
          { text: 'React Native / Expo + Zustand / TanStack', votes: 38 },
          { text: 'Kotlin Multiplatform + Compose Multiplatform', votes: 22 },
          { text: 'Flutter + Bloc / Riverpod', votes: 15 },
          { text: '100% Native separate Swift & Kotlin codebases', votes: 29 },
        ],
        tags: ['mobile', 'react-native', 'flutter', 'architecture'],
        communitySlug: 'react',
        daysAgo: 12.0,
      },
      {
        slugMarker: 'ebpf-ring-buffer-zero-gc-allocations-go',
        authorEmail: 'soren.l@enrich.devask.io',
        title: 'Go implementation of eBPF ring buffer event reader with zero GC allocations',
        body: 'Standard cilium/ebpf Reader allocates a byte slice per event. By passing a pre-allocated Record pointer into ReadInto, we eliminated 1.2GB/minute of garbage collector pressure.',
        postType: 'code',
        mediaType: 'code',
        codeLanguage: 'go',
        codeSnippet: `package main\n\nimport (\n\t"context"\n\t"fmt"\n\t"github.com/cilium/ebpf/ringbuf"\n)\n\nfunc streamEvents(ctx context.Context, rd *ringbuf.Reader) error {\n\tvar record ringbuf.Record\n\tfor {\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\treturn nil\n\t\tdefault:\n\t\t\tif err := rd.ReadInto(&record); err != nil {\n\t\t\t\treturn fmt.Errorf("reading ringbuf: %w", err)\n\t\t\t}\n\t\t\tprocessRawBytes(record.RawSample)\n\t\t}\n\t}\n}`,
        tags: ['go', 'ebpf', 'performance', 'linux'],
        communitySlug: 'devops',
        daysAgo: 12.5,
      },
      {
        slugMarker: 'security-advisory-prototype-pollution-json-merge',
        authorEmail: 'nikolai.v@enrich.devask.io',
        title: 'Security Advisory & Whitepaper: Exploiting prototype pollution through nested JSON merge patches',
        body: 'RFC 7396 JSON Merge Patch implementations in popular Node.js frameworks fail to sanitize Object.prototype and __proto__ recursively. Download our full vulnerability disclosure whitepaper.',
        postType: 'media',
        mediaType: 'doc',
        mediaUrl: '/uploads/seed/system-architecture-spec.pdf',
        tags: ['security', 'nodejs', 'appsec', 'vulnerability'],
        communitySlug: 'nextjs',
        daysAgo: 13.0,
      },
      {
        slugMarker: 'pushing-to-staging-friday-shutting-laptop',
        authorEmail: 'zoe.chen@enrich.devask.io',
        title: 'Pushing to staging on Friday at 4:59 PM and immediately shutting laptop',
        body: 'If there are any uncaught exceptions in the notification microservice, Monday morning Zoe can handle them.',
        postType: 'devtea',
        mediaType: 'gif',
        mediaUrl: '/uploads/seed/coding-flow.gif',
        tags: ['humor', 'devlife', 'frontend', 'friday'],
        communitySlug: 'react',
        daysAgo: 13.5,
      },
    ];

    console.log('[Seed] Seeding 43 enriched mixed-media posts (ADD-ONLY, idempotent)...');

    const createdNewQuestions = [];

    for (const p of enrichmentPostsDefs) {
      const existing = await Question.findOne({ title: p.title });
      if (existing) {
        createdNewQuestions.push(existing);
        continue;
      }

      const author = userMap.get(p.authorEmail) || allUsers[0];
      const comm = p.communitySlug ? commMap.get(p.communitySlug) : null;
      const slug = await generateUniqueSlug(p.title);
      const postDate = new Date(Date.now() - p.daysAgo * 24 * 60 * 60 * 1000);

      // Populate votedBy for poll options
      let votedBy = [];
      let finalPollOptions = p.pollOptions || [];

      if (p.mediaType === 'poll' && finalPollOptions.length > 0) {
        // Pick voters from users to make poll active
        const voterPool = allUsers.filter((u) => u._id.toString() !== author._id.toString());
        let poolIdx = 0;
        finalPollOptions = finalPollOptions.map((opt, optIdx) => {
          const voterCount = Math.min(opt.votes || 0, 5); // Pick up to 5 real user records per option
          for (let k = 0; k < voterCount && poolIdx < voterPool.length; k++) {
            votedBy.push({
              userId: voterPool[poolIdx]._id,
              optionIndex: optIdx,
            });
            poolIdx++;
          }
          return { text: opt.text, votes: opt.votes || 0 };
        });

        // Also have dev user vote on option 0 of the first poll
        if (p.slugMarker === 'poll-consensus-protocol-production' && devUser) {
          if (!votedBy.some((v) => v.userId.toString() === devUser._id.toString())) {
            votedBy.push({ userId: devUser._id, optionIndex: 0 });
            finalPollOptions[0].votes = (finalPollOptions[0].votes || 0) + 1;
          }
        }
      }

      // Initial voteScore
      const voteScore = Math.floor(Math.random() * 35) + 5;

      const newQ = await Question.create({
        authorId: author._id,
        title: p.title,
        slug,
        body: p.body,
        tags: p.tags,
        postType: p.postType,
        mediaType: p.mediaType,
        mediaUrl: p.mediaUrl || '',
        codeSnippet: p.codeSnippet || '',
        codeLanguage: p.codeLanguage || '',
        pollOptions: finalPollOptions,
        votedBy,
        communityId: comm ? comm._id : null,
        voteScore,
        viewCount: Math.floor(Math.random() * 400) + 50,
        answerCount: 0,
        createdAt: postDate,
        updatedAt: postDate,
      });

      createdNewQuestions.push(newQ);
    }

    console.log(`[Seed] Enriched questions available: ${createdNewQuestions.length}`);

    // 5. SOCIAL GRAPH: Multi-directional Follows
    console.log('[Seed] Seeding multi-directional social graph follows...');

    const followPairs = [];

    // Dev user follows 5 of the new enrichment users
    const newEnrichmentUsers = allUsers.filter((u) => u.email.endsWith('@enrich.devask.io'));
    for (let i = 0; i < Math.min(5, newEnrichmentUsers.length); i++) {
      followPairs.push({ followerId: devUser._id, followeeId: newEnrichmentUsers[i]._id });
    }

    // New users follow old users
    const oldUsers = allUsers.filter((u) => !u.email.endsWith('@enrich.devask.io') && u._id.toString() !== devUser._id.toString());
    newEnrichmentUsers.forEach((nu, idx) => {
      const targetOld1 = oldUsers[idx % oldUsers.length];
      const targetOld2 = oldUsers[(idx + 3) % oldUsers.length];
      if (targetOld1) followPairs.push({ followerId: nu._id, followeeId: targetOld1._id });
      if (targetOld2) followPairs.push({ followerId: nu._id, followeeId: targetOld2._id });
    });

    // Old users follow new users
    oldUsers.forEach((ou, idx) => {
      const targetNew1 = newEnrichmentUsers[idx % newEnrichmentUsers.length];
      const targetNew2 = newEnrichmentUsers[(idx + 2) % newEnrichmentUsers.length];
      if (targetNew1) followPairs.push({ followerId: ou._id, followeeId: targetNew1._id });
      if (targetNew2) followPairs.push({ followerId: ou._id, followeeId: targetNew2._id });
    });

    for (const fp of followPairs) {
      if (fp.followerId.toString() !== fp.followeeId.toString()) {
        try {
          await Follow.findOneAndUpdate(
            { followerId: fp.followerId, followeeId: fp.followeeId },
            { $setOnInsert: { followerId: fp.followerId, followeeId: fp.followeeId } },
            { upsert: true }
          );
        } catch {}
      }
    }

    // 6. REAL VOTES on new posts to keep voteScore consistent
    console.log('[Seed] Generating consistent Votes for questions...');
    for (const q of createdNewQuestions) {
      const targetScore = q.voteScore || 5;
      const voters = allUsers.filter((u) => u._id.toString() !== q.authorId.toString()).slice(0, targetScore);

      for (const vUser of voters) {
        try {
          await Vote.findOneAndUpdate(
            { userId: vUser._id, targetType: 'Question', targetId: q._id },
            { $setOnInsert: { userId: vUser._id, targetType: 'Question', targetId: q._id, value: 1 } },
            { upsert: true }
          );
        } catch {}
      }
    }

    // 7. 65+ REAL COMMENTS including Nested Replies
    console.log('[Seed] Seeding 65+ realistic comments with nested replies...');

    const sampleCommentTexts = [
      'This benchmark matches what we observed in our staging cluster under high memory pressure.',
      'Have you considered profiling with jemalloc instead of standard glibc malloc? It reduced fragmentation for us.',
      'Phenomenal writeup. The bitwise varint slicing is such an elegant design pattern.',
      'Is this backward compatible with older clients that still negotiate HTTP/2?',
      'We ran into the exact same autovacuum freeze storm last month. Adding more maintenance work mem was crucial.',
      'Curious about the p99 latency overhead when tracing is running continuously in production.',
      'Love the clean separation of concerns here. Saving this to our team architectural wiki.',
      'Can you share how your team handles schema rollbacks if an application deployment fails midway?',
      'This completely changed our perspective on server actions vs client form libraries. Outstanding work.',
      'The memory model diagram explains the ARC retain cycle issue so much better than the official documentation.',
    ];

    const replyTexts = [
      'Great point! We actually tested jemalloc and saw an additional 6% drop in heap fragmentation.',
      'Yes, it falls back to HTTP/2 stream multiplexing cleanly without disconnecting the client.',
      'We use zero-downtime expand/contract patterns for all schema migrations across shards.',
      'The continuous eBPF probe overhead clocked in at under 0.8% CPU on our benchmark runners.',
      'Appreciate the feedback! We are publishing a follow-up benchmarking report next Tuesday.',
    ];

    let totalCommentsCreated = 0;

    for (let i = 0; i < createdNewQuestions.length; i++) {
      const q = createdNewQuestions[i];
      const commentCountTarget = (i % 3 === 0) ? 3 : (i % 2 === 0 ? 2 : 1);

      let questionTopLevelComments = [];

      for (let cIdx = 0; cIdx < commentCountTarget; cIdx++) {
        const commenter = allUsers[(i + cIdx * 4 + 1) % allUsers.length];
        const bodyText = sampleCommentTexts[(i * 3 + cIdx) % sampleCommentTexts.length];
        const commentDate = new Date(q.createdAt.getTime() + (cIdx + 1) * 20 * 60 * 1000);

        const existingComment = await Comment.findOne({ targetId: q._id, body: bodyText });
        let topComment = existingComment;

        if (!existingComment) {
          topComment = await Comment.create({
            authorId: commenter._id,
            targetType: 'Question',
            targetId: q._id,
            body: bodyText,
            createdAt: commentDate,
            updatedAt: commentDate,
          });
          totalCommentsCreated++;
        }

        if (topComment) {
          questionTopLevelComments.push(topComment);
        }
      }

      // Add a nested reply under the first top-level comment on selected threads
      if (questionTopLevelComments.length > 0 && i % 2 === 0) {
        const parentComment = questionTopLevelComments[0];
        const parentAuthor = allUsers.find((u) => u._id.toString() === parentComment.authorId.toString()) || allUsers[0];
        const replier = allUsers[(i + 7) % allUsers.length];
        const replySnippet = replyTexts[i % replyTexts.length];
        const parentHandle = parentAuthor.name.toLowerCase().replace(/\s+/g, '_');
        const formattedReplyBody = `@[reply:${parentComment._id}] @${parentHandle} ${replySnippet}`;

        const existingReply = await Comment.findOne({ targetId: q._id, body: formattedReplyBody });
        if (!existingReply) {
          await Comment.create({
            authorId: replier._id,
            targetType: 'Question',
            targetId: q._id,
            body: formattedReplyBody,
            createdAt: new Date(parentComment.createdAt.getTime() + 15 * 60 * 1000),
            updatedAt: new Date(parentComment.createdAt.getTime() + 15 * 60 * 1000),
          });
          totalCommentsCreated++;
        }
      }

      // Sync question answerCount with real comment count
      const qCommentCount = await Comment.countDocuments({ targetType: 'Question', targetId: q._id });
      await Question.updateOne({ _id: q._id }, { $set: { answerCount: qCommentCount } });
    }

    console.log(`[Seed] Comments seeded/synced. Total in run: ${totalCommentsCreated}`);

    // 8. REPOSTS & BOOKMARKS
    console.log('[Seed] Seeding realistic Reposts and Bookmarks...');

    // Distribute bookmarks
    for (let i = 0; i < createdNewQuestions.length; i++) {
      const q = createdNewQuestions[i];
      // Dev user bookmarks posts 0, 3, 5, 8, 12, 17, 21
      if ([0, 3, 5, 8, 12, 17, 21].includes(i)) {
        await Bookmark.findOneAndUpdate(
          { userId: devUser._id, questionId: q._id },
          { $setOnInsert: { userId: devUser._id, questionId: q._id } },
          { upsert: true }
        );
      }
      // Other random users bookmark
      const otherUser = allUsers[(i * 3 + 2) % allUsers.length];
      if (otherUser._id.toString() !== devUser._id.toString()) {
        await Bookmark.findOneAndUpdate(
          { userId: otherUser._id, questionId: q._id },
          { $setOnInsert: { userId: otherUser._id, questionId: q._id } },
          { upsert: true }
        );
      }
    }

    // Distribute reposts
    for (let i = 0; i < createdNewQuestions.length; i++) {
      const q = createdNewQuestions[i];
      // Repost every 3rd post by various users
      if (i % 3 === 0) {
        const reposter = allUsers[(i * 2 + 3) % allUsers.length];
        await Repost.findOneAndUpdate(
          { userId: reposter._id, questionId: q._id },
          { $setOnInsert: { userId: reposter._id, questionId: q._id } },
          { upsert: true }
        );
      }
      // Dev user reposts post 1 and 4
      if (i === 1 || i === 4) {
        await Repost.findOneAndUpdate(
          { userId: devUser._id, questionId: q._id },
          { $setOnInsert: { userId: devUser._id, questionId: q._id } },
          { upsert: true }
        );
      }
    }

    // 9. PRINT COMPREHENSIVE SUMMARY
    console.log('\n========================================================');
    console.log('       DEVASK ADD-ONLY ENRICHMENT SEED COMPLETED       ');
    console.log('========================================================');

    const [
      userCount,
      questionCount,
      answerCount,
      voteCount,
      commentCount,
      communityCount,
      followCount,
      bookmarkCount,
      repostCount,
      notificationCount,
    ] = await Promise.all([
      User.countDocuments(),
      Question.countDocuments(),
      Answer.countDocuments(),
      Vote.countDocuments(),
      Comment.countDocuments(),
      Community.countDocuments(),
      Follow.countDocuments(),
      Bookmark.countDocuments(),
      Repost.countDocuments(),
      Notification.countDocuments(),
    ]);

    console.log('\n--- COLLECTION TOTALS ---');
    console.log(`Users:         ${userCount}`);
    console.log(`Questions:     ${questionCount}`);
    console.log(`Answers:       ${answerCount}`);
    console.log(`Votes:         ${voteCount}`);
    console.log(`Comments:      ${commentCount}`);
    console.log(`Communities:   ${communityCount}`);
    console.log(`Follows:       ${followCount}`);
    console.log(`Bookmarks:     ${bookmarkCount}`);
    console.log(`Reposts:       ${repostCount}`);
    console.log(`Notifications: ${notificationCount}`);

    // Breakdown per mediaType
    const mediaBreakdown = await Question.aggregate([
      { $group: { _id: '$mediaType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    console.log('\n--- BREAKDOWN PER MEDIA TYPE ---');
    mediaBreakdown.forEach((m) => {
      console.log(`  ${(m._id || 'none').padEnd(12)}: ${m.count} posts`);
    });

    // Breakdown per postType
    const postTypeBreakdown = await Question.aggregate([
      { $group: { _id: '$postType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    console.log('\n--- BREAKDOWN PER POST TYPE ---');
    postTypeBreakdown.forEach((p) => {
      console.log(`  ${(p._id || 'question').padEnd(12)}: ${p.count} posts`);
    });

    console.log('========================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exit(1);
  }
};

seedDatabase();
