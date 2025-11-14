const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

/**
 * Generates access token
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @param {string} role - User role
 * @returns {string} - Access token
 */
const generateAccessToken = (userId, email, role) => {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_ACCESS_SECRET || 'your-access-secret-key',
    { expiresIn: '15m' }
  );
};

/**
 * Generates refresh token
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @param {string} role - User role
 * @returns {string} - Refresh token
 */
const generateRefreshToken = (userId, email, role) => {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
    { expiresIn: '7d' }
  );
};

/**
 * Generates both access and refresh tokens
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @param {string} role - User role
 * @returns {Object} - Tokens object
 */
const generateTokenPair = (userId, email, role) => {
  return {
    accessToken: generateAccessToken(userId, email, role),
    refreshToken: generateRefreshToken(userId, email, role),
  };
};

/**
 * Generates verification token
 * @returns {string} - Verification token
 */
const generateVerificationToken = () => {
  return jwt.sign(
    { type: 'verification' },
    process.env.JWT_VERIFICATION_SECRET || 'your-verification-secret-key',
    { expiresIn: '24h' }
  );
};

/**
 * Hashes a token for storage
 * @param {string} token - Token to hash
 * @returns {string} - Hashed token
 */
const hashToken = async (token) => {
  return await bcrypt.hash(token, 12);
};

/**
 * Verifies refresh token
 * @param {string} token - Refresh token
 * @returns {Object|null} - Decoded token or null
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key');
  } catch (error) {
    return null;
  }
};

/**
 * Extracts token from Authorization header
 * @param {string} authHeader - Authorization header
 * @returns {string|null} - Token or null
 */
const extractTokenFromHeader = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  generateVerificationToken,
  hashToken,
  verifyRefreshToken,
  extractTokenFromHeader,
};
