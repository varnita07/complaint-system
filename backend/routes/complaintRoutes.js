const express = require('express');
const router = express.Router();

const {
    checkDuplicateComplaints,
    getNearbyComplaints,
    getComplaintHeatmap,
    submitComplaint,
    getMyComplaints,
    trackComplaint,
    getComplaintDetails,
    updateComplaintStatus,
    getAllComplaints,
    getDashboardStats,
    assignComplaintDepartment,
    getMonthlyReport,
    uploadResolutionImage,
    submitComplaintFeedback,
    reopenComplaint,
    getEscalationAlerts
} = require('../controllers/complaintController');

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

// User Routes
router.post('/check-duplicate', protect, checkDuplicateComplaints);

router.post('/submit', protect, upload.single('image'), submitComplaint);

router.get('/my-complaints', protect, getMyComplaints);

router.get('/nearby', protect, getNearbyComplaints);

router.get('/track/:trackingId', protect, trackComplaint);

// Admin Routes
router.get('/admin/all', protect, adminOnly, getAllComplaints);

router.get('/admin/dashboard-stats', protect, adminOnly, getDashboardStats);

router.get('/admin/monthly-report', protect, adminOnly, getMonthlyReport);

router.get('/admin/heatmap', protect, adminOnly, getComplaintHeatmap);

router.get('/admin/escalations', protect, adminOnly, getEscalationAlerts);

// Admin Update Complaint Status
router.patch('/:id/status', protect, adminOnly, updateComplaintStatus);

// Admin Upload Resolution / After Image
router.patch(
    '/:id/resolution-image',
    protect,
    adminOnly,
    upload.single('resolutionImage'),
    uploadResolutionImage
);

// User Submit Feedback & Rating
router.post('/:id/feedback', protect, submitComplaintFeedback);

// User Reopen Resolved Complaint
router.patch('/:id/reopen', protect, reopenComplaint);

// Admin Assign Complaint to Department
router.patch('/:id/assign-department', protect, adminOnly, assignComplaintDepartment);

// Get Single Complaint Details
router.get('/:id', protect, getComplaintDetails);

module.exports = router;