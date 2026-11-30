// Additive, repeatable demonstration dataset. Never drops or rewrites existing records.
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Community from '../models/Community.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Comment from '../models/Comment.js';
import Vote from '../models/Vote.js';
import Flag from '../models/Flag.js';
import { REPUTATION_RULES } from '../constants/reputation.js';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env') });
const DATASET = 'admin-showcase-v1';
const DAY = 86400000;
const id = (kind, index) => new mongoose.Types.ObjectId(createHash('sha256').update(`${DATASET}:${kind}:${index}`).digest('hex').slice(0, 24));

async function seed() {
  if (process.env.NODE_ENV === 'production') throw new Error('This demonstration dataset is for local development only.');
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devask');
  const manifests = mongoose.connection.db.collection('demoDatasets');
  const manifest = await manifests.findOne({ _id: DATASET });
  if (manifest?.status === 'complete') {
    console.log(JSON.stringify({ dataset: DATASET, status: 'already installed', counts: manifest.counts }));
    return;
  }
  const anchor = manifest?.anchor || new Date();
  await manifests.updateOne({ _id: DATASET }, { $setOnInsert: { anchor, status: 'installing' } }, { upsert: true });
  const at = (age, minutes = 0) => new Date(Math.min(anchor.getTime(), anchor.getTime() - age * DAY + minutes * 60000));
  const names = ['Aarav Mehta', 'Nisha Rao', 'Kabir Shah', 'Diya Kapoor', 'Rohan Sen', 'Isha Nair', 'Arjun Patel', 'Meera Joshi', 'Vihaan Das', 'Ananya Roy', 'Dev Malhotra', 'Tara Singh'];
  const tracks = [
    { name: 'Demo Web Dev', slug: 'demo-web-dev', color: '#10b981', tag: 'react', topic: 'Web development', focus: 'React components and accessible interfaces',
      titles: ['How should I share state between a filter and a results list?', 'Building an accessible modal without losing keyboard focus', 'What belongs in a reusable React component?', 'A small expense tracker with responsive layouts', 'How do you prevent stale results in a search component?', 'Lessons from replacing repeated JSX with shared components', 'Review my loading and empty states for a student portal', 'Checklist for testing a React project before submission'],
      answer: 'Keep the state in the nearest shared parent and pass explicit values and callbacks. Use a loading state, an empty state, and a visible retry action. Test keyboard navigation and a narrow viewport before adding more features.' },
    { name: 'Demo Backend Lab', slug: 'demo-backend-lab', color: '#6366f1', tag: 'express', topic: 'Backend development', focus: 'Express routes, validation, and account permissions',
      titles: ['Where should Express request validation live?', 'Making an API error response useful to the frontend', 'Why must ownership checks run on the server?', 'My first CRUD API for a college library', 'How do I test authenticated endpoints with two accounts?', 'Separating route handlers from reusable business logic', 'What should a useful API health endpoint return?', 'A practical checklist for a Node.js project viva'],
      answer: 'Validate the input at the route boundary, authenticate the caller, and check ownership before writing. Return consistent status codes and an actionable message. Test both the successful request and a request from a different user.' },
    { name: 'Demo Data Club', slug: 'demo-data-club', color: '#f59e0b', tag: 'mongodb', topic: 'Databases', focus: 'MongoDB documents, indexes, and honest analytics',
      titles: ['How do I model posts and comments in MongoDB?', 'Using aggregation to count posts by day', 'Which index helps a community feed query?', 'A tiny dashboard built from stored activity', 'Why can pagination repeat records with tied timestamps?', 'Learning the difference between references and embedded data', 'How should missing dates appear in an activity chart?', 'Database relationships I can explain in my project demo'],
      answer: 'Start with the reads your application needs. Reference independently growing records such as comments, add indexes for your filters, and use a stable secondary sort. Generate empty date buckets as zero so a chart does not hide inactive days.' },
    { name: 'Demo Project Studio', slug: 'demo-project-studio', color: '#ec4899', tag: 'projects', topic: 'College projects', focus: 'Project planning, documentation, and demonstration practice',
      titles: ['What belongs in a five-minute project demonstration?', 'Writing a README that a classmate can actually follow', 'How do you divide work in a three-person project team?', 'Our student discussion board is ready for feedback', 'Which edge cases should I rehearse before submission?', 'A simple issue tracker for our final-year project', 'How do I explain authentication in a project viva?', 'What I learned from a complete user-to-admin workflow'],
      answer: 'Demonstrate one complete workflow with separate user accounts. Explain the database records created at each step, show persistence after refresh, and finish with an authorization failure. Keep setup instructions and known limitations in the README.' },
  ];
  const rep = Array(12).fill(1);
  const docs = { users: [], communities: [], questions: [], answers: [], comments: [], votes: [], flags: [] };
  const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
  for (let i = 0; i < 12; i++) {
    docs.users.push({ _id: id('user', i), name: names[i], email: `student${i + 1}@demo.askdev.local`, passwordHash,
      bio: `Simulated student account for the AskDev college demonstration. Interested in ${tracks[i % 4].topic.toLowerCase()}.`,
      role: 'user', reputation: 1, avatarUrl: '', createdAt: at(29 - i * 2), updatedAt: at(29 - i * 2) });
  }
  tracks.forEach((track, index) => {
    const members = docs.users.filter((_, j) => j % 4 === index || j % 3 === index % 3).map((u) => u._id);
    const creatorId = docs.users[index]._id;
    if (!members.some((m) => m.equals(creatorId))) members.push(creatorId);
    docs.communities.push({ _id: id('community', index), name: track.name, slug: track.slug, baseColor: track.color,
      description: `Demonstration community for ${track.focus}. All showcase activity here is simulated for a college project.`,
      topics: [track.topic], type: 'public', creatorId, admins: [creatorId], members, membersCount: members.length,
      onlineCount: 0, weeklyVisitors: 0, weeklyContributors: 0,
      rules: ['Be constructive and include context.', 'Use demo posts to practice feedback and moderation.', 'Do not share passwords or private information.'],
      createdAt: at(32), updatedAt: at(32) });
  });
  const types = ['question', 'discussion', 'question', 'showdev', 'question', 'code', 'discussion', 'question'];
  for (let i = 0; i < 96; i++) {
    const userIndex = i % 12;
    const round = Math.floor(i / 12);
    const track = tracks[userIndex % 4];
    const age = Math.max(0.04, (28 - userIndex * 2) * (1 - round / 7) + (userIndex % 3) / 10);
    const questionId = id('question', i);
    const title = `${track.titles[round]}${userIndex >= 4 ? ` — ${['', 'lab notes', 'peer review'][Math.floor(userIndex / 4)]}` : ''}`;
    const postType = types[round];
    const eligible = docs.users.map((_, j) => j).filter((j) => j !== userIndex && (29 - j * 2) >= age);
    const votes = eligible.slice(0, 1 + i % 7);
    const question = { _id: questionId, authorId: docs.users[userIndex]._id, communityId: id('community', userIndex % 4),
      title, slug: `demo-showcase-${i + 1}-${track.tag}`, postType,
      body: `> Demo content: this is a simulated student post for the college presentation.\n\n## Context\nI am working on ${track.focus} as part of a small MERN project.\n\n## What I tried\nI built the smallest working example and checked the result after refreshing the page. I would like feedback on the design and the edge cases I should test.\n\n${track.answer}\n\nWhat would you improve first, and how would you verify it?`,
      tags: ['demo', track.tag, round % 2 ? 'discussion' : 'learning'], voteScore: votes.length, viewCount: 0,
      answerCount: 0, acceptedAnswerId: null, status: 'open', mediaType: postType === 'code' ? 'code' : 'none',
      codeLanguage: postType === 'code' ? 'javascript' : '', codeSnippet: postType === 'code' ? 'const result = await fetch("/api/questions");\nif (!result.ok) throw new Error("Please retry");\nconst { questions } = await result.json();\nconsole.log(questions.length);' : '',
      createdAt: at(age), updatedAt: at(age) };
    votes.forEach((voter, v) => docs.votes.push({ _id: id('vote', `${i}-${v}`), userId: id('user', voter), targetType: 'Question', targetId: questionId, value: 1, createdAt: at(age, 10 + v), updatedAt: at(age, 10 + v) }));
    rep[userIndex] += votes.length * REPUTATION_RULES.QUESTION_UPVOTE_AUTHOR;
    if (postType === 'question' && eligible.length && i % 3 !== 0) {
      const responder = eligible[i % eligible.length];
      const accepted = i % 2 === 0;
      const answer = { _id: id('answer', i), questionId, authorId: id('user', responder),
        body: `Demo answer. ${track.answer}\n\nFor your demonstration, show both the expected result and one failure case.`,
        voteScore: 0, isAccepted: accepted, createdAt: at(age, 30), updatedAt: at(age, 40) };
      docs.answers.push(answer); question.answerCount = 1;
      if (accepted) { question.acceptedAnswerId = answer._id; rep[responder] += REPUTATION_RULES.ACCEPT_ANSWER_AUTHOR; rep[userIndex] += REPUTATION_RULES.ACCEPT_ANSWER_ASKER; }
    }
    if (eligible.length && i % 5 !== 0) docs.comments.push({ _id: id('comment', i), targetType: 'Question', targetId: questionId,
      authorId: id('user', eligible[i % eligible.length]), body: 'Demo feedback: please include the expected result and a small reproducible example. This will help classmates review the implementation.', createdAt: at(age, 45), updatedAt: at(age, 45) });
    if (i >= 80 && eligible.length) docs.flags.push({ _id: id('flag', i), targetType: 'Question', targetId: questionId,
      reportedBy: id('user', eligible[0]), reason: ['duplicate', 'spam', 'other', 'inappropriate'][i % 4],
      details: '[Demo] Simulated moderation exercise. Review this sample report and practice dismissing it or removing the demonstration post. No real person is being accused.',
      status: i % 4 < 2 ? 'pending' : i % 4 === 2 ? 'dismissed' : 'resolved', createdAt: at(age, 60), updatedAt: at(age, 65) });
    docs.questions.push(question);
  }
  docs.users.forEach((user, i) => { user.reputation = rep[i]; });
  const models = { users: User, communities: Community, questions: Question, answers: Answer, comments: Comment, votes: Vote, flags: Flag };
  const inserted = {};
  for (const [key, Model] of Object.entries(models)) {
    // Validate documents before insert; use native insert-only upserts to preserve backdated timestamps.
    for (const doc of docs[key]) await new Model(doc).validate();
    if (!docs[key].length) { inserted[key] = 0; continue; }
    const result = await Model.collection.bulkWrite(docs[key].map((doc) => ({ updateOne: { filter: { _id: doc._id }, update: { $setOnInsert: doc }, upsert: true } })));
    inserted[key] = result.upsertedCount;
  }
  const counts = Object.fromEntries(Object.entries(docs).map(([key, values]) => [key, values.length]));
  await manifests.updateOne({ _id: DATASET }, { $set: { status: 'complete', completedAt: new Date(), counts } });
  console.log(JSON.stringify({ dataset: DATASET, simulated: true, inserted, counts }));
}

seed().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
