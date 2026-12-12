const express = require('express');
const router = express.Router();

const {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification
} = require('../controllers/notificationController');

const { protect } = require('../middleware/authMiddleware');

// Get All Notifications
router.get('/', protect, getNotifications);

// Mark All Notifications as Read
router.patch('/read-all', protect, markAllNotificationsRead);

// Mark Single Notification as Read
router.patch('/:id/read', protect, markNotificationRead);

// Delete Single Notification
router.delete('/:id', protect, deleteNotification);

module.exports = router;