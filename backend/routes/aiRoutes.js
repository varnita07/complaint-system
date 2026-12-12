const express = require('express');
const router = express.Router();

const {
    complaintAssistant,
    getPredictiveAnalytics,
    checkResolutionTruth,
    getCivicMemory,
    helpChatbot
} = require('../controllers/aiController');

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// AI Complaint Assistant (Citizen & Admin)
router.post('/assistant', protect, complaintAssistant);

// AI Predictive Analytics (Admin only)
router.get('/predictive-analytics', protect, adminOnly, getPredictiveAnalytics);

// AI Resolution Truth Checker (Owner or Admin)
router.post('/truth-checker/:id', protect, checkResolutionTruth);

// AI Civic Memory (Citizen & Admin)
router.get('/civic-memory', protect, getCivicMemory);

// Global Help Chatbot (Guest, User & Admin)
router.post('/help-chat', helpChatbot);

module.exports = router;
