import mongoose from 'mongoose';
import http from 'http';

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function verifyAll() {
  await mongoose.connect('mongodb://127.0.0.1:27017/devask');
  const db = mongoose.connection.db;

  console.log('=== VERIFICATION TEST SUITE ===\n');

  // 1. Verify User Count
  const userCount = await db.collection('users').countDocuments();
  console.log(`[1] Total Users in DB: ${userCount} (Target: 30)`);
  if (userCount !== 30) {
    throw new Error(`Expected 30 users, found ${userCount}`);
  }
  console.log('    ✓ Users collection count is exactly 30 (18 original + 12 enrichment).\n');

  // Dev user
  const devUser = await db.collection('users').findOne({ email: 'developer@example.com' });
  if (!devUser) throw new Error('Dev user not found');
  console.log(`    Logged in dev user: "${devUser.name}" [${devUser._id}]`);

  // 2. Post a thread as Dev User
  console.log('[2] Posting a new thread via POST /api/questions...');
  const postRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/questions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    },
    {
      title: 'Verification Test: Automated Thread ' + Date.now(),
      body: 'Testing Following feed exclusion semantics #test',
      postType: 'discussion',
    }
  );

  console.log(`    Status: ${postRes.status}, Created ID: ${postRes.body?.question?._id}`);
  const createdQuestionId = postRes.body?.question?._id;
  if (!createdQuestionId) {
    throw new Error('Failed to create test question');
  }
  console.log('    ✓ Post created successfully (frontend prepends this optimistically).\n');

  await sleep(200);

  // 3. Query Following Feed (GET /api/questions?feed=following)
  console.log('[3] Fetching Following feed (GET /api/questions?feed=following)...');
  const followingRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/questions?feed=following&limit=20',
    method: 'GET',
  });

  const followingPosts = followingRes.body?.questions || [];
  const ownPostInFollowing = followingPosts.find((q) => q._id === createdQuestionId);
  const anyOwnPostInFollowing = followingPosts.find(
    (q) => (q.authorId?._id || q.authorId)?.toString() === devUser._id.toString()
  );

  console.log(`    Following posts returned: ${followingPosts.length}`);
  console.log(`    Created post in Following feed: ${Boolean(ownPostInFollowing)}`);
  console.log(`    Any own post in Following feed: ${Boolean(anyOwnPostInFollowing)}`);

  if (ownPostInFollowing || anyOwnPostInFollowing) {
    throw new Error('FAILED: Own post was returned in Following feed!');
  }
  console.log('    ✓ Own post is GONE from Following feed on refresh / refetch.\n');

  await sleep(200);

  // 4. Query Discover Feed (GET /api/questions?feed=all)
  console.log('[4] Fetching Discover feed (GET /api/questions?feed=all)...');
  const discoverRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/questions?feed=all&limit=20',
    method: 'GET',
  });

  const discoverPosts = discoverRes.body?.questions || [];
  const ownPostInDiscover = discoverPosts.find((q) => q._id === createdQuestionId);
  console.log(`    Discover posts returned: ${discoverPosts.length}`);
  console.log(`    Created post in Discover feed: ${Boolean(ownPostInDiscover)}`);
  if (!ownPostInDiscover) {
    throw new Error('FAILED: Own post was NOT found in Discover feed!');
  }
  console.log('    ✓ Discover tab shows global feed INCLUDING own posts.\n');

  await sleep(200);

  // 5. Query User Profile (GET /api/questions?author=myId)
  console.log(`[5] Fetching user profile posts (/questions?author=${devUser._id})...`);
  const profileRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/questions?author=${devUser._id}`,
    method: 'GET',
  });

  const profilePosts = profileRes.body?.questions || [];
  const ownPostInProfile = profilePosts.find((q) => q._id === createdQuestionId);
  console.log(`    Profile posts returned: ${profilePosts.length}`);
  console.log(`    Created post in Profile: ${Boolean(ownPostInProfile)}`);
  if (!ownPostInProfile) {
    throw new Error('FAILED: Own post was NOT found on user profile!');
  }
  console.log('    ✓ User profile (/users/:userId) contains own posts.\n');

  // 6. Verify Followed Users' Posts still show in Following
  console.log('[6] Verifying followed users posts in Following feed...');
  if (followingPosts.length === 0) {
    throw new Error('FAILED: Following feed returned 0 posts, but dev user follows 17 users!');
  }
  const sampleFollowedPost = followingPosts[0];
  console.log(
    `    Sample followed post: "${sampleFollowedPost.title}" by ${sampleFollowedPost.authorId?.name} (@${sampleFollowedPost.authorId?.role})`
  );
  console.log('    ✓ Followed users posts correctly show in Following feed.\n');

  console.log('==============================================');
  console.log('ALL VERIFICATIONS PASSED SUCCESSFULLY!');
  console.log('==============================================');

  await mongoose.disconnect();
}

verifyAll().catch((err) => {
  console.error('[Verification Failed]:', err);
  process.exit(1);
});
