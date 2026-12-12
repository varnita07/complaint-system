const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Database Connection
const connectDB = require('./config/db');
const { runAutoEscalation } = require('./utils/escalationService');

// Routes
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const loginActivityRoutes = require('./routes/loginActivityRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();

// CORS Middleware
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL.replace(/\/+$/, '')] : []),
    ...(process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim().replace(/\/+$/, ''))
        : [])
];

app.use(cors({
    origin: (origin, callback) => {
        if (
            !origin ||
            allowedOrigins.includes(origin) ||
            /^https:\/\/.*\.vercel\.app$/.test(origin)
        ) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
}));

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploaded Complaint Images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Home Route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to CivicCare Backend API!'
    });
});

// Health Check Route
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'CivicCare Backend is running successfully!'
    });
});

// Authentication Routes
app.use('/api/auth', authRoutes);

// User Profile Routes
app.use('/api/profile', profileRoutes);

// Complaint Routes
app.use('/api/complaints', complaintRoutes);

// Department Routes
app.use('/api/departments', departmentRoutes);

// Notification Routes
app.use('/api/notifications', notificationRoutes);

// Login Activity Routes
app.use('/api/login-activities', loginActivityRoutes);

// AI Features Routes
app.use('/api/ai', aiRoutes);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`CivicCare Server running on http://localhost:${PORT}`);
        });

        // Run automatic complaint escalation on startup and every 15 minutes
        runAutoEscalation();
        setInterval(runAutoEscalation, 15 * 60 * 1000);

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();