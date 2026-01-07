import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CreateTestPage from './pages/CreateTestPage';
import TestDetailsPage from './pages/TestDetailsPage';
import BulkUploadPage from './pages/BulkUploadPage';
import SubmissionReviewPage from './pages/SubmissionReviewPage';
import { useAuth } from './context/AuthContext';



// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return user ? children : <Navigate to="/login" replace />;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <DashboardPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/create-test"
                    element={
                        <ProtectedRoute>
                            <CreateTestPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/test/:testId"
                    element={
                        <ProtectedRoute>
                            <TestDetailsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/submission/:submissionId/review"
                    element={
                        <ProtectedRoute>
                            <SubmissionReviewPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/bulk-upload"
                    element={
                        <ProtectedRoute>
                            <BulkUploadPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
