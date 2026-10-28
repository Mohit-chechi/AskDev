import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017/devask');
  const db = mongoose.connection.db;

  const user = await db.collection('users').findOne({ email: 'developer@example.com' });
  console.log('USER:', { _id: user._id.toString(), name: user.name, rep: user.reputation });

  const questions = await db.collection('questions').find({ authorId: user._id }).toArray();
  console.log('\nQUESTIONS AUTHORED BY DEMO USER:');
  for (const q of questions) {
    console.log(`- [${q._id}] "${q.title}": score=${q.voteScore}, acceptedAnswerId=${q.acceptedAnswerId}`);
  }

  const answers = await db.collection('answers').find({ authorId: user._id }).toArray();
  console.log('\nANSWERS AUTHORED BY DEMO USER:');
  for (const a of answers) {
    console.log(`- [${a._id}] on question ${a.questionId}: score=${a.voteScore}, isAccepted=${a.isAccepted}`);
  }

  const qIds = questions.map(q => q._id);
  const aIds = answers.map(a => a._id);
  const votes = await db.collection('votes').find({ targetId: { $in: qIds.concat(aIds) } }).toArray();
  console.log('\nVOTES RECEIVED ON DEMO USER POSTS (Total:', votes.length, '):');
  for (const v of votes) {
    console.log(`- Target: ${v.targetType} ${v.targetId}, Value: ${v.value}, Voter: ${v.userId}`);
  }

  const notifs = await db.collection('notifications').find({ userId: user._id }).toArray();
  console.log('\nNOTIFICATIONS FOR DEMO USER:');
  for (const n of notifs) {
    console.log(`- [${n.type}] ${n.message}`);
  }

  await mongoose.disconnect();
}
check().catch(console.error);
