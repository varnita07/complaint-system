const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: function () {
                return this.authProvider !== 'google';
            },
            default: ''
        },

        authProvider: {
            type: String,
            enum: ['local', 'google'],
            default: 'local'
        },

        googleId: {
            type: String,
            default: ''
        },

        phone: {
            type: String,
            default: ''
        },

        // Profile Photo
        profilePhoto: {
            type: String,
            default: ''
        },

        // User Preferences & Settings
        settings: {
            language: {
                type: String,
                enum: ['en', 'hi'],
                default: 'en'
            },
            notifications: {
                email: {
                    type: Boolean,
                    default: true
                },
                complaintUpdates: {
                    type: Boolean,
                    default: true
                },
                announcements: {
                    type: Boolean,
                    default: false
                }
            }
        },

        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user'
        },

        welcomeEmailSent: {
            type: Boolean,
            default: false
        },

        // Forgot Password OTP Fields
        resetPasswordOtp: {
            type: String,
            select: false
        },

        resetPasswordOtpExpires: {
            type: Date,
            select: false
        },

        resetPasswordOtpAttempts: {
            type: Number,
            default: 0,
            select: false
        },

        resetPasswordOtpBlockedUntil: {
            type: Date,
            select: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('User', userSchema);