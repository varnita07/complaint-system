const Notification = require('../models/Notification');

// Get All Notifications of Logged-in User
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.user.id
        })
            .populate('complaint', 'trackingId title status')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalNotifications: notifications.length,
            notifications
        });

    } catch (error) {
        console.error('Get Notifications Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch notifications'
        });
    }
};

// Mark Single Notification as Read
const markNotificationRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Notification marked as read',
            notification
        });

    } catch (error) {
        console.error('Mark Notification Read Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update notification'
        });
    }
};

// Mark All Notifications as Read
const markAllNotificationsRead = async (req, res) => {
    try {
        const result = await Notification.updateMany(
            {
                user: req.user.id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        return res.status(200).json({
            success: true,
            message: 'All notifications marked as read',
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        console.error('Mark All Notifications Read Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update notifications'
        });
    }
};

// Delete Single Notification
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Notification deleted successfully'
        });

    } catch (error) {
        console.error('Delete Notification Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete notification'
        });
    }
};

module.exports = {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification
};