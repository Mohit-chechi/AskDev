const mongoose = require('mongoose');

async function check() {
  await mongoose.connect('mongodb://localhost:27017/devquery');
  const db = mongoose.connection.db;

  const user = await db.collection('users').findOne({ _id: new mongoose.Types.ObjectId('6ae1ee30f9c4973850b4f560') });
  console.log('Current User Document:', user);

  const questions = await db.collection('questions').find({ authorId: user._id }).toArray();
  console.log('Questions authored by demo user:', questions.map(q => ({ id: q._id.toString(), title: q.title, score: q.voteScore, acceptedAnswerId: q.acceptedAnswerId?.toString() })));

  const answers = await db.collection('answers').find({ authorId: user._id }).toArray();
  console.log('Answers authored by demo user:', answers.map(a => ({ id: a._id.toString(), score: a.voteScore, isAccepted: a.isAccepted })));

  const qIds = questions.map(q => q._id);
  const aIds = answers.map(a => a._id);
  const votesOnDemoPosts = await db.collection('votes').find({ targetId: { $in: qIds.concat(aIds) } }).toArray();
  console.log('Votes received on demo user posts:', votesOnDemoPosts.map(v => ({ targetId: v.targetId.toString(), val: v.value, user: v.userId.toString() })));

  const votesCastByDemo = await db.collection('votes').find({ userId: user._id }).toArray();
  console.log('Votes cast by demo user:', votesCastByDemo.map(v => ({ targetId: v.targetId.toString(), val: v.value })));

  // Notifications received
  const notifs = await db.collection('notifications').find({ userId: user._id }).toArray();
  console.log('Notifications for demo user:', notifs.map(n => ({ type: n.type, message: n.message })));

  await mongoose.disconnect();
}
check().catch(console.error);
