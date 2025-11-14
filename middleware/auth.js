const {
  verifyAccessToken,
  verifyRefreshToken,
  extractTokenFromHeader,
} = require('../utils/auth');

/**
 * Authentication middleware to verify JWT token
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'No authorization token provided',
      });
    }

    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Invalid authorization header format',
      });
    }

    try {
      const decoded = verifyAccessToken(token);
      req.user = decoded;
      next();
    } catch (error) {
      if (error.message === 'Access token has expired') {
        return res.status(401).json({
          success: false,
          error: 'Token expired',
          code: 'TOKEN_EXPIRED',
        });
      }

      return res.status(401).json({
        success: false,
        error: error.message || 'Token verification failed',
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Authentication error',
    });
  }
};

/**
 * Refresh token middleware
 */
const authenticateRefresh = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'No refresh token provided',
      });
    }

    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Invalid authorization header format',
      });
    }

    try {
      const decoded = verifyRefreshToken(token);
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: error.message || 'Refresh token verification failed',
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Token verification error',
    });
  }
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader) {
      const token = extractTokenFromHeader(authHeader);
      if (token) {
        try {
          const decoded = verifyAccessToken(token);
          req.user = decoded;
        } catch (error) {
          console.warn('Invalid optional token:', error.message);
        }
      }
    }

    next();
  } catch (error) {
    next();
  }
};

/**
 * Admin authorization middleware
 */
const authorize = (roles = ['admin']) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
    }

    next();
  };
};

/**
 * Rate limiting middleware for auth endpoints
 */
const authRateLimit = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 5;

  if (!global.authAttempts) {
    global.authAttempts = {};
  }

  if (!global.authAttempts[ip]) {
    global.authAttempts[ip] = [];
  }

  global.authAttempts[ip] = global.authAttempts[ip].filter(
    time => now - time < windowMs
  );

  if (global.authAttempts[ip].length >= maxAttempts) {
    return res.status(429).json({
      success: false,
      error: 'Too many authentication attempts. Please try again later.',
    });
  }

  global.authAttempts[ip].push(now);
  next();
};

module.exports = {
  authenticate,
  authenticateRefresh,
  optionalAuth,
  authorize,
  authRateLimit,
};
