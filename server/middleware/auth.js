import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'replace-with-strong-random-secret') {
    throw new Error('JWT_SECRET environment variable must be set before starting or signing JWTs.');
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function resolveUserFromToken(token) {
  const decoded = jwt.verify(token, getJwtSecret());
  return User.findById(decoded.userId).select('-__v');
}

/**
 * Attaches req.user if a valid Bearer JWT is supplied; otherwise sets req.user = null.
 * Rejects malformed/expired tokens with 401 and suspended accounts with 403.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const user = await resolveUserFromToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists. Please sign in again.' });
    }
    if (user.isSuspended) {
      return res.status(403).json({
        error: user.suspendedReason
          ? `Account suspended: ${user.suspendedReason}`
          : 'Account suspended. Contact an administrator.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
  }
};

/**
 * Requires a valid authenticated user via Bearer JWT.
 */
export const requireAuth = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    const user = await resolveUserFromToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Account not found. Please sign in again.' });
    }
    if (user.isSuspended) {
      return res.status(403).json({
        error: user.suspendedReason
          ? `Account suspended: ${user.suspendedReason}`
          : 'Account suspended. Contact an administrator.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
  }
};

/**
 * Requires an authenticated user with role === 'admin'.
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin privileges required' });
  }
  next();
};
