const User = require('../models/User');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Get Logged-in User Profile
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile fetched successfully!',
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Unable to fetch profile'
        });
    }
};


// Update Logged-in User Profile
const updateMyProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (name !== undefined) user.name = name;
        if (phone !== undefined) user.phone = phone;

        await user.save();

        const updatedUser = await User.findById(req.user.id).select('-password');

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully!',
            user: updatedUser
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Profile update failed'
        });
    }
};


// Upload Profile Photo
const uploadProfilePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select a profile photo'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Delete old profile photo
        if (user.profilePhoto) {
            const oldPhotoPath = path.join(
                __dirname,
                '../uploads/profile-photos',
                path.basename(user.profilePhoto)
            );

            if (fs.existsSync(oldPhotoPath)) {
                fs.unlinkSync(oldPhotoPath);
            }
        }

        user.profilePhoto = `/uploads/profile-photos/${req.file.filename}`;

        await user.save();

        const updatedUser = await User.findById(req.user.id).select('-password');

        return res.status(200).json({
            success: true,
            message: 'Profile photo uploaded successfully!',
            user: updatedUser
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        return res.status(500).json({
            success: false,
            message: 'Profile photo upload failed'
        });
    }
};


// Remove Profile Photo
const removeProfilePhoto = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.profilePhoto) {
            const photoPath = path.join(
                __dirname,
                '../uploads/profile-photos',
                path.basename(user.profilePhoto)
            );

            if (fs.existsSync(photoPath)) {
                fs.unlinkSync(photoPath);
            }
        }

        user.profilePhoto = '';

        await user.save();

        const updatedUser = await User.findById(req.user.id).select('-password');

        return res.status(200).json({
            success: true,
            message: 'Profile photo removed successfully!',
            user: updatedUser
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Profile photo removal failed'
        });
    }
};


// Update User Settings
const updateSettings = async (req, res) => {
    try {
        const { language, notifications } = req.body;

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const currentSettings = user.settings || {};
        const currentNotifications = currentSettings.notifications || {};

        user.settings = {
            language:
                language === 'hi' || language === 'en'
                    ? language
                    : currentSettings.language || 'en',
            notifications: {
                email:
                    typeof notifications?.email === 'boolean'
                        ? notifications.email
                        : currentNotifications.email ?? true,
                complaintUpdates:
                    typeof notifications?.complaintUpdates === 'boolean'
                        ? notifications.complaintUpdates
                        : currentNotifications.complaintUpdates ?? true,
                announcements:
                    typeof notifications?.announcements === 'boolean'
                        ? notifications.announcements
                        : currentNotifications.announcements ?? false
            }
        };

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Settings updated successfully!',
            settings: user.settings
        });

    } catch {
        return res.status(500).json({
            success: false,
            message: 'Unable to update settings'
        });
    }
};


// Change Logged-in User Password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters long'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from current password'
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully!'
        });

    } catch {
        return res.status(500).json({
            success: false,
            message: 'Unable to change password'
        });
    }
};


module.exports = {
    getMyProfile,
    updateMyProfile,
    uploadProfilePhoto,
    removeProfilePhoto,
    updateSettings,
    changePassword
};