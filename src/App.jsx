import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import LiveAttendance from './pages/LiveAttendance';
import AttendanceRecords from './pages/AttendanceRecords';
import ClassMaterial from './pages/ClassMaterial';
import PreviousVideos from './pages/PreviousVideos';
import UserManagement from './pages/UserManagement';
import Profile from './pages/Profile';

// Check if user is authenticated
const isAuthenticated = () => {
  return localStorage.getItem('token') !== null;
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes (require login) */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/live-attendance" 
          element={
            <ProtectedRoute>
              <LiveAttendance />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/attendance-records" 
          element={
            <ProtectedRoute>
              <AttendanceRecords />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/class-material" 
          element={
            <ProtectedRoute>
              <ClassMaterial />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/previous-videos" 
          element={
            <ProtectedRoute>
              <PreviousVideos />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/user-management" 
          element={
            <ProtectedRoute>
              <UserManagement />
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
        
        {/* Default route - redirect to dashboard if logged in, otherwise login */}
        <Route 
          path="/" 
          element={
            isAuthenticated() ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
          } 
        />
        
        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;