const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const {
    getLoginActivities
} = require('../controllers/loginActivityController');

// Admin-only login activity route
router.get('/', protect, adminOnly, getLoginActivities);

module.exports = router;