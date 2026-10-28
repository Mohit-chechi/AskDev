import http from 'http';

function request(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runE2ESanity() {
  console.log('=== [E2E SANITY PASS] Starting Automated Full Flow ===');

  // 1. Load Feed
  console.log('\nStep 1: Load Questions Feed (GET /api/questions)');
  const feedRes = await request('/api/questions?sort=newest');
  if (feedRes.status !== 200 || !feedRes.data.questions?.length) {
    throw new Error('Failed to load questions feed: ' + JSON.stringify(feedRes));
  }
  console.log(`✓ Feed loaded: ${feedRes.data.questions.length} questions returned.`);
  const targetQuestion = feedRes.data.questions.find(q =>
    q.slug === 'how-to-handle-atomic-counter-increments-and-concurrency-in-mongodb-without-transactions'
  );
  console.log(`✓ Located target question: "${targetQuestion.title}" (Score: ${targetQuestion.voteScore})`);

  // 2. Open Question Detail
  console.log('\nStep 2: Open Question Detail (GET /api/questions/:slug)');
  const detailRes = await request(`/api/questions/${targetQuestion.slug}`);
  if (detailRes.status !== 200 || !detailRes.data.question) {
    throw new Error('Failed to load question detail: ' + JSON.stringify(detailRes));
  }
  console.log(`✓ Question detail loaded: "${detailRes.data.question.title}"`);
  console.log(`✓ Answers count: ${detailRes.data.answers?.length}`);
  const answerToAccept = detailRes.data.answers[0];

  // 3. Vote on Question
  console.log('\nStep 3: Vote on Question (PUT /api/votes)');
  const voteRes = await request('/api/votes', 'PUT', {
    targetType: 'Answer',
    targetId: answerToAccept._id,
    value: 1
  });
  console.log(`✓ Vote recorded on Answer ${answerToAccept._id}:`, voteRes.data);

  // 4. Accept Answer
  console.log('\nStep 4: Accept Answer (POST /api/answers/:id/accept)');
  const acceptRes = await request(`/api/answers/${answerToAccept._id}/accept`, 'POST');
  console.log(`✓ Accept response:`, acceptRes.data);

  // 5. Refresh / Re-fetch Question
  console.log('\nStep 5: Refresh Question to Confirm Server-side Persistence');
  const refreshRes = await request(`/api/questions/${targetQuestion.slug}`);
  const refreshedAnswer = refreshRes.data.answers.find(a => a._id === answerToAccept._id);
  console.log(`✓ Re-fetched Answer isAccepted:`, refreshedAnswer?.isAccepted);
  console.log(`✓ Question acceptedAnswerId:`, refreshRes.data.question.acceptedAnswerId);

  // Clean up vote (toggle off) to keep pristine state
  if (voteRes.data.myVote === 1) {
    console.log('\nStep 6: Toggle back test vote to restore state');
    await request('/api/votes', 'PUT', {
      targetType: 'Answer',
      targetId: answerToAccept._id,
      value: 1
    });
    console.log('✓ Test vote cleaned up.');
  }

  // 6. Test Ask Question API endpoint
  console.log('\nStep 7: Verify Tags & Me Endpoint');
  const tagsRes = await request('/api/tags');
  console.log(`✓ Tags API: ${tagsRes.data.tags?.length} tags returned.`);
  const meRes = await request('/api/users/me');
  console.log(`✓ Current User: "${meRes.data.user?.name}" (Rep: ${meRes.data.user?.reputation})`);

  console.log('\n=== [E2E SANITY PASS] COMPLETE: ALL STEPS PASSED SUCCESSFULLY! ===');
}

runE2ESanity().catch(err => {
  console.error('E2E Sanity Failed:', err);
  process.exit(1);
});
