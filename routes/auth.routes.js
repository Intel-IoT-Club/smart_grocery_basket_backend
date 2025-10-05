const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { validateRequiredFields } = require('../middleware');

router.post(
    '/register',
    validateRequiredFields(['name', 'email', 'password']),
    authController.handleRegister
);

router.post(
    '/login',
    validateRequiredFields(['email', 'password']),
    authController.handleLogin
);

// This endpoint is for the frontend to get a persistent guest session ID
router.post('/guest-session', authController.handleCreateGuestSession);

module.exports = router;