import User from '../models/User.js';

export const devAuth = async (req, res, next) => {
  try {
    const email = process.env.DEV_USER_EMAIL || 'developer@example.com';
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(500).json({
        error: 'Demo user not found. Please run "npm run seed" in the server directory to seed database users.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('[devAuth] Error resolving user:', error);
    res.status(500).json({ error: 'Internal server error in devAuth middleware' });
  }
};
