import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 150 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  body: { type: String, required: true },
  tags: [{ type: String, trim: true, lowercase: true }],
  voteScore: { type: Number, default: 0 },
  answerCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  acceptedAnswerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null },
  status: { type: String, enum: ['open', 'closed'], default: 'open' }
}, { timestamps: true });

// Text Index for full-text search with token stemming
questionSchema.index({ title: 'text', body: 'text' }, { weights: { title: 3, body: 1 } });

// Individual Indexes (slug unique index created via { unique: true } on field)
questionSchema.index({ tags: 1 });
questionSchema.index({ authorId: 1 });

// Compound Sort Indexes (Optimized for filtered listing)
questionSchema.index({ status: 1, createdAt: -1 });
questionSchema.index({ status: 1, voteScore: -1 });
questionSchema.index({ status: 1, answerCount: 1 });

const Question = mongoose.model('Question', questionSchema);
export default Question;
