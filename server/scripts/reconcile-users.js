import mongoose from 'mongoose';

const MAPPING = [
  { oldEmail: 'aisha.m@example.com', targetEmail: 'aisha.p@example.com' },
  { oldEmail: 'lucas.s@example.com', targetEmail: 'lucas.m@example.com' },
  { oldEmail: 'devon.m@example.com', targetEmail: 'devlin.f@example.com' },
  { oldEmail: 'fatima.z@example.com', targetEmail: 'zoe.w@example.com' },
  { oldEmail: 'viktor.o@example.com', targetEmail: 'olivia.b@example.com' },
  { oldEmail: 'camila.r@example.com', targetEmail: 'alex.r@example.com' },
  { oldEmail: 'tariq.h@example.com', targetEmail: 'tariq.m@example.com' },
  { oldEmail: 'nadia.b@example.com', targetEmail: 'nina.k@example.com' },
  { oldEmail: 'mateo.r@example.com', targetEmail: 'mateo.s@example.com' },
  { oldEmail: 'siddharth.n@example.com', targetEmail: 'sarah.j@example.com' },
];

async function reconcileUsers() {
  await mongoose.connect('mongodb://127.0.0.1:27017/devask');
  const db = mongoose.connection.db;

  const initialCount = await db.collection('users').countDocuments();
  console.log(`[Reconcile] Initial user count: ${initialCount}`);

  for (const { oldEmail, targetEmail } of MAPPING) {
    const oldUser = await db.collection('users').findOne({ email: oldEmail });
    const targetUser = await db.collection('users').findOne({ email: targetEmail });

    if (!oldUser) {
      console.log(`[Reconcile] Old user not found: ${oldEmail}`);
      continue;
    }
    if (!targetUser) {
      console.error(`[Reconcile] Target user not found: ${targetEmail}`);
      continue;
    }

    const oldId = oldUser._id;
    const targetId = targetUser._id;

    console.log(`\nRe-pointing: "${oldUser.name}" (${oldEmail}) [${oldId}] -> "${targetUser.name}" (${targetEmail}) [${targetId}]`);

    // 1. Questions & Answers & Comments
    const qRes = await db.collection('questions').updateMany({ authorId: oldId }, { $set: { authorId: targetId } });
    const aRes = await db.collection('answers').updateMany({ authorId: oldId }, { $set: { authorId: targetId } });
    const cRes = await db.collection('comments').updateMany({ authorId: oldId }, { $set: { authorId: targetId } });
    console.log(` - Questions: ${qRes.modifiedCount}, Answers: ${aRes.modifiedCount}, Comments: ${cRes.modifiedCount}`);

    // 2. Bookmarks (unique compound index { userId, questionId })
    const oldBookmarks = await db.collection('bookmarks').find({ userId: oldId }).toArray();
    for (const b of oldBookmarks) {
      const exists = await db.collection('bookmarks').findOne({ userId: targetId, questionId: b.questionId });
      if (exists) {
        await db.collection('bookmarks').deleteOne({ _id: b._id });
      } else {
        await db.collection('bookmarks').updateOne({ _id: b._id }, { $set: { userId: targetId } });
      }
    }
    console.log(` - Processed ${oldBookmarks.length} bookmarks`);

    // 3. Reposts (unique compound index { userId, questionId })
    const oldReposts = await db.collection('reposts').find({ userId: oldId }).toArray();
    for (const r of oldReposts) {
      const exists = await db.collection('reposts').findOne({ userId: targetId, questionId: r.questionId });
      if (exists) {
        await db.collection('reposts').deleteOne({ _id: r._id });
      } else {
        await db.collection('reposts').updateOne({ _id: r._id }, { $set: { userId: targetId } });
      }
    }
    console.log(` - Processed ${oldReposts.length} reposts`);

    // 4. Votes (unique compound index { userId, targetId, targetType })
    const oldVotes = await db.collection('votes').find({ userId: oldId }).toArray();
    for (const v of oldVotes) {
      const exists = await db.collection('votes').findOne({
        userId: targetId,
        targetId: v.targetId,
        targetType: v.targetType,
      });
      if (exists) {
        await db.collection('votes').deleteOne({ _id: v._id });
      } else {
        await db.collection('votes').updateOne({ _id: v._id }, { $set: { userId: targetId } });
      }
    }
    console.log(` - Processed ${oldVotes.length} votes`);

    // 5. Follows - as Follower (unique compound index { followerId, followeeId })
    const oldFollowsAsFollower = await db.collection('follows').find({ followerId: oldId }).toArray();
    for (const f of oldFollowsAsFollower) {
      if (f.followeeId.equals(targetId)) {
        await db.collection('follows').deleteOne({ _id: f._id });
        continue;
      }
      const exists = await db.collection('follows').findOne({ followerId: targetId, followeeId: f.followeeId });
      if (exists) {
        await db.collection('follows').deleteOne({ _id: f._id });
      } else {
        await db.collection('follows').updateOne({ _id: f._id }, { $set: { followerId: targetId } });
      }
    }

    // Follows - as Followee
    const oldFollowsAsFollowee = await db.collection('follows').find({ followeeId: oldId }).toArray();
    for (const f of oldFollowsAsFollowee) {
      if (f.followerId.equals(targetId)) {
        await db.collection('follows').deleteOne({ _id: f._id });
        continue;
      }
      const exists = await db.collection('follows').findOne({ followerId: f.followerId, followeeId: targetId });
      if (exists) {
        await db.collection('follows').deleteOne({ _id: f._id });
      } else {
        await db.collection('follows').updateOne({ _id: f._id }, { $set: { followeeId: targetId } });
      }
    }
    console.log(` - Processed follows: ${oldFollowsAsFollower.length} as follower, ${oldFollowsAsFollowee.length} as followee`);

    // 6. Notifications
    await db.collection('notifications').updateMany({ recipient: oldId }, { $set: { recipient: targetId } });
    await db.collection('notifications').updateMany({ sender: oldId }, { $set: { sender: targetId } });

    // 7. Delete the old user document
    await db.collection('users').deleteOne({ _id: oldId });
    console.log(` - Deleted old user document [${oldId}]`);
  }

  const finalCount = await db.collection('users').countDocuments();
  console.log(`\n==============================================`);
  console.log(`[Reconcile Complete] Final User Count: ${finalCount}`);
  console.log(`==============================================`);

  // Verify list of 30 users
  const remainingUsers = await db.collection('users').find({}).sort({ email: 1 }).toArray();
  remainingUsers.forEach((u, i) => {
    console.log(`${(i + 1).toString().padStart(2)}. [${u._id}] ${u.email.padEnd(30)} "${u.name}"`);
  });

  // Verify dev user follows graph
  const devUser = await db.collection('users').findOne({ email: 'developer@example.com' });
  const follows = await db.collection('follows').find({ followerId: devUser._id }).toArray();
  console.log(`\nDev User follows count: ${follows.length}`);

  // Test feed query for followed users
  const followedUserIds = follows.map((f) => f.followeeId).filter((id) => !id.equals(devUser._id));
  const followedPostsCount = await db.collection('questions').countDocuments({
    authorId: { $in: followedUserIds, $ne: devUser._id },
  });
  console.log(`Followed users posts count (excluding own posts): ${followedPostsCount}`);

  await mongoose.disconnect();
}

reconcileUsers().catch(console.error);
