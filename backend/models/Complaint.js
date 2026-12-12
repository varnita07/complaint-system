const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
    {
        trackingId: {
            type: String,
            unique: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        location: {
            type: String,
            required: true
        },

        coordinates: {
            lat: {
                type: Number,
                default: null
            },
            lng: {
                type: Number,
                default: null
            }
        },

        department: {
            type: String,
            default: 'General Department'
        },

        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Critical'],
            default: 'Medium'
        },

        isAnonymous: {
            type: Boolean,
            default: false
        },

        image: {
            type: String,
            default: ''
        },

        resolutionImage: {
            type: String,
            default: ''
        },

        resolutionNote: {
            type: String,
            default: '',
            trim: true
        },

        // Automatic Complaint Escalation
        isEscalated: {
            type: Boolean,
            default: false
        },

        escalatedAt: {
            type: Date,
            default: null
        },

        escalationReason: {
            type: String,
            default: ''
        },

        // Complaint Rating & Feedback
        rating: {
            type: Number,
            min: 1,
            max: 5,
            default: null
        },

        feedback: {
            type: String,
            default: '',
            trim: true
        },

        ratedAt: {
            type: Date,
            default: null
        },

        // Reopen Resolved Complaint
        reopenCount: {
            type: Number,
            default: 0
        },

        reopenReason: {
            type: String,
            default: '',
            trim: true
        },

        reopenedAt: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
            default: 'Pending'
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Complaint', complaintSchema);