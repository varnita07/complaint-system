const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        complaint: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Complaint',
            default: null
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: [
                'Complaint Submitted',
                'Status Updated',
                'Department Assigned',
                'Complaint Escalated',
                'Complaint Reopened',
                'General'
            ],
            default: 'General'
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Notification', notificationSchema);