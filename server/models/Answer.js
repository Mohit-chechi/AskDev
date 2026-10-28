import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true },
  voteScore: { type: Number, default: 0 },
  isAccepted: { type: Boolean, default: false }
}, { timestamps: true });

// Indexes
answerSchema.index({ questionId: 1 });
answerSchema.index({ authorId: 1 });
answerSchema.index({ voteScore: -1 });

const Answer = mongoose.model('Answer', answerSchema);
export default Answer;
