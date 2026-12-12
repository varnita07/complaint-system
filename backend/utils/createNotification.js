const Notification = require('../models/Notification');

const createNotification = async ({
    userId,
    complaintId = null,
    title,
    message,
    type = 'General'
}) => {
    try {
        const notification = await Notification.create({
            user: userId,
            complaint: complaintId,
            title,
            message,
            type
        });

        return notification;
    } catch (error) {
        console.error('Create Notification Error:', error);
        return null;
    }
};

module.exports = createNotification;