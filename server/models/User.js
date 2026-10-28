import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  avatarUrl: { type: String, default: '' },
  bio: { type: String, default: '', maxlength: 300 },
  role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
  reputation: { type: Number, default: 1 }
}, { timestamps: true });

// email unique index is created via { unique: true } in the field definition

const User = mongoose.model('User', userSchema);
export default User;
