const baseUrl = 'http://127.0.0.1:5000/api';

async function testApi() {
  console.log('--- 1. Testing GET /api/questions?feed=following ---');
  const res1 = await fetch(`${baseUrl}/questions?feed=following&limit=6`);
  const data1 = await res1.json();
  console.log('HTTP Status:', res1.status);
  console.log('Returned posts count:', data1.questions?.length);
  console.log('Sample posts with mixed media:');
  data1.questions?.forEach((q, i) => {
    console.log(`  [${i + 1}] Title: ${q.title.substring(0, 42)}... | Type: ${q.postType} | Media: ${q.mediaType} | Bookmarked: ${q.isBookmarked} | Community: ${q.communityId?.name || 'none'}`);
  });

  const firstPostId = data1.questions[0]._id;

  console.log('\n--- 2. Testing POST /api/questions/:id/bookmark ---');
  const resBm1 = await fetch(`${baseUrl}/questions/${firstPostId}/bookmark`, { method: 'POST' });
  const dataBm1 = await resBm1.json();
  console.log('Bookmark POST status:', resBm1.status, dataBm1);

  console.log('\n--- 3. Testing DELETE /api/questions/:id/bookmark ---');
  const resBm2 = await fetch(`${baseUrl}/questions/${firstPostId}/bookmark`, { method: 'DELETE' });
  const dataBm2 = await resBm2.json();
  console.log('Bookmark DELETE status:', resBm2.status, dataBm2);

  console.log('\n--- 4. Testing Cursor Pagination & Trending Sort ---');
  const resCursor = await fetch(`${baseUrl}/questions?sort=trending&limit=4`);
  const dataCursor = await resCursor.json();
  console.log('Trending posts:', dataCursor.questions.map((q) => ({ title: q.title.substring(0, 35), voteScore: q.voteScore, mediaType: q.mediaType })));
  console.log('Next Cursor:', dataCursor.pagination.cursor);

  console.log('\n--- 5. Testing Code Media Filter ---');
  const resCode = await fetch(`${baseUrl}/questions?mediaType=code`);
  const dataCode = await resCode.json();
  console.log('Code posts count:', dataCode.questions.length);
  dataCode.questions.forEach((q) => console.log(`  - ${q.title} (lang: ${q.codeLanguage})`));

  console.log('\n--- 6. Testing Poll Media Filter ---');
  const resPoll = await fetch(`${baseUrl}/questions?mediaType=poll`);
  const dataPoll = await resPoll.json();
  console.log('Poll posts count:', dataPoll.questions.length);
  dataPoll.questions.forEach((q) => console.log(`  - ${q.title} (options: ${q.pollOptions.map((o) => `${o.text} [${o.votes}]`).join(', ')})`));
}

testApi();
