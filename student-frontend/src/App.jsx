import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './layout/Header';
import Footer from './layout/Footer';
import Home from './pages/HomePage';
import Dashboard from './pages/DashboardPage';
import TestEntry from './pages/TestEntryPage';
import PracticeBuilder from './pages/PracticeBuilderPage';
import Profile from './pages/ProfilePage';
import Login from './pages/LoginPage';
import Register from './pages/RegisterPage';
import PracticeAttempt from './pages/PracticeAttemptPage';
import PracticeResult from './pages/PracticeResultPage';
import TestAttempt from './pages/TestAttemptPage';
import TestResult from './pages/TestResultPage';
import SubmissionReview from './pages/SubmissionReviewPage';
import NotFoundPage from './pages/NotFoundPage';
import PYQSetsPage from './pages/PYQSetsPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <Router>
            <Header />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected Routes */}
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/test-entry" element={<ProtectedRoute><TestEntry /></ProtectedRoute>} />
                <Route path="/practice-builder" element={<ProtectedRoute><PracticeBuilder /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/pyq-sets" element={<ProtectedRoute><PYQSetsPage /></ProtectedRoute>} />
                <Route path="/practice-attempt/:practiceId" element={<ProtectedRoute><PracticeAttempt /></ProtectedRoute>} />
                <Route path="/practice-result/:practiceId" element={<ProtectedRoute><PracticeResult /></ProtectedRoute>} />
                <Route path="/test-attempt/:testCode" element={<ProtectedRoute><TestAttempt /></ProtectedRoute>} />
                <Route path="/test-result/:testCode" element={<ProtectedRoute><TestResult /></ProtectedRoute>} />
                <Route path="/submission/:submissionId/review" element={<ProtectedRoute><SubmissionReview /></ProtectedRoute>} />

                <Route path="/*" element={<NotFoundPage />} />
            </Routes>
            <Footer />
        </Router>
    );
}

export default App;
