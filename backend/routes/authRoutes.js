const express = require('express');
const router = express.Router();

const {
    registerUser,
    loginUser,
    googleLogin,
    getGoogleConfig,
    sendResetOtp,
    resetPassword
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// User Registration
router.post('/register', registerUser);

// User Login
router.post('/login', loginUser);

// Google OAuth Config
router.get('/google-config', getGoogleConfig);

// Google OAuth Login
router.post('/google', googleLogin);

// Send Forgot Password OTP
router.post('/forgot-password/send-otp', sendResetOtp);

// Verify OTP and Reset Password
router.post('/forgot-password/reset', resetPassword);

// Verify Login Token
router.get('/me', protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: 'User authenticated successfully!',
        user: req.user
    });
});

module.exports = router;