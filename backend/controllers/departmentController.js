const Department = require('../models/Department');
const Complaint = require('../models/Complaint');

// Add New Department
const createDepartment = async (req, res) => {
    try {
        const { name, head, email, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Department name is required'
            });
        }

        const existingDepartment = await Department.findOne({
            name: name.trim()
        });

        if (existingDepartment) {
            return res.status(409).json({
                success: false,
                message: 'Department already exists'
            });
        }

        const department = await Department.create({
            name: name.trim(),
            head: head || '',
            email: email || '',
            description: description || ''
        });

        return res.status(201).json({
            success: true,
            message: 'Department created successfully!',
            department
        });

    } catch (error) {
        console.error('Create Department Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to create department'
        });
    }
};


// Get All Departments with Performance Score
const getDepartments = async (req, res) => {
    try {
        const [departments, complaints] = await Promise.all([
            Department.find().sort({ createdAt: -1 }),
            Complaint.find().select('department status createdAt updatedAt')
        ]);

        const statsByDept = new Map();

        for (const item of complaints) {
            const deptName = (item.department || 'General Department').trim();
            if (!statsByDept.has(deptName)) {
                statsByDept.set(deptName, {
                    total: 0,
                    resolved: 0,
                    inProgress: 0,
                    pending: 0,
                    rejected: 0,
                    resolutionHoursSum: 0
                });
            }

            const bucket = statsByDept.get(deptName);
            bucket.total += 1;

            if (item.status === 'Resolved') {
                bucket.resolved += 1;
                if (item.createdAt && item.updatedAt) {
                    const hours = Math.max(
                        0,
                        (new Date(item.updatedAt) - new Date(item.createdAt)) / 3600000
                    );
                    bucket.resolutionHoursSum += hours;
                }
            } else if (item.status === 'In Progress') {
                bucket.inProgress += 1;
            } else if (item.status === 'Rejected') {
                bucket.rejected += 1;
            } else {
                bucket.pending += 1;
            }
        }

        const enrichedDepartments = departments.map((dept) => {
            const obj = dept.toObject();
            const bucket = statsByDept.get(dept.name.trim()) || {
                total: 0,
                resolved: 0,
                inProgress: 0,
                pending: 0,
                rejected: 0,
                resolutionHoursSum: 0
            };

            const avgResolutionHours =
                bucket.resolved > 0
                    ? Number((bucket.resolutionHoursSum / bucket.resolved).toFixed(1))
                    : null;

            let performanceScore = null;
            let performanceRating = 'No Data';

            if (bucket.total > 0) {
                const resolutionRatePoints = (bucket.resolved / bucket.total) * 70;
                let speedPoints = 0;

                if (bucket.resolved > 0 && avgResolutionHours !== null) {
                    if (avgResolutionHours <= 24) speedPoints = 30;
                    else if (avgResolutionHours <= 72) speedPoints = 22;
                    else if (avgResolutionHours <= 168) speedPoints = 14;
                    else speedPoints = 6;
                } else if (bucket.inProgress > 0) {
                    speedPoints = 10;
                }

                performanceScore = Math.min(
                    100,
                    Math.round(resolutionRatePoints + speedPoints)
                );

                if (performanceScore >= 80) performanceRating = 'Excellent';
                else if (performanceScore >= 60) performanceRating = 'Good';
                else if (performanceScore >= 40) performanceRating = 'Average';
                else performanceRating = 'Needs Attention';
            }

            return {
                ...obj,
                complaints: bucket.total,
                performance: {
                    totalComplaints: bucket.total,
                    resolvedCount: bucket.resolved,
                    inProgressCount: bucket.inProgress,
                    pendingCount: bucket.pending,
                    rejectedCount: bucket.rejected,
                    avgResolutionHours,
                    score: performanceScore,
                    rating: performanceRating
                }
            };
        });

        return res.status(200).json({
            success: true,
            totalDepartments: enrichedDepartments.length,
            departments: enrichedDepartments
        });

    } catch (error) {
        console.error('Get Departments Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch departments'
        });
    }
};


// Update Department
const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, head, email, description, isActive } = req.body;

        const department = await Department.findByIdAndUpdate(
            id,
            {
                name,
                head,
                email,
                description,
                isActive
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Department not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Department updated successfully!',
            department
        });

    } catch (error) {
        console.error('Update Department Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update department'
        });
    }
};


// Delete Department
const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const department = await Department.findByIdAndDelete(id);

        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Department not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Department deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Department Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete department'
        });
    }
};


module.exports = {
    createDepartment,
    getDepartments,
    updateDepartment,
    deleteDepartment
};