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
import { generateUniqueSlug } from '../utils/slug.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devask';
    console.log(`[Seed] Connecting to: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Question.deleteMany({}),
      Answer.deleteMany({}),
      Vote.deleteMany({}),
      Comment.deleteMany({}),
      Notification.deleteMany({}),
      Flag.deleteMany({})
    ]);

    console.log('[Seed] Ensuring collection indexes...');
    await Promise.all([
      User.syncIndexes(),
      Question.syncIndexes(),
      Answer.syncIndexes(),
      Vote.syncIndexes(),
      Comment.syncIndexes(),
      Notification.syncIndexes(),
      Flag.syncIndexes()
    ]);

    const devEmail = process.env.DEV_USER_EMAIL || 'developer@example.com';

    // 1. Seed 6 Users
    console.log('[Seed] Creating 6 users...');
    const users = await User.create([
      {
        name: 'You (Demo)',
        email: devEmail,
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=You',
        bio: 'Full-stack developer building robust, concurrent community web apps.',
        role: 'user',
        reputation: 125
      },
      {
        name: 'Arjun Mehta',
        email: 'arjun@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Arjun',
        bio: 'Senior Systems Architect & Open Source Contributor.',
        role: 'admin',
        reputation: 840
      },
      {
        name: 'Priya Sharma',
        email: 'priya@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Priya',
        bio: 'Backend engineer passionate about distributed databases and node.js.',
        role: 'moderator',
        reputation: 430
      },
      {
        name: 'Rahul Verma',
        email: 'rahul@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Rahul',
        bio: 'Frontend enthusiast exploring React concurrency and performance.',
        role: 'user',
        reputation: 215
      },
      {
        name: 'Sara Khan',
        email: 'sara@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Sara',
        bio: 'Cloud native dev writing Docker and Kubernetes tooling.',
        role: 'user',
        reputation: 180
      },
      {
        name: 'Vikram Patel',
        email: 'vikram@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Vikram',
        bio: 'Junior software developer learning TypeScript and web protocols.',
        role: 'user',
        reputation: 95
      }
    ]);

    const userMap = {};
    users.forEach(u => {
      userMap[u.name] = u;
    });

    const demoUser = userMap['You (Demo)'];
    const arjun = userMap['Arjun Mehta'];
    const priya = userMap['Priya Sharma'];
    const rahul = userMap['Rahul Verma'];
    const sara = userMap['Sara Khan'];
    const vikram = userMap['Vikram Patel'];

    // 2. Create Target Question authored by "You"
    console.log('[Seed] Creating demo question for "You"...');
    const demoQuestionTitle = 'How to handle atomic counter increments and concurrency in MongoDB without transactions?';
    const demoQuestionSlug = await generateUniqueSlug(demoQuestionTitle);

    const demoQuestion = await Question.create({
      authorId: demoUser._id,
      title: demoQuestionTitle,
      slug: demoQuestionSlug,
      body: `When building a high-throughput Q&A system, we need to handle atomic counter increments and concurrency for post vote scores and user reputation. How do we ensure consistency without falling back to heavy distributed multi-document transactions?

Specifically, we want to know:
* How to prevent double-votes using unique indexes.
* How to keep denormalized counters like \`voteScore\` and \`answerCount\` accurate.
* How to roll back partial writes if a secondary increment fails.`,
      tags: ['mongodb', 'nodejs', 'concurrency'],
      voteScore: 4,
      answerCount: 2,
      viewCount: 36,
      acceptedAnswerId: null,
      status: 'open'
    });

    // 3. Create 2 Answers for "You"'s Question
    console.log('[Seed] Creating answers for demo question...');
    const answer1 = await Answer.create({
      questionId: demoQuestion._id,
      authorId: priya._id,
      body: `You can use MongoDB's \`$inc\` operator in conjunction with a separate \`Vote\` collection that has a unique compound index on \`{ userId: 1, targetType: 1, targetId: 1 }\`.

\`\`\`javascript
// Step 1: Insert vote record (catches duplicate vote attempts)
await Vote.create({ userId, targetType, targetId, value: 1 });

// Step 2: Atomic increment on target
await Question.findByIdAndUpdate(targetId, { $inc: { voteScore: 1 } });
\`\`\`

Because single-document updates in MongoDB are always atomic at the document level, \`$inc\` guarantees thread safety and prevents lost updates without needing replica set transactions!`,
      voteScore: 6,
      isAccepted: false
    });

    const answer2 = await Answer.create({
      questionId: demoQuestion._id,
      authorId: rahul._id,
      body: `Another important technique is the **compensating rollback** pattern. If updating the user's reputation fails after the vote document is created, you execute a compensating \`Vote.deleteOne({ _id: voteDoc._id })\` and restore any partially mutated counter.

Also, make sure you validate \`authorId !== voterId\` before attempting the write to prevent users from upvoting their own content with a 403 response.`,
      voteScore: 3,
      isAccepted: false
    });

    // 4. Create Comments on Demo Question and Answers
    console.log('[Seed] Adding comments...');
    await Comment.create([
      {
        targetType: 'Question',
        targetId: demoQuestion._id,
        authorId: arjun._id,
        body: 'Remember that single-document atomic operations work reliably across all MongoDB deployment topologies.'
      },
      {
        targetType: 'Answer',
        targetId: answer1._id,
        authorId: rahul._id,
        body: 'Great explanation of atomic operators and compound index uniqueness!'
      }
    ]);

    // 5. Seed Peer Questions
    console.log('[Seed] Creating peer questions...');
    const peerQuestionsData = [
      {
        authorId: arjun._id,
        title: 'Understanding React 18 Concurrent Mode and useTransition hook',
        body: 'Can someone explain how React 18 transitions differ from standard state updates? How does `startTransition` keep the UI responsive during expensive DOM re-renders?',
        tags: ['react', 'frontend', 'javascript'],
        voteScore: 8,
        answerCount: 1,
        viewCount: 42,
        status: 'open'
      },
      {
        authorId: sara._id,
        title: 'Docker container networking: host vs bridge mode in production',
        body: 'What are the security implications and performance trade-offs of using `network_mode: host` versus the default bridge network in production Docker containers?',
        tags: ['docker', 'devops', 'containers'],
        voteScore: 5,
        answerCount: 1,
        viewCount: 29,
        status: 'open'
      },
      {
        authorId: vikram._id,
        title: 'How to enforce type safety in TypeScript with recursive conditional types?',
        body: 'I am building a deeply nested form validation schema. How can I extract nested object keys as dot-notated paths using recursive conditional types in TypeScript 5+?',
        tags: ['typescript', 'javascript'],
        voteScore: 2,
        answerCount: 0, // Unanswered for testing sort=unanswered
        viewCount: 15,
        status: 'open'
      },
      {
        authorId: priya._id,
        title: 'CSS Grid vs Flexbox: when to use two-dimensional grid layouts',
        body: 'What are the best rule-of-thumb guidelines for deciding between CSS Grid and Flexbox for modern responsive dashboard components?',
        tags: ['css', 'frontend', 'html'],
        voteScore: 7,
        answerCount: 1,
        viewCount: 55,
        status: 'open'
      }
    ];

    for (const pq of peerQuestionsData) {
      pq.slug = await generateUniqueSlug(pq.title);
      const createdQ = await Question.create(pq);

      if (pq.title.startsWith('Understanding React')) {
        await Answer.create({
          questionId: createdQ._id,
          authorId: rahul._id,
          body: '`startTransition` marks non-urgent state updates, allowing urgent inputs like typing or clicking to interrupt the render phase. This avoids UI freezing during heavy calculations.',
          voteScore: 4,
          isAccepted: false
        });
      } else if (pq.title.startsWith('Docker container')) {
        await Answer.create({
          questionId: createdQ._id,
          authorId: vikram._id,
          body: 'Host mode bypasses Docker NAT routing for maximum throughput, but exposes container ports directly on the host interface. Bridge mode isolates port mapping safely.',
          voteScore: 3,
          isAccepted: false
        });
      } else if (pq.title.startsWith('CSS Grid')) {
        await Answer.create({
          questionId: createdQ._id,
          authorId: sara._id,
          body: 'Flexbox is best for one-dimensional layouts (row OR column), while Grid is designed for two-dimensional layouts (rows AND columns aligned simultaneously).',
          voteScore: 5,
          isAccepted: false
        });
      }
    }

    // 6. Seed Votes for "You"'s Demo Question & Answers
    console.log('[Seed] Seeding sample votes...');
    await Vote.create([
      { userId: arjun._id, targetType: 'Question', targetId: demoQuestion._id, value: 1 },
      { userId: priya._id, targetType: 'Question', targetId: demoQuestion._id, value: 1 },
      { userId: rahul._id, targetType: 'Question', targetId: demoQuestion._id, value: 1 },
      { userId: sara._id, targetType: 'Question', targetId: demoQuestion._id, value: 1 },
      { userId: arjun._id, targetType: 'Answer', targetId: answer1._id, value: 1 },
      { userId: sara._id, targetType: 'Answer', targetId: answer1._id, value: 1 },
      { userId: vikram._id, targetType: 'Answer', targetId: answer1._id, value: 1 },
      { userId: arjun._id, targetType: 'Answer', targetId: answer2._id, value: 1 }
    ]);

    // 7. Seed 3 Unread Notifications for "You"
    console.log('[Seed] Creating 3 unread notifications for "You"...');
    await Notification.create([
      {
        userId: demoUser._id,
        type: 'answer',
        refId: demoQuestion._id,
        refModel: 'Question',
        message: 'Priya Sharma posted an answer to your question.',
        isRead: false
      },
      {
        userId: demoUser._id,
        type: 'answer',
        refId: demoQuestion._id,
        refModel: 'Question',
        message: 'Rahul Verma posted an answer to your question.',
        isRead: false
      },
      {
        userId: demoUser._id,
        type: 'vote',
        refId: demoQuestion._id,
        refModel: 'Question',
        message: 'Arjun Mehta upvoted your question (+5 reputation).',
        isRead: false
      }
    ]);

    console.log('\n========================================');
    console.log('  Database Seeding Completed Successfully! ');
    console.log('========================================');
    console.log(`Demo user ("You"): ${demoUser.email} (Reputation: ${demoUser.reputation})`);
    console.log(`Demo question: "${demoQuestion.title}" (Answers: ${demoQuestion.answerCount})`);
    console.log(`Total users: ${users.length}`);
    console.log(`Total questions: ${1 + peerQuestionsData.length}`);
    console.log(`Total notifications for "You": 3 (unread)`);

    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error during seeding:', error);
    process.exit(1);
  }
};

seedDatabase();
