const user = db.users.findOne({ email: 'developer@example.com' });
print('USER: ' + JSON.stringify({ _id: user._id, name: user.name, rep: user.reputation }));

const questions = db.questions.find({ authorId: user._id }).toArray();
print('\nQUESTIONS AUTHORED BY DEMO USER:');
questions.forEach(q => print('- [' + q._id + '] "' + q.title + '": score=' + q.voteScore + ', acceptedAnswerId=' + q.acceptedAnswerId));

const answers = db.answers.find({ authorId: user._id }).toArray();
print('\nANSWERS AUTHORED BY DEMO USER:');
answers.forEach(a => print('- [' + a._id + '] on question ' + a.questionId + ': score=' + a.voteScore + ', isAccepted=' + a.isAccepted));

const qIds = questions.map(q => q._id);
const aIds = answers.map(a => a._id);
const votes = db.votes.find({ targetId: { $in: qIds.concat(aIds) } }).toArray();
print('\nVOTES RECEIVED (Total: ' + votes.length + '):');
votes.forEach(v => print('- ' + v.targetType + ' ' + v.targetId + ' value=' + v.value));

const notifs = db.notifications.find({ userId: user._id }).toArray();
print('\nNOTIFICATIONS:');
notifs.forEach(n => print('- [' + n.type + '] ' + n.message));
