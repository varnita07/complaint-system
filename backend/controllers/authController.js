const User = require('../models/User');
const LoginActivity = require('../models/LoginActivity');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/emailService');
const createNotification = require('../utils/createNotification');

// Hash OTP before storing it in MongoDB
const hashOtp = (otp) => {
    return crypto.createHash('sha256').update(otp).digest('hex');
};


// USER REGISTRATION
const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            phone: phone || '',
            role: 'user'
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful!',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Registration Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
};


// USER LOGIN
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // SAVE SUCCESSFUL LOGIN ACTIVITY
        try {
            await LoginActivity.create({
                user: user._id,
                name: user.name,
                email: user.email,
                loggedInAt: new Date()
            });
        } catch (activityError) {
            console.error(
                'Login Activity Save Error:',
                activityError.message
            );
        }

        // SEND WELCOME EMAIL & IN-APP NOTIFICATION ON FIRST SUCCESSFUL LOGIN (non-blocking)
        if (!user.welcomeEmailSent) {
            user.welcomeEmailSent = true;
            user.save().catch(() => {});

            createNotification({
                userId: user._id,
                title: `Welcome to CivicCare, ${user.name}!`,
                message: 'Your account is active. You can submit complaints, track progress, and use Nearby Alerts.',
                type: 'General'
            }).catch(() => {});

            sendEmail({
                to: user.email,
                subject: 'Welcome to CivicCare!',
                text: `Hello ${user.name},\n\nWelcome to CivicCare! Your account is active and ready. You can now submit complaints, track real-time progress, and receive updates.\n\nThank you for helping improve your community!\nCivicCare Team`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 540px; margin: auto; padding: 24px; border: 1px solid #E8DCC8; border-radius: 14px; background-color: #FFFDF9;">
                        <h2 style="color: #355E4B; margin-top: 0;">Welcome to CivicCare, ${user.name}! 🌿</h2>
                        <p style="color: #513B32; line-height: 1.6;">
                            Thank you for logging into <strong>CivicCare</strong> for the first time. Your voice matters, and we are here to help connect your civic concerns with the right authorities.
                        </p>
                        <ul style="color: #513B32; line-height: 1.8;">
                            <li>Submit civic complaints with photos &amp; live GPS location</li>
                            <li>Track complaint status in real time</li>
                            <li>Receive instant notifications on updates</li>
                        </ul>
                        <p style="color: #806D62; font-size: 13px; margin-top: 20px;">
                            Warm regards,<br/>
                            <strong>CivicCare Team</strong>
                        </p>
                    </div>
                `
            }).catch((welcomeEmailError) => {
                console.error(
                    'Welcome Email Error:',
                    welcomeEmailError.message
                );
            });
        }

        // GENERATE JWT TOKEN
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful!',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
};


// SEND FORGOT PASSWORD OTP
const sendResetOtp = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email address is required'
            });
        }

        const user = await User.findOne({ email }).select(
            '+resetPasswordOtp +resetPasswordOtpExpires +resetPasswordOtpAttempts +resetPasswordOtpBlockedUntil'
        );

        const genericMessage =
            'If an account exists with this email, an OTP will be sent shortly.';

        if (!user) {
            return res.status(200).json({
                success: true,
                message: genericMessage
            });
        }

        if (
            user.resetPasswordOtpBlockedUntil &&
            user.resetPasswordOtpBlockedUntil > new Date()
        ) {
            return res.status(429).json({
                success: false,
                message: 'Too many attempts. Please try again after 15 minutes.'
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        user.resetPasswordOtp = hashOtp(otp);
        user.resetPasswordOtpExpires = new Date(Date.now() + 5 * 60 * 1000);
        user.resetPasswordOtpAttempts = 0;
        user.resetPasswordOtpBlockedUntil = undefined;

        await user.save();

        try {
            await sendEmail({
                to: user.email,
                subject: 'CivicCare Password Reset OTP',
                text: `Your CivicCare password reset OTP is ${otp}. It expires in 5 minutes. Do not share this OTP with anyone.`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; border: 1px solid #ddd; border-radius: 12px;">
                        <h2 style="color: #355E4B;">CivicCare Password Reset</h2>
                        <p>Your password reset verification code is:</p>
                        <h1 style="letter-spacing: 8px; color: #355E4B;">${otp}</h1>
                        <p>This OTP expires in <strong>5 minutes</strong>.</p>
                        <p>If you did not request this, please ignore this email.</p>
                        <p style="color: #777;">CivicCare Team</p>
                    </div>
                `
            });
        } catch (emailError) {
            user.resetPasswordOtp = undefined;
            user.resetPasswordOtpExpires = undefined;
            await user.save();

            console.error('OTP Email Error:', emailError.message);

            return res.status(500).json({
                success: false,
                message: 'Unable to send OTP email. Please try again later.',
                detail: emailError.message
            });
        }

        return res.status(200).json({
            success: true,
            message: genericMessage
        });

    } catch (error) {
        console.error('Send OTP Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to process your request.'
        });
    }
};


