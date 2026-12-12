const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const User = require('../models/User');
const crypto = require('crypto');
const createNotification = require('../utils/createNotification');
const { runAutoEscalation } = require('../utils/escalationService');
const {
    categorizeComplaint,
    detectPriority,
    jaccardSimilarity,
    haversineDistanceMeters,
    normalizeText
} = require('../utils/complaintIntelligence');

const parseCoordinates = (latInput, lngInput) => {
    const lat = Number(latInput);
    const lng = Number(lngInput);

    if (
        latInput === undefined ||
        latInput === null ||
        latInput === '' ||
        lngInput === undefined ||
        lngInput === null ||
        lngInput === '' ||
        Number.isNaN(lat) ||
        Number.isNaN(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
    ) {
        return { lat: null, lng: null };
    }

    return { lat, lng };
};

// Check Duplicate / Similar Active Complaints
const checkDuplicateComplaints = async (req, res) => {
    try {
        const {
            title = '',
            category = '',
            description = '',
            location = '',
            lat,
            lng
        } = req.body;

        if (!title.trim() && !location.trim() && !description.trim()) {
            return res.status(200).json({
                success: true,
                hasDuplicates: false,
                duplicates: []
            });
        }

        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

        const candidates = await Complaint.find({
            status: { $in: ['Pending', 'In Progress'] },
            createdAt: { $gte: thirtyDaysAgo }
        })
            .select('trackingId title category description location coordinates status priority createdAt')
            .sort({ createdAt: -1 })
            .limit(100);

        const inputCoords = parseCoordinates(lat, lng);
        const normalizedLocation = normalizeText(location);
        const inputText = `${title} ${description}`;

        const matches = [];

        for (const item of candidates) {
            const textScore = jaccardSimilarity(
                inputText,
                `${item.title} ${item.description || ''}`
            );

            const itemLocation = normalizeText(item.location);
            const locationTokenScore = jaccardSimilarity(location, item.location);
            const locationSubstringMatch =
                normalizedLocation &&
                itemLocation &&
                (itemLocation.includes(normalizedLocation) ||
                    normalizedLocation.includes(itemLocation));

            const locationScore = locationSubstringMatch
                ? Math.max(locationTokenScore, 0.75)
                : locationTokenScore;

            let gpsClose = false;
            if (
                inputCoords.lat !== null &&
                inputCoords.lng !== null &&
                item.coordinates?.lat != null &&
                item.coordinates?.lng != null
            ) {
                const distance = haversineDistanceMeters(
                    inputCoords.lat,
                    inputCoords.lng,
                    item.coordinates.lat,
                    item.coordinates.lng
                );
                gpsClose = distance <= 500;
            }

            const sameCategory =
                category &&
                item.category &&
                item.category.toLowerCase() === category.toLowerCase();

            // Weighted similarity score (0 to 100)
            let score = textScore * 55 + locationScore * 30;
            if (sameCategory) score += 15;
            if (gpsClose) score += 20;

            const finalScore = Math.min(100, Math.round(score));

            const isPotentialDuplicate =
                (sameCategory && (locationScore >= 0.4 || gpsClose || textScore >= 0.35)) ||
                (textScore >= 0.5 && locationScore >= 0.3) ||
                finalScore >= 45;

            if (isPotentialDuplicate) {
                matches.push({
                    _id: item._id,
                    trackingId: item.trackingId,
                    title: item.title,
                    category: item.category,
                    location: item.location,
                    status: item.status,
                    priority: item.priority,
                    createdAt: item.createdAt,
                    similarityScore: finalScore
                });
            }
        }

        matches.sort((a, b) => b.similarityScore - a.similarityScore);
        const topMatches = matches.slice(0, 3);

        return res.status(200).json({
            success: true,
            hasDuplicates: topMatches.length > 0,
            duplicates: topMatches
        });
    } catch (error) {
        console.error('Duplicate Check Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to check duplicate complaints'
        });
    }
};


