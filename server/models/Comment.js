import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  targetType: { type: String, enum: ['Question', 'Answer'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, maxlength: 600 }
}, { timestamps: true });

// Indexes
commentSchema.index({ targetId: 1, targetType: 1 });
commentSchema.index({ authorId: 1 });

const Comment = mongoose.model('Comment', commentSchema);
export default Comment;
