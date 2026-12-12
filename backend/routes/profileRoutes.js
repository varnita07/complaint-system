const express = require('express');
const router = express.Router();

const {
    getMyProfile,
    updateMyProfile,
    uploadProfilePhoto,
    removeProfilePhoto,
    updateSettings,
    changePassword
} = require('../controllers/profileController');

const { protect } = require('../middleware/authMiddleware');
const profileUpload = require('../middleware/profileUploadMiddleware');

// Get User Profile
router.get('/me', protect, getMyProfile);

// Update User Profile
router.put('/me', protect, updateMyProfile);

// Update User Settings
router.put('/settings', protect, updateSettings);

// Change User Password
router.put('/change-password', protect, changePassword);

// Upload Profile Photo
router.post(
    '/photo',
    protect,
    profileUpload.single('profilePhoto'),
    uploadProfilePhoto
);

// Remove Profile Photo
router.delete('/photo', protect, removeProfilePhoto);

module.exports = router;