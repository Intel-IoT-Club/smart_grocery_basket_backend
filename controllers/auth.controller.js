const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');

const handleRegister = asyncHandler(async (req, res) => {
    const user = await authService.registerUser(req.body);
    res.status(201).json({ success: true, data: user });
});

const handleLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { user, token } = await authService.loginUser(email, password);
    res.status(200).json({ success: true, data: { user, token } });
});

const handleCreateGuestSession = asyncHandler(async (req, res) => {
    const sessionId = await authService.createGuestSession();
    res.status(201).json({ success: true, data: { sessionId } });
});

module.exports = {
    handleRegister,
    handleLogin,
    handleCreateGuestSession,
};