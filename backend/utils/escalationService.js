const Complaint = require('../models/Complaint');
const User = require('../models/User');
const createNotification = require('./createNotification');

const SLA_HOURS = {
    Critical: 12,
    High: 24,
    Medium: 72,
    Low: 72
};

async function runAutoEscalation() {
    try {
        const now = Date.now();
        const activeComplaints = await Complaint.find({
            status: { $in: ['Pending', 'In Progress'] },
            isEscalated: { $ne: true }
        }).select('trackingId title priority department user createdAt');

        const overdueComplaints = activeComplaints.filter((item) => {
            const slaHours = SLA_HOURS[item.priority || 'Medium'] || 72;
            const ageHours = (now - new Date(item.createdAt).getTime()) / 3600000;
            return ageHours >= slaHours;
        });

        if (overdueComplaints.length === 0) {
            return [];
        }

        const admins = await User.find({ role: 'admin' }).select('_id');
        const escalatedList = [];

        for (const complaint of overdueComplaints) {
            const slaHours = SLA_HOURS[complaint.priority || 'Medium'] || 72;
            const reason = `Auto-escalated after ${slaHours}h SLA threshold (${complaint.priority || 'Medium'} priority)`;

            await Complaint.updateOne(
                { _id: complaint._id },
                {
                    $set: {
                        isEscalated: true,
                        escalatedAt: new Date(),
                        escalationReason: reason
                    }
                }
            );

            // Notify citizen
            await createNotification({
                userId: complaint.user,
                complaintId: complaint._id,
                title: 'Complaint Automatically Escalated',
                message: `Your complaint "${complaint.title}" (${complaint.trackingId}) has been escalated for priority review.`,
                type: 'Complaint Escalated'
            });

            // Notify all admins (Escalation Alert)
            for (const admin of admins) {
                await createNotification({
                    userId: admin._id,
                    complaintId: complaint._id,
                    title: `Escalation Alert: ${complaint.trackingId}`,
                    message: `Complaint "${complaint.title}" (${complaint.priority || 'Medium'} priority) exceeded ${slaHours}h SLA and requires immediate attention.`,
                    type: 'Complaint Escalated'
                });
            }

            escalatedList.push(complaint._id);
        }

        return escalatedList;
    } catch (error) {
        console.error('Auto Escalation Error:', error.message);
        return [];
    }
}

module.exports = {
    SLA_HOURS,
    runAutoEscalation
};
