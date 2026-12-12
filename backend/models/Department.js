const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        head: {
            type: String,
            default: '',
            trim: true
        },

        email: {
            type: String,
            default: '',
            lowercase: true,
            trim: true
        },

        description: {
            type: String,
            default: '',
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);