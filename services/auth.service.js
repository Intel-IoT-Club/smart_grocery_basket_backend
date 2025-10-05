const User = require('../models/User');
const Session = require('../models/Session');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Creates a new user account.
 * @param {object} userData - Name, email, and password.
 * @returns {Promise<Document>} The newly created user document.
 */
const registerUser = async (userData) => {
    const { email } = userData;
    if (await User.findOne({ email })) {
        const error = new Error('A user with this email already exists.');
        error.status = 409;
        throw error;
    }
    return await User.create(userData);
};

/**
 * Logs in a user and returns a JWT.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise<object>} An object containing the user and token.
 */
const loginUser = async (email, password) => {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
        const error = new Error('Invalid credentials.');
        error.status = 401;
        throw error;
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        const error = new Error('Invalid credentials.');
        error.status = 401;
        throw error;
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });
    user.password = undefined; // Remove password from the returned object
    return { user, token };
};

/**
 * Creates a new guest session.
 * @returns {Promise<string>} The ID of the newly created session.
 */
const createGuestSession = async () => {
    const session = await Session.create({});
    return session._id;
};

module.exports = {
    registerUser,
    loginUser,
    createGuestSession,
};