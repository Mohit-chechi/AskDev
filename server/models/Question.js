import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    body: { type: String, required: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    voteScore: { type: Number, default: 0 },
    answerCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    acceptedAnswerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },

    // Reddit-style Feed Extensions (Backward compatible)
    postType: {
      type: String,
      enum: ['question', 'showdev', 'devtea', 'discussion', 'news', 'poll', 'code', 'media'],
      default: 'question',
    },
    mediaType: {
      type: String,
      enum: ['none', 'image', 'video', 'gif', 'code', 'poll', 'doc'],
      default: 'none',
    },
    mediaUrl: { type: String, default: '' },
    codeSnippet: { type: String, default: '' },
    codeLanguage: { type: String, default: '' },
    pollOptions: [
      {
        text: { type: String, required: true },
        votes: { type: Number, default: 0 },
      },
    ],
    votedBy: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        optionIndex: { type: Number, default: 0 },
      },
    ],
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      default: null,
    },
  },
  { timestamps: true }
);

// Text Index for full-text search with token stemming
questionSchema.index({ title: 'text', body: 'text' }, { weights: { title: 3, body: 1 } });

// Individual Indexes
questionSchema.index({ tags: 1 });
questionSchema.index({ authorId: 1 });
questionSchema.index({ postType: 1 });
questionSchema.index({ mediaType: 1 });
questionSchema.index({ communityId: 1 });

// Compound Sort Indexes (Optimized for feed queries)
questionSchema.index({ status: 1, createdAt: -1 });
questionSchema.index({ status: 1, voteScore: -1 });
questionSchema.index({ status: 1, answerCount: 1 });
questionSchema.index({ postType: 1, createdAt: -1 });
questionSchema.index({ communityId: 1, createdAt: -1 });

const Question = mongoose.model('Question', questionSchema);
export default Question;
