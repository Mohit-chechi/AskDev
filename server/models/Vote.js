import mongoose from 'mongoose';

const voteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['Question', 'Answer'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
  value: { type: Number, required: true, enum: [1, -1] }
}, { timestamps: true });

// Unique compound index: One user can vote at most once per question/answer
voteSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

const Vote = mongoose.model('Vote', voteSchema);
export default Vote;
