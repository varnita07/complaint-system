import { Routes, Route, Navigate } from 'react-router';

import Home from './pages/Home';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Navbar from './components/Navbar';
import HelpChatbot from './components/HelpChatbot';
import About from './pages/About';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import MyComplaints from './pages/MyComplaints';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';
import ManageComplaints from './pages/ManageComplaints';
import DepartmentManagement from './pages/DepartmentManagement';
import MonthlyReports from './pages/MonthlyReports';
import ComplaintHeatmap from './pages/ComplaintHeatmap';
import AIPredictiveAnalytics from './pages/AIPredictiveAnalytics';
import AICivicMemory from './pages/AICivicMemory';
import TrackComplaint from './pages/TrackComplaint';
import ComplaintDetails from './pages/ComplaintDetails';

// Protected Route Component
function ProtectedRoute({ children, role }) {
  let currentUser = null;

  try {
    currentUser = JSON.parse(
      localStorage.getItem('civiccare_currentUser')
    );
  } catch {
    currentUser = null;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role && currentUser.role !== role) {
    if (currentUser.role === 'admin') {
      return <Navigate to="/admin-dashboard" replace />;
    }

    if (currentUser.role === 'user') {
      return <Navigate to="/user-dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <>
      <Navbar />

      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/about" element={<About />} />
        <Route path="/register" element={<Register />} />

        {/* USER ROUTES */}
        <Route
          path="/user-dashboard"
          element={
            <ProtectedRoute role="user">
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/submit-complaint"
          element={
            <ProtectedRoute role="user">
              <SubmitComplaint />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-complaints"
          element={
            <ProtectedRoute role="user">
              <MyComplaints />
            </ProtectedRoute>
          }
        />

        <Route
          path="/track-complaint"
          element={
            <ProtectedRoute role="user">
              <TrackComplaint />
            </ProtectedRoute>
          }
        />

        <Route
          path="/complaint-details/:id"
          element={
            <ProtectedRoute role="user">
              <ComplaintDetails />
            </ProtectedRoute>
          }
        />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-complaints"
          element={
            <ProtectedRoute role="admin">
              <ManageComplaints />
            </ProtectedRoute>
          }
        />

        <Route
          path="/department-management"
          element={
            <ProtectedRoute role="admin">
              <DepartmentManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/monthly-reports"
          element={
            <ProtectedRoute role="admin">
              <MonthlyReports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/complaint-heatmap"
          element={
            <ProtectedRoute role="admin">
              <ComplaintHeatmap />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ai-predictive-analytics"
          element={
            <ProtectedRoute role="admin">
              <AIPredictiveAnalytics />
            </ProtectedRoute>
          }
        />

        {/* SHARED PROTECTED ROUTES */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ai-civic-memory"
          element={
            <ProtectedRoute>
              <AICivicMemory />
            </ProtectedRoute>
          }
        />

        {/* INVALID ROUTE */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

      <HelpChatbot />
    </>
  );
}

export default App;