// VERIFY OTP AND RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const otp = String(req.body.otp || '').trim();
        const newPassword = req.body.newPassword;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Email, OTP and new password are required.'
            });
        }

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid 6-digit OTP.'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long.'
            });
        }

        const user = await User.findOne({ email }).select(
            '+resetPasswordOtp +resetPasswordOtpExpires +resetPasswordOtpAttempts +resetPasswordOtpBlockedUntil'
        );

        if (!user || !user.resetPasswordOtp) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP. Please request a new OTP.'
            });
        }

        if (
            user.resetPasswordOtpBlockedUntil &&
            user.resetPasswordOtpBlockedUntil > new Date()
        ) {
            return res.status(429).json({
                success: false,
                message: 'Too many incorrect attempts. Please try again later.'
            });
        }

        if (
            !user.resetPasswordOtpExpires ||
            user.resetPasswordOtpExpires < new Date()
        ) {
            user.resetPasswordOtp = undefined;
            user.resetPasswordOtpExpires = undefined;
            user.resetPasswordOtpAttempts = 0;
            await user.save();

            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new OTP.'
            });
        }

        const submittedOtpHash = hashOtp(otp);

        if (submittedOtpHash !== user.resetPasswordOtp) {
            user.resetPasswordOtpAttempts =
                (user.resetPasswordOtpAttempts || 0) + 1;

            if (user.resetPasswordOtpAttempts >= 5) {
                user.resetPasswordOtpBlockedUntil =
                    new Date(Date.now() + 15 * 60 * 1000);

                user.resetPasswordOtp = undefined;
                user.resetPasswordOtpExpires = undefined;
            }

            await user.save();

            return res.status(400).json({
                success: false,
                message: 'Incorrect OTP. Please check and try again.'
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        user.resetPasswordOtp = undefined;
        user.resetPasswordOtpExpires = undefined;
        user.resetPasswordOtpAttempts = 0;
        user.resetPasswordOtpBlockedUntil = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password reset successful! Please login with your new password.'
        });

    } catch (error) {
        console.error('Reset Password Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to reset password. Please try again.'
        });
    }
};


// GOOGLE OAUTH CONFIG (Public Client ID)
const cleanGoogleClientId = (id) =>
    typeof id === 'string'
        ? id.trim().replace(/^["']|["']$/g, '').trim()
        : '';

const isValidGoogleClientId = (id) => {
    const cleaned = cleanGoogleClientId(id);
    return (
        cleaned.endsWith('.apps.googleusercontent.com') &&
        !cleaned.includes('your_google_oauth_client_id')
    );
};

const getGoogleConfig = (req, res) => {
    const rawId = cleanGoogleClientId(
        process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || ''
    );
    return res.status(200).json({
        success: true,
        clientId: isValidGoogleClientId(rawId) ? rawId : ''
    });
};


// GOOGLE OAUTH LOGIN / REGISTER
const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: 'Google credential token is required'
            });
        }

        const verifyResponse = await fetch(
            `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
        );

        const payload = await verifyResponse.json();

        if (!verifyResponse.ok || !payload.email) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired Google token'
            });
        }

        if (payload.email_verified !== 'true' && payload.email_verified !== true) {
            return res.status(401).json({
                success: false,
                message: 'Google email is not verified'
            });
        }

        const configuredClientId = cleanGoogleClientId(
            process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || ''
        );
        if (
            isValidGoogleClientId(configuredClientId) &&
            payload.aud !== configuredClientId
        ) {
            return res.status(401).json({
                success: false,
                message: 'Google client ID mismatch'
            });
        }

        const email = payload.email.trim().toLowerCase();
        let user = await User.findOne({ email });

        if (!user) {
            user = await User.create({
                name: payload.name || email.split('@')[0],
                email,
                password: '',
                authProvider: 'google',
                googleId: payload.sub || '',
                profilePhoto: payload.picture || '',
                role: 'user'
            });
        } else if (!user.googleId && payload.sub) {
            user.googleId = payload.sub;
            if (!user.profilePhoto && payload.picture) {
                user.profilePhoto = payload.picture;
            }
            await user.save();
        }

        // Save login activity
        try {
            await LoginActivity.create({
                user: user._id,
                name: user.name,
                email: user.email,
                loggedInAt: new Date()
            });
        } catch (activityError) {
            console.error('Google Login Activity Error:', activityError.message);
        }

        // Send Welcome Email & In-App Notification on first login (non-blocking)
        if (!user.welcomeEmailSent) {
            user.welcomeEmailSent = true;
            user.save().catch(() => {});

            createNotification({
                userId: user._id,
                title: `Welcome to CivicCare, ${user.name}!`,
                message: 'Your account is active. You can submit complaints, track progress, and use Nearby Alerts.',
                type: 'General'
            }).catch(() => {});

            sendEmail({
                to: user.email,
                subject: 'Welcome to CivicCare!',
                text: `Hello ${user.name},\n\nWelcome to CivicCare! Your account is active and ready.\n\nCivicCare Team`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 540px; margin: auto; padding: 24px; border: 1px solid #E8DCC8; border-radius: 14px; background-color: #FFFDF9;">
                        <h2 style="color: #355E4B; margin-top: 0;">Welcome to CivicCare, ${user.name}! 🌿</h2>
                        <p style="color: #513B32; line-height: 1.6;">
                            Thank you for signing in with Google on <strong>CivicCare</strong>. You can now submit complaints, track real-time progress, and receive updates.
                        </p>
                        <p style="color: #806D62; font-size: 13px; margin-top: 20px;">
                            Warm regards,<br/>
                            <strong>CivicCare Team</strong>
                        </p>
                    </div>
                `
            }).catch((welcomeEmailError) => {
                console.error('Google Welcome Email Error:', welcomeEmailError.message);
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Google login successful!',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                profilePhoto: user.profilePhoto,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Google Login Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Google authentication failed'
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    googleLogin,
    getGoogleConfig,
    sendResetOtp,
    resetPassword
};