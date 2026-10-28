import mongoose from 'mongoose';

const flagSchema = new mongoose.Schema({
  targetType: { type: String, enum: ['Question', 'Answer'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true, enum: ['spam', 'harassment', 'inappropriate', 'duplicate', 'other'] },
  details: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'resolved', 'dismissed'], default: 'pending' }
}, { timestamps: true });

// Indexes
flagSchema.index({ status: 1 });
flagSchema.index({ targetId: 1 });

const Flag = mongoose.model('Flag', flagSchema);
export default Flag;
