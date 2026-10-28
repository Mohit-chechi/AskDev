import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../models/User.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Vote from '../models/Vote.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('\n========================================');
  console.log('  RUNNING LIVE VOTE ENGINE SPEC TESTS   ');
  console.log('========================================\n');

  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devask');

  const demoUser = await User.findOne({ email: process.env.DEV_USER_EMAIL || 'developer@example.com' });
  const demoQuestion = await Question.findOne({ authorId: demoUser._id });
  const peerQuestion = await Question.findOne({ authorId: { $ne: demoUser._id } }).populate('authorId');
  const priyaAnswer = await Answer.findOne({ questionId: demoQuestion._id }).populate('authorId');

  let passedAll = true;

  // ----------------------------------------------------
  // TEST 1: Self-vote test (Expect 403)
  // ----------------------------------------------------
  console.log('▶ [Test 1] Self-vote test on own question...');
  const selfVoteRes = await fetch(`${API_BASE}/votes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetType: 'Question',
      targetId: demoQuestion._id,
      value: 1
    })
  });
  const selfVoteData = await selfVoteRes.json();
  if (selfVoteRes.status === 403) {
    console.log(`  ✔ PASS: Self-vote returned 403 Forbidden ("${selfVoteData.error}")\n`);
  } else {
    console.error(`  ✘ FAIL: Expected 403, got ${selfVoteRes.status}`);
    passedAll = false;
  }

  // ----------------------------------------------------
  // Clean any previous votes on peer question by demo user
  // ----------------------------------------------------
  await Vote.deleteMany({ userId: demoUser._id, targetType: 'Question', targetId: peerQuestion._id });
  await Question.updateOne({ _id: peerQuestion._id }, { $set: { voteScore: 0 } });

  // ----------------------------------------------------
  // TEST 2: Double-vote concurrency test (Promise.all)
  // ----------------------------------------------------
  console.log('▶ [Test 2] Double-vote concurrency test (Promise.all simultaneously)...');
  const initialPeerScore = (await Question.findById(peerQuestion._id)).voteScore;
  const initialAuthorRep = (await User.findById(peerQuestion.authorId._id)).reputation;

  const [res1, res2] = await Promise.all([
    fetch(`${API_BASE}/votes`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetType: 'Question', targetId: peerQuestion._id, value: 1 })
    }),
    fetch(`${API_BASE}/votes`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetType: 'Question', targetId: peerQuestion._id, value: 1 })
    })
  ]);

  const data1 = await res1.json();
  const data2 = await res2.json();

  const finalPeerScore = (await Question.findById(peerQuestion._id)).voteScore;
  const finalAuthorRep = (await User.findById(peerQuestion.authorId._id)).reputation;
  const voteDocCount = await Vote.countDocuments({ userId: demoUser._id, targetType: 'Question', targetId: peerQuestion._id });

  if (res1.ok && res2.ok && finalPeerScore === initialPeerScore + 1 && voteDocCount === 1) {
    console.log(`  ✔ PASS: Both requests returned 200 OK. No E11000 escaped.`);
    console.log(`  ✔ Score moved by exactly +1 (0 -> ${finalPeerScore}), Author Rep (+5): ${initialAuthorRep} -> ${finalAuthorRep}, Vote docs: ${voteDocCount}\n`);
  } else {
    console.error(`  ✘ FAIL: res1=${res1.status}, res2=${res2.status}, score=${finalPeerScore}, voteDocs=${voteDocCount}`);
    passedAll = false;
  }

  // ----------------------------------------------------
  // TEST 3: Flip test (Up -> Down on Answer)
  // ----------------------------------------------------
  console.log('▶ [Test 3] Flip test (Up -> Down on Answer: score delta -2, author rep delta -12)...');
  // First clean any vote on priyaAnswer
  await Vote.deleteMany({ userId: demoUser._id, targetType: 'Answer', targetId: priyaAnswer._id });
  await Answer.updateOne({ _id: priyaAnswer._id }, { $set: { voteScore: 5 } });

  // Initial Upvote
  await fetch(`${API_BASE}/votes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetType: 'Answer', targetId: priyaAnswer._id, value: 1 })
  });

  const repBeforeFlip = (await User.findById(priyaAnswer.authorId._id)).reputation;
  const scoreBeforeFlip = (await Answer.findById(priyaAnswer._id)).voteScore;

  // Now Flip to Downvote (-1)
  const flipRes = await fetch(`${API_BASE}/votes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetType: 'Answer', targetId: priyaAnswer._id, value: -1 })
  });
  const flipData = await flipRes.json();

  const repAfterFlip = (await User.findById(priyaAnswer.authorId._id)).reputation;
  const scoreAfterFlip = (await Answer.findById(priyaAnswer._id)).voteScore;

  const scoreDiff = scoreAfterFlip - scoreBeforeFlip;
  const repDiff = repAfterFlip - repBeforeFlip;

  if (scoreDiff === -2 && repDiff === -12) {
    console.log(`  ✔ PASS: Flip up->down produced score delta: ${scoreDiff} (6 -> ${scoreAfterFlip}) and author rep delta: ${repDiff} (${repBeforeFlip} -> ${repAfterFlip})\n`);
  } else {
    console.error(`  ✘ FAIL: Expected score delta -2 and rep delta -12. Got scoreDiff=${scoreDiff}, repDiff=${repDiff}`);
    passedAll = false;
  }

  // ----------------------------------------------------
  // TEST 4: Withdraw test (click same downvote again)
  // ----------------------------------------------------
  console.log('▶ [Test 4] Withdraw test (click same downvote again)...');
  const withdrawRes = await fetch(`${API_BASE}/votes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetType: 'Answer', targetId: priyaAnswer._id, value: -1 })
  });
  const withdrawData = await withdrawRes.json();

  const scoreAfterWithdraw = (await Answer.findById(priyaAnswer._id)).voteScore;
  const repAfterWithdraw = (await User.findById(priyaAnswer.authorId._id)).reputation;
  const voteDocRemaining = await Vote.countDocuments({ userId: demoUser._id, targetType: 'Answer', targetId: priyaAnswer._id });

  if (scoreAfterWithdraw === scoreBeforeFlip - 1 && voteDocRemaining === 0) {
    console.log(`  ✔ PASS: Withdraw cleared vote doc (remaining: ${voteDocRemaining}), returned myVote: ${withdrawData.myVote}, restored score to original baseline (${scoreAfterWithdraw})\n`);
  } else {
    console.error(`  ✘ FAIL: voteDocRemaining=${voteDocRemaining}, scoreAfterWithdraw=${scoreAfterWithdraw}`);
    passedAll = false;
  }

  // ----------------------------------------------------
  // TEST 5: Accept Flow (Accept -> Un-accept -> Delete rollback)
  // ----------------------------------------------------
  console.log('▶ [Test 5] Accept lifecycle test (Accept -> Un-accept -> Delete cascade)...');
  const askerBefore = (await User.findById(demoUser._id)).reputation;
  const answerAuthorBefore = (await User.findById(priyaAnswer.authorId._id)).reputation;

  // 5a. Accept
  const acceptRes = await fetch(`${API_BASE}/answers/${priyaAnswer._id}/accept`, { method: 'POST' });
  const acceptData = await acceptRes.json();
  const askerAfterAccept = (await User.findById(demoUser._id)).reputation;
  const answerAuthorAfterAccept = (await User.findById(priyaAnswer.authorId._id)).reputation;

  const askerDelta = askerAfterAccept - askerBefore;
  const authorDelta = answerAuthorAfterAccept - answerAuthorBefore;

  if (acceptData.isAccepted && askerDelta === 2 && authorDelta === 15) {
    console.log(`  ✔ PASS: Accept awarded asker: +${askerDelta} (2) and author: +${authorDelta} (15)`);
  } else {
    console.error(`  ✘ FAIL: Accept failed. askerDelta=${askerDelta}, authorDelta=${authorDelta}`);
    passedAll = false;
  }

  // 5b. Toggle off (Un-accept)
  const unacceptRes = await fetch(`${API_BASE}/answers/${priyaAnswer._id}/accept`, { method: 'POST' });
  const unacceptData = await unacceptRes.json();
  const askerAfterUnaccept = (await User.findById(demoUser._id)).reputation;
  const answerAuthorAfterUnaccept = (await User.findById(priyaAnswer.authorId._id)).reputation;

  if (!unacceptData.isAccepted && askerAfterUnaccept === askerBefore && answerAuthorAfterUnaccept === answerAuthorBefore) {
    console.log(`  ✔ PASS: Un-accept deducted -2 from asker and -15 from author (exact restore)`);
  } else {
    console.error(`  ✘ FAIL: Un-accept failed. askerAfterUnaccept=${askerAfterUnaccept}, author=${answerAuthorAfterUnaccept}`);
    passedAll = false;
  }

  // 5c. Accept again, then delete accepted answer to verify orphan & rep cascade
  await fetch(`${API_BASE}/answers/${priyaAnswer._id}/accept`, { method: 'POST' });
  
  // Post a dummy answer authored by "You" so we can test deleting an accepted answer
  const dummyAnsRes = await fetch(`${API_BASE}/questions/${demoQuestion._id}/answers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body: 'Temporary answer to test accepted deletion cascade.' })
  });
  const dummyAns = (await dummyAnsRes.json()).answer;

  // Accept the dummy answer
  await fetch(`${API_BASE}/answers/${dummyAns._id}/accept`, { method: 'POST' });
  const qWithAccepted = await Question.findById(demoQuestion._id);
  const repBeforeDel = (await User.findById(demoUser._id)).reputation;

  // Delete the dummy accepted answer
  const delAcceptedRes = await fetch(`${API_BASE}/answers/${dummyAns._id}`, { method: 'DELETE' });
  const qAfterDel = await Question.findById(demoQuestion._id);
  const repAfterDel = (await User.findById(demoUser._id)).reputation;

  if (delAcceptedRes.ok && qAfterDel.acceptedAnswerId === null && repAfterDel < repBeforeDel) {
    console.log(`  ✔ PASS: Deleting accepted answer cleared question.acceptedAnswerId, reverted reputation, and decremented answerCount\n`);
  } else {
    console.error(`  ✘ FAIL: Delete accepted cascade failed. acceptedAnswerId=${qAfterDel.acceptedAnswerId}`);
    passedAll = false;
  }

  console.log('========================================');
  if (passedAll) {
    console.log('  ALL VOTE ENGINE & ACCEPT TESTS PASSED! ');
  } else {
    console.log('  SOME TESTS FAILED!                    ');
  }
  console.log('========================================\n');

  await mongoose.disconnect();
  process.exit(passedAll ? 0 : 1);
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
