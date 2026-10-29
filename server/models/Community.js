import mongoose from 'mongoose';

const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 21,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    topics: [
      {
        type: String,
        trim: true,
      },
    ],
    type: {
      type: String,
      enum: ['public', 'restricted', 'private'],
      default: 'public',
    },
    isMature: {
      type: Boolean,
      default: false,
    },
    baseColor: {
      type: String,
      default: '#eab308',
    },
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    admins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    membersCount: {
      type: Number,
      default: 1,
    },
    onlineCount: {
      type: Number,
      default: 1,
    },
    weeklyVisitors: {
      type: Number,
      default: 1,
    },
    weeklyContributors: {
      type: Number,
      default: 1,
    },
    rules: {
      type: [String],
      default: [
        'Be kind, assume good intent',
        'No self-promo without context',
        'Code > opinions — show, don’t tell',
      ],
    },
  },
  { timestamps: true }
);

// Indexes
communitySchema.index({ creatorId: 1 });
communitySchema.index({ createdAt: -1 });

const Community = mongoose.model('Community', communitySchema);
export default Community;
