const express = require('express');
const router = express.Router();

const {
    createDepartment,
    getDepartments,
    updateDepartment,
    deleteDepartment
} = require('../controllers/departmentController');

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// Add New Department - Admin Only
router.post('/', protect, adminOnly, createDepartment);

// Get All Departments - Both User and Admin
router.get('/', protect, getDepartments);

// Update Department - Admin Only
router.put('/:id', protect, adminOnly, updateDepartment);

// Delete Department - Admin Only
router.delete('/:id', protect, adminOnly, deleteDepartment);

module.exports = router;
