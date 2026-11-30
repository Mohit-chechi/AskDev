import mongoose from 'mongoose';

const repostSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Compound Unique Index: prevents duplicate reposts per user
repostSchema.index({ userId: 1, questionId: 1 }, { unique: true });

const Repost = mongoose.model('Repost', repostSchema);
export default Repost;
