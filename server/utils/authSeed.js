import bcrypt from 'bcryptjs';
import User from '../models/User.js';

/**
 * Non-destructively assigns a bcrypt password hash to legacy/seeded users
 * when local demo auth initialization is explicitly enabled.
 */
export async function ensureSeededPasswords() {
  if (process.env.NODE_ENV === 'production' || process.env.ENABLE_DEMO_AUTH !== 'true') {
    return;
  }

  const defaultPassword = process.env.DEMO_SEED_PASSWORD || 'Demo@1234';
  const usersWithoutPassword = await User.find({
    $or: [{ passwordHash: { $exists: false } }, { passwordHash: '' }, { passwordHash: null }],
  }).select('_id');

  if (usersWithoutPassword.length === 0) return;

  const hash = await bcrypt.hash(defaultPassword, 10);
  const ids = usersWithoutPassword.map((u) => u._id);
  await User.updateMany({ _id: { $in: ids } }, { $set: { passwordHash: hash } });
  console.log(`[Auth] Initialized password hashes for ${ids.length} existing seeded users.`);
}
