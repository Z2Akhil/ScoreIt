/**
 * Analytics Controller
 * Handles advanced analytics endpoints for student performance tracking
 */

import Submission from '../models/Submission.js';
import PracticeTest from '../models/PracticeTest.js';
import User from '../models/User.js';
import analyticsService from '../services/analyticsService.js';

// @desc    Get complete dashboard analytics
// @route   GET /api/analytics/dashboard
// @access  Private (Student)
export const getDashboardAnalytics = async (req, res) => {
    try {
        // Fetch all student data in parallel
        const [submissions, practiceTests] = await Promise.all([
            Submission.find({ student: req.user._id, status: 'evaluated' })
                .populate('test', 'title subjects examType totalMarks')
                .populate({
                    path: 'answers.questionId',
                    select: 'subject chapter difficulty'
                })
                .sort({ createdAt: -1 })
                .limit(50),
            PracticeTest.find({ student: req.user._id, status: 'completed' })
                .sort({ createdAt: -1 })
                .limit(50)
        ]);

        // Calculate basic stats
        const allResults = [...submissions, ...practiceTests];
        const totalTests = allResults.length;

        let totalCorrect = 0;
        let totalAttempted = 0;

        allResults.forEach(r => {
            if (r.answers) {
                r.answers.forEach(a => {
                    totalAttempted++;
                    if (a.isCorrect) totalCorrect++;
                });
            }
        });

        const accuracy = totalAttempted > 0
            ? Math.round((totalCorrect / totalAttempted) * 100)
            : 0;

        // Get growth trend
        const growth = analyticsService.calculateGrowthTrend(allResults);

        // Calculate streak (simplified - count consecutive days with activity)
        const streak = calculateStreak(allResults);

        // Average pace (time per question)
        const timeAnalysis = analyticsService.calculateTimeAnalysis(submissions);

        res.json({
            success: true,
            stats: {
                accuracy: `${accuracy}%`,
                testsCompleted: totalTests,
                streak: streak,
                avgPace: timeAnalysis.avgTimePerQuestionFormatted || '0s'
            },
            performanceData: growth.weekly.map(w => ({
                name: w.weekLabel,
                score: w.accuracy
            })).reverse().slice(-7),
            recentActivity: allResults.slice(0, 5).map(r => ({
                id: r._id,
                title: r.test?.title || `${r.config?.subjects?.join(', ') || 'Practice'} Session`,
                type: r.test ? 'Test' : 'Practice',
                score: r.score,
                totalMarks: r.totalMarks || r.test?.totalMarks || 100,
                date: r.createdAt,
                status: r.status
            })),
            trend: growth.trend,
            improvementRate: growth.improvementRate
        });
    } catch (error) {
        console.error('Dashboard analytics error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get growth trend over time
// @route   GET /api/analytics/growth
// @access  Private (Student)
export const getGrowthAnalytics = async (req, res) => {
    try {
        const { period = 'all' } = req.query;

        let dateFilter = {};
        if (period === 'month') {
            dateFilter = { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
        } else if (period === 'quarter') {
            dateFilter = { createdAt: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } };
        }

        const submissions = await Submission.find({
            student: req.user._id,
            status: 'evaluated',
            ...dateFilter
        }).sort({ createdAt: -1 });

        const practiceTests = await PracticeTest.find({
            student: req.user._id,
            status: 'completed',
            ...dateFilter
        }).sort({ createdAt: -1 });

        const allResults = [...submissions, ...practiceTests];
        const growth = analyticsService.calculateGrowthTrend(allResults);

        res.json({
            success: true,
            ...growth,
            period
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get chapter-wise mastery analysis
// @route   GET /api/analytics/chapters
// @access  Private (Student)
export const getChapterAnalytics = async (req, res) => {
    try {
        const { subject } = req.query;

        const submissions = await Submission.find({
            student: req.user._id,
            status: 'evaluated'
        }).populate({
            path: 'answers.questionId',
            select: 'subject chapter difficulty'
        });

        let mastery = analyticsService.calculateChapterMastery(submissions);

        // Filter by subject if provided
        if (subject) {
            Object.keys(mastery).forEach(key => {
                if (key !== 'allChapters') {
                    mastery[key] = mastery[key].filter(c =>
                        c.subject.toLowerCase() === subject.toLowerCase()
                    );
                }
            });
            mastery.allChapters = mastery.allChapters.filter(c =>
                c.subject.toLowerCase() === subject.toLowerCase()
            );
        }

        res.json({
            success: true,
            mastery,
            totalChapters: mastery.allChapters.length,
            masteredCount: mastery.mastered.length,
            needsWorkCount: mastery.needsWork.length
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get batch ranking
// @route   GET /api/analytics/ranking
// @access  Private (Student)
export const getRankingAnalytics = async (req, res) => {
    try {
        const { examType } = req.query;

        // Find all students in the same batch/class
        const student = await User.findById(req.user._id);
        const classBatch = student?.classBatch;

        let query = { status: 'evaluated' };

        // If examType is specified, filter by it
        if (examType) {
            query['test.examType'] = examType;
        }

        // Get all submissions for ranking
        const allSubmissions = await Submission.find(query)
            .populate('student', 'name classBatch')
            .populate('test', 'examType');

        // Filter by class batch if available
        let filteredSubmissions = allSubmissions;
        if (classBatch) {
            filteredSubmissions = allSubmissions.filter(s =>
                s.student?.classBatch === classBatch
            );
        }

        const ranking = analyticsService.calculateBatchRanking(
            filteredSubmissions,
            req.user._id
        );

        res.json({
            success: true,
            classBatch: classBatch || 'All Students',
            ...ranking
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get difficulty-wise performance
// @route   GET /api/analytics/difficulty
// @access  Private (Student)
export const getDifficultyAnalytics = async (req, res) => {
    try {
        const submissions = await Submission.find({
            student: req.user._id,
            status: 'evaluated'
        }).populate({
            path: 'answers.questionId',
            select: 'difficulty marks'
        });

        const allAnswers = submissions.flatMap(s => s.answers || []);
        const difficulty = analyticsService.calculateDifficultyAnalysis(allAnswers);

        // Find strongest and weakest difficulty
        const sorted = [...difficulty].sort((a, b) => b.accuracy - a.accuracy);
        const strongest = sorted.find(d => d.total > 0);
        const weakest = [...sorted].reverse().find(d => d.total > 0);

        res.json({
            success: true,
            difficulty,
            totalQuestions: allAnswers.length,
            strongest: strongest?.difficulty || null,
            weakest: weakest?.difficulty || null,
            insight: generateDifficultyInsight(difficulty)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get time management analysis
// @route   GET /api/analytics/time
// @access  Private (Student)
export const getTimeAnalytics = async (req, res) => {
    try {
        const submissions = await Submission.find({
            student: req.user._id,
            status: 'evaluated'
        }).populate('test', 'title duration');

        const timeAnalysis = analyticsService.calculateTimeAnalysis(submissions);

        res.json({
            success: true,
            ...timeAnalysis,
            testCount: submissions.length
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get comprehensive performance report
// @route   GET /api/analytics/report
// @access  Private (Student)
export const getPerformanceReport = async (req, res) => {
    try {
        const [submissions, practiceTests] = await Promise.all([
            Submission.find({ student: req.user._id, status: 'evaluated' })
                .populate('test', 'title subjects examType totalMarks')
                .populate({
                    path: 'answers.questionId',
                    select: 'subject chapter difficulty'
                })
                .sort({ createdAt: -1 }),
            PracticeTest.find({ student: req.user._id, status: 'completed' })
                .sort({ createdAt: -1 })
        ]);

        // Get basic analytics
        const subjectStats = {};
        submissions.forEach(sub => {
            if (!sub.answers) return;
            sub.answers.forEach(ans => {
                const subject = ans.questionId?.subject || 'General';
                if (!subjectStats[subject]) {
                    subjectStats[subject] = { correct: 0, total: 0 };
                }
                subjectStats[subject].total++;
                if (ans.isCorrect) subjectStats[subject].correct++;
            });
        });

        const subjectPerformance = Object.entries(subjectStats)
            .map(([subject, stats]) => ({
                subject,
                ...stats,
                accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
            }))
            .sort((a, b) => b.accuracy - a.accuracy);

        const overallAccuracy = Object.values(subjectStats).reduce((a, s) => a + s.correct, 0) /
            Math.max(1, Object.values(subjectStats).reduce((a, s) => a + s.total, 0)) * 100;

        const report = analyticsService.generatePerformanceReport({
            submissions,
            practiceTests,
            analytics: {
                overallAccuracy: Math.round(overallAccuracy),
                subjectPerformance
            }
        });

        res.json({
            success: true,
            report
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Helper functions
function calculateStreak(results) {
    if (results.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = 0;
    let currentDate = new Date(today);

    // Get unique dates with activity
    const activityDates = new Set(
        results.map(r => {
            const d = new Date(r.createdAt);
            d.setHours(0, 0, 0, 0);
            return d.getTime();
        })
    );

    // Count consecutive days from today
    while (activityDates.has(currentDate.getTime())) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
}

function generateDifficultyInsight(difficulty) {
    const easy = difficulty.find(d => d.difficulty === 'easy');
    const medium = difficulty.find(d => d.difficulty === 'medium');
    const hard = difficulty.find(d => d.difficulty === 'hard');

    if (hard?.accuracy >= 70) {
        return "Excellent! You're handling hard questions well. Keep challenging yourself!";
    } else if (easy?.accuracy < 70) {
        return "Focus on strengthening your fundamentals with easier questions first.";
    } else if (medium?.accuracy >= 80 && hard?.accuracy < 50) {
        return "You've mastered medium difficulty. Time to tackle more hard questions!";
    } else {
        return "Keep practicing across all difficulty levels to improve overall performance.";
    }
}
