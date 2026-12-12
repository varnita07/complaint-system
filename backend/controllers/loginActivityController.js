const LoginActivity = require('../models/LoginActivity');

// GET ALL USER LOGIN ACTIVITIES (ADMIN ONLY)
const getLoginActivities = async (req, res) => {
    try {
        const activities = await LoginActivity.find()
            .sort({ loggedInAt: -1 })
            .limit(100)
            .select('name email loggedInAt');

        const totalLogins = await LoginActivity.countDocuments();

        return res.status(200).json({
            success: true,
            message: 'Login activities fetched successfully.',
            totalLogins,
            activities
        });

    } catch (error) {
        console.error('Login Activity Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch login activities.'
        });
    }
};

module.exports = {
    getLoginActivities
};