import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false, default: '' },
  avatarUrl: { type: String, default: '' },
  bio: { type: String, default: '', maxlength: 300 },
  role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
  reputation: { type: Number, default: 1 },
  isSuspended: { type: Boolean, default: false },
  suspendedReason: { type: String, default: '', maxlength: 300 }
}, { timestamps: true });

// email unique index is created via { unique: true } in the field definition

const User = mongoose.model('User', userSchema);
export default User;