// Submit New Complaint
const submitComplaint = async (req, res) => {
    try {
        const {
            title,
            category,
            description,
            location,
            department,
            isAnonymous,
            priority,
            lat,
            lng
        } = req.body;

        if (!title || !description || !location) {
            return res.status(400).json({
                success: false,
                message: 'Title, description and location are required'
            });
        }

        const resolvedCategory =
            !category || category === 'Auto'
                ? categorizeComplaint(title, description)
                : category;

        const allowedPriorities = ['Low', 'Medium', 'High', 'Critical'];
        const resolvedPriority = allowedPriorities.includes(priority)
            ? priority
            : detectPriority(title, description);

        const coordinates = parseCoordinates(lat, lng);
        const anonymousFlag = isAnonymous === true || isAnonymous === 'true';

        const trackingId = `CC-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        // Get uploaded image path
        const imagePath = req.file
            ? `/uploads/${req.file.filename}`
            : '';

        const complaint = await Complaint.create({
            trackingId,
            title,
            category: resolvedCategory,
            description,
            location,
            coordinates,
            department: department || 'General Department',
            priority: resolvedPriority,
            isAnonymous: anonymousFlag,
            image: imagePath,
            user: req.user.id
        });

        // Create Submission Notification
        await createNotification({
            userId: req.user.id,
            complaintId: complaint._id,
            title: 'Complaint Submitted Successfully',
            message: `Your complaint "${title}" has been submitted. Tracking ID: ${trackingId}`,
            type: 'Complaint Submitted'
        });

        return res.status(201).json({
            success: true,
            message: 'Complaint submitted successfully!',
            complaint
        });

    } catch (error) {
        console.error('Complaint Submission Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Complaint submission failed'
        });
    }
};


// Get My Complaints
const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalComplaints: complaints.length,
            message: 'My complaints fetched successfully!',
            complaints
        });

    } catch (error) {
        console.error('Get Complaints Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch complaints'
        });
    }
};


// Track Complaint By Tracking ID
const trackComplaint = async (req, res) => {
    try {
        const { trackingId } = req.params;

        const complaint = await Complaint.findOne({
            trackingId: trackingId,
            user: req.user.id
        }).select('-user');

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Complaint tracking details fetched successfully!',
            complaint
        });

    } catch (error) {
        console.error('Track Complaint Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to track complaint'
        });
    }
};


// Get Single Complaint Details
const getComplaintDetails = async (req, res) => {
    try {
        const { id } = req.params;

        const complaint = await Complaint.findOne({
            _id: id,
            user: req.user.id
        }).select('-user');

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Complaint details fetched successfully!',
            complaint
        });

    } catch (error) {
        console.error('Get Complaint Details Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch complaint details'
        });
    }
};


// Admin Update Complaint Status
const updateComplaintStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            'Pending',
            'In Progress',
            'Resolved',
            'Rejected'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid complaint status'
            });
        }

        const complaint = await Complaint.findById(id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        complaint.status = status;
        await complaint.save();

        // Create Status Update Notification
        await createNotification({
            userId: complaint.user,
            complaintId: complaint._id,
            title: 'Complaint Status Updated',
            message: `Your complaint "${complaint.title}" status has been updated to ${status}.`,
            type: 'Status Updated'
        });

        const updatedComplaint = await Complaint.findById(id).select('-user');

        return res.status(200).json({
            success: true,
            message: 'Complaint status updated successfully!',
            complaint: updatedComplaint
        });

    } catch (error) {
        console.error('Update Complaint Status Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update complaint status'
        });
    }
};


// Admin Get All Complaints
const getAllComplaints = async (req, res) => {
    try {
        await runAutoEscalation();

        const rawComplaints = await Complaint.find()
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 });

        const complaints = rawComplaints.map((doc) => {
            const obj = doc.toObject();
            if (obj.isAnonymous) {
                obj.user = {
                    _id: null,
                    name: 'Anonymous Citizen',
                    email: 'Hidden (Anonymous)',
                    phone: ''
                };
            }
            return obj;
        });

        return res.status(200).json({
            success: true,
            message: 'All complaints fetched successfully!',
            totalComplaints: complaints.length,
            complaints
        });

    } catch (error) {
        console.error('Get All Complaints Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch all complaints'
        });
    }
};


// Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalComplaints = await Complaint.countDocuments();

        const pendingComplaints = await Complaint.countDocuments({
            status: 'Pending'
        });

        const inProgressComplaints = await Complaint.countDocuments({
            status: 'In Progress'
        });

        const resolvedComplaints = await Complaint.countDocuments({
            status: 'Resolved'
        });

        const rejectedComplaints = await Complaint.countDocuments({
            status: 'Rejected'
        });

        const User = require('../models/User');

        const totalUsers = await User.countDocuments({
            role: 'user'
        });

        return res.status(200).json({
            success: true,
            message: 'Dashboard statistics fetched successfully!',
            statistics: {
                totalComplaints,
                pendingComplaints,
                inProgressComplaints,
                resolvedComplaints,
                rejectedComplaints,
                totalUsers
            }
        });

    } catch (error) {
        console.error('Dashboard Statistics Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch dashboard statistics'
        });
    }
};


// Admin Assign Complaint to Department
const assignComplaintDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { departmentId } = req.body;

        if (!departmentId) {
            return res.status(400).json({
                success: false,
                message: 'Department ID is required'
            });
        }

        const department = await Department.findOne({
            _id: departmentId,
            isActive: true
        });

        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Active department not found'
            });
        }

        const complaint = await Complaint.findById(id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        complaint.department = department.name;

        await complaint.save();

        // Create Department Assignment Notification
        await createNotification({
            userId: complaint.user,
            complaintId: complaint._id,
            title: 'Department Assigned',
            message: `Your complaint "${complaint.title}" has been assigned to ${department.name}.`,
            type: 'Department Assigned'
        });

        return res.status(200).json({
            success: true,
            message: 'Complaint assigned to department successfully!',
            complaint
        });

    } catch (error) {
        console.error('Assign Department Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to assign complaint to department'
        });
    }
};


// Admin Monthly Complaint Report
const getMonthlyReport = async (req, res) => {
    try {
        const now = new Date();
        const requestedMonth =
            typeof req.query.month === 'string' &&
            /^\d{4}-\d{2}$/.test(req.query.month)
                ? req.query.month
                : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        const [yearStr, monthStr] = requestedMonth.split('-');
        const year = Number(yearStr);
        const monthIndex = Number(monthStr) - 1;

        const startDate = new Date(year, monthIndex, 1);
        const endDate = new Date(year, monthIndex + 1, 1);

        const rawComplaints = await Complaint.find({
            createdAt: {
                $gte: startDate,
                $lt: endDate
            }
        })
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 });

        const complaints = rawComplaints.map((doc) => {
            const obj = doc.toObject();
            if (obj.isAnonymous) {
                obj.user = {
                    _id: null,
                    name: 'Anonymous Citizen',
                    email: 'Hidden (Anonymous)',
                    phone: ''
                };
            }
            return obj;
        });

        const summary = {
            total: complaints.length,
            pending: 0,
            inProgress: 0,
            resolved: 0,
            rejected: 0,
            criticalCount: 0,
            highCount: 0,
            resolutionRate: 0
        };

        const categoryMap = new Map();
        const departmentMap = new Map();
        const byPriority = {
            Critical: 0,
            High: 0,
            Medium: 0,
            Low: 0
        };

        for (const item of complaints) {
            if (item.status === 'Pending') summary.pending += 1;
            else if (item.status === 'In Progress') summary.inProgress += 1;
            else if (item.status === 'Resolved') summary.resolved += 1;
            else if (item.status === 'Rejected') summary.rejected += 1;

            const prio = item.priority || 'Medium';
            if (byPriority[prio] !== undefined) {
                byPriority[prio] += 1;
            }
            if (prio === 'Critical') summary.criticalCount += 1;
            if (prio === 'High') summary.highCount += 1;

            const cat = item.category || 'Other';
            categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);

            const dept = item.department || 'General Department';
            if (!departmentMap.has(dept)) {
                departmentMap.set(dept, {
                    department: dept,
                    total: 0,
                    resolved: 0,
                    inProgress: 0,
                    pending: 0,
                    rejected: 0
                });
            }
            const deptStats = departmentMap.get(dept);
            deptStats.total += 1;
            if (item.status === 'Resolved') deptStats.resolved += 1;
            else if (item.status === 'In Progress') deptStats.inProgress += 1;
            else if (item.status === 'Rejected') deptStats.rejected += 1;
            else deptStats.pending += 1;
        }

        summary.resolutionRate =
            summary.total > 0
                ? Math.round((summary.resolved / summary.total) * 100)
                : 0;

        const byCategory = Array.from(categoryMap.entries())
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);

        const byDepartment = Array.from(departmentMap.values()).sort(
            (a, b) => b.total - a.total
        );

        return res.status(200).json({
            success: true,
            month: requestedMonth,
            summary,
            byCategory,
            byDepartment,
            byPriority,
            complaints
        });
    } catch (error) {
        console.error('Monthly Report Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to generate monthly report'
        });
    }
};


// Get Nearby Active Complaints (GPS Radius)
const getNearbyComplaints = async (req, res) => {
    try {
        const { lat, lng, radiusKm = 5 } = req.query;
        const userCoords = parseCoordinates(lat, lng);

        if (userCoords.lat === null || userCoords.lng === null) {
            return res.status(400).json({
                success: false,
                message: 'Valid latitude (lat) and longitude (lng) are required'
            });
        }

        const parsedRadius = Math.min(Math.max(Number(radiusKm) || 5, 0.5), 50);
        const maxDistanceMeters = parsedRadius * 1000;

        const candidates = await Complaint.find({
            status: { $in: ['Pending', 'In Progress'] },
            'coordinates.lat': { $ne: null },
            'coordinates.lng': { $ne: null }
        })
            .select('trackingId title category location coordinates status priority createdAt')
            .sort({ createdAt: -1 })
            .limit(200);

        const nearby = [];

        for (const item of candidates) {
            const distanceMeters = haversineDistanceMeters(
                userCoords.lat,
                userCoords.lng,
                item.coordinates.lat,
                item.coordinates.lng
            );

            if (distanceMeters <= maxDistanceMeters) {
                nearby.push({
                    _id: item._id,
                    trackingId: item.trackingId,
                    title: item.title,
                    category: item.category,
                    location: item.location,
                    coordinates: item.coordinates,
                    status: item.status,
                    priority: item.priority || 'Medium',
                    createdAt: item.createdAt,
                    distanceMeters: Math.round(distanceMeters),
                    distanceKm: Number((distanceMeters / 1000).toFixed(2))
                });
            }
        }

        nearby.sort((a, b) => a.distanceMeters - b.distanceMeters);

        return res.status(200).json({
            success: true,
            radiusKm: parsedRadius,
            totalNearby: nearby.length,
            complaints: nearby.slice(0, 20)
        });
    } catch (error) {
        console.error('Nearby Complaints Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch nearby complaint alerts'
        });
    }
};


// Admin Complaint Heatmap Data
const getComplaintHeatmap = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .select('trackingId title category department location coordinates status priority createdAt')
            .sort({ createdAt: -1 })
            .limit(500);

        const hotspotMap = new Map();
        const points = [];

        for (const item of complaints) {
            const rawLocation = (item.location || 'Unknown Location').trim();
            const key = normalizeText(rawLocation) || 'unknown location';

            if (!hotspotMap.has(key)) {
                hotspotMap.set(key, {
                    location: rawLocation,
                    total: 0,
                    pending: 0,
                    inProgress: 0,
                    resolved: 0,
                    rejected: 0,
                    criticalHigh: 0,
                    categories: {},
                    latSum: 0,
                    lngSum: 0,
                    coordCount: 0
                });
            }

            const spot = hotspotMap.get(key);
            spot.total += 1;

            if (item.status === 'Pending') spot.pending += 1;
            else if (item.status === 'In Progress') spot.inProgress += 1;
            else if (item.status === 'Resolved') spot.resolved += 1;
            else if (item.status === 'Rejected') spot.rejected += 1;

            const prio = item.priority || 'Medium';
            if (prio === 'Critical' || prio === 'High') {
                spot.criticalHigh += 1;
            }

            const cat = item.category || 'Other';
            spot.categories[cat] = (spot.categories[cat] || 0) + 1;

            if (item.coordinates?.lat != null && item.coordinates?.lng != null) {
                spot.latSum += item.coordinates.lat;
                spot.lngSum += item.coordinates.lng;
                spot.coordCount += 1;

                points.push({
                    _id: item._id,
                    trackingId: item.trackingId,
                    title: item.title,
                    category: cat,
                    location: rawLocation,
                    status: item.status,
                    priority: prio,
                    lat: item.coordinates.lat,
                    lng: item.coordinates.lng,
                    createdAt: item.createdAt
                });
            }
        }

        const rawHotspots = Array.from(hotspotMap.values());
        const maxTotal = rawHotspots.reduce((max, s) => Math.max(max, s.total), 1);

        const locationHotspots = rawHotspots
            .map((spot) => {
                const densityRatio = spot.total / maxTotal;
                const urgencyBoost = spot.total > 0 ? (spot.criticalHigh / spot.total) * 20 : 0;
                const intensity = Math.min(100, Math.round(densityRatio * 80 + urgencyBoost));

                const topCategory =
                    Object.entries(spot.categories).sort((a, b) => b[1] - a[1])[0]?.[0] ||
                    'Other';

                return {
                    location: spot.location,
                    total: spot.total,
                    pending: spot.pending,
                    inProgress: spot.inProgress,
                    resolved: spot.resolved,
                    rejected: spot.rejected,
                    criticalHigh: spot.criticalHigh,
                    topCategory,
                    intensity,
                    coordinates:
                        spot.coordCount > 0
                            ? {
                                  lat: Number((spot.latSum / spot.coordCount).toFixed(6)),
                                  lng: Number((spot.lngSum / spot.coordCount).toFixed(6))
                              }
                            : null
                };
            })
            .sort((a, b) => b.total - a.total || b.intensity - a.intensity);

        return res.status(200).json({
            success: true,
            summary: {
                totalComplaints: complaints.length,
                gpsTaggedCount: points.length,
                hotspotCount: locationHotspots.length,
                topHotspot: locationHotspots[0] || null
            },
            points,
            locationHotspots
        });
    } catch (error) {
        console.error('Complaint Heatmap Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch complaint heatmap data'
        });
    }
};


// Admin Upload After / Resolution Image
const uploadResolutionImage = async (req, res) => {
    try {
        const { id } = req.params;
        const { resolutionNote, status } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select an after/resolution image'
            });
        }

        const complaint = await Complaint.findById(id);
        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        complaint.resolutionImage = `/uploads/${req.file.filename}`;
        if (resolutionNote !== undefined) {
            complaint.resolutionNote = String(resolutionNote).trim();
        }

        const allowedStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
        if (status && allowedStatuses.includes(status)) {
            complaint.status = status;
        }

        await complaint.save();

        await createNotification({
            userId: complaint.user,
            complaintId: complaint._id,
            title: 'Resolution Proof Uploaded',
            message: `An after-resolution photo has been uploaded for "${complaint.title}" (${complaint.trackingId}).`,
            type: 'Status Updated'
        });

        return res.status(200).json({
            success: true,
            message: 'Resolution image uploaded successfully!',
            complaint
        });
    } catch (error) {
        console.error('Resolution Image Upload Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to upload resolution image'
        });
    }
};


// User Submit Rating & Feedback on Resolved Complaint
const submitComplaintFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, feedback = '' } = req.body;

        const numericRating = Number(rating);
        if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be an integer between 1 and 5'
            });
        }

        const complaint = await Complaint.findOne({
            _id: id,
            user: req.user.id
        });

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        if (complaint.status !== 'Resolved') {
            return res.status(400).json({
                success: false,
                message: 'Feedback can only be submitted for resolved complaints'
            });
        }

        complaint.rating = numericRating;
        complaint.feedback = String(feedback).trim().slice(0, 500);
        complaint.ratedAt = new Date();

        await complaint.save();

        return res.status(200).json({
            success: true,
            message: 'Thank you for your rating and feedback!',
            complaint
        });
    } catch (error) {
        console.error('Submit Feedback Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to submit feedback'
        });
    }
};


// User Reopen Resolved Complaint
const reopenComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const reason = String(req.body.reason || '').trim();

        if (reason.length < 5) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a reason of at least 5 characters to reopen the complaint'
            });
        }

        const complaint = await Complaint.findOne({
            _id: id,
            user: req.user.id
        });

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        if (complaint.status !== 'Resolved') {
            return res.status(400).json({
                success: false,
                message: 'Only resolved complaints can be reopened'
            });
        }

        complaint.status = 'Pending';
        complaint.reopenCount = (complaint.reopenCount || 0) + 1;
        complaint.reopenReason = reason.slice(0, 500);
        complaint.reopenedAt = new Date();
        complaint.isEscalated = true;
        complaint.escalatedAt = new Date();
        complaint.escalationReason = `Reopened by citizen: ${complaint.reopenReason}`;

        await complaint.save();

        const admins = await User.find({ role: 'admin' }).select('_id');
        for (const admin of admins) {
            await createNotification({
                userId: admin._id,
                complaintId: complaint._id,
                title: `Complaint Reopened: ${complaint.trackingId}`,
                message: `"${complaint.title}" was reopened by the citizen. Reason: ${complaint.reopenReason}`,
                type: 'Complaint Reopened'
            });
        }

        await createNotification({
            userId: complaint.user,
            complaintId: complaint._id,
            title: 'Complaint Reopened',
            message: `Your complaint "${complaint.title}" (${complaint.trackingId}) has been reopened and escalated for review.`,
            type: 'Complaint Reopened'
        });

        return res.status(200).json({
            success: true,
            message: 'Complaint reopened successfully!',
            complaint
        });
    } catch (error) {
        console.error('Reopen Complaint Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to reopen complaint'
        });
    }
};


// Admin Get Escalation Alerts
const getEscalationAlerts = async (req, res) => {
    try {
        await runAutoEscalation();

        const rawEscalated = await Complaint.find({
            isEscalated: true,
            status: { $in: ['Pending', 'In Progress'] }
        })
            .populate('user', 'name email phone')
            .sort({ escalatedAt: -1, createdAt: -1 });

        const escalatedComplaints = rawEscalated.map((doc) => {
            const obj = doc.toObject();
            if (obj.isAnonymous) {
                obj.user = {
                    _id: null,
                    name: 'Anonymous Citizen',
                    email: 'Hidden (Anonymous)',
                    phone: ''
                };
            }
            return obj;
        });

        return res.status(200).json({
            success: true,
            totalEscalated: escalatedComplaints.length,
            escalatedComplaints
        });
    } catch (error) {
        console.error('Escalation Alerts Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to fetch escalation alerts'
        });
    }
};


// Export All Functions
module.exports = {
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
};