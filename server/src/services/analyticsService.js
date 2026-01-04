/**
 * Analytics Service
 * Advanced analytics calculations for student performance tracking
 */

class AnalyticsService {
    /**
     * Calculate growth trend over time
     * @param {Array} submissions - Array of submissions sorted by date
     * @returns {Object} Growth trend data
     */
    calculateGrowthTrend(submissions) {
        if (!submissions || submissions.length === 0) {
            return {
                weekly: [],
                monthly: [],
                trend: 'no_data',
                improvementRate: '0%',
                dataPoints: 0
            };
        }

        // Sort by date (newest first)
        const sorted = [...submissions].sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        // Group by week
        const weeklyData = this.groupByWeek(sorted);

        // Group by month
        const monthlyData = this.groupByMonth(sorted);

        // Calculate trend
        const trend = this.determineTrend(weeklyData);

        // Calculate improvement rate
        const improvementRate = this.calculateImprovementRate(weeklyData);

        return {
            weekly: weeklyData.slice(0, 8), // Last 8 weeks
            monthly: monthlyData.slice(0, 6), // Last 6 months
            trend,
            improvementRate,
            dataPoints: submissions.length
        };
    }

    groupByWeek(submissions) {
        const weeks = {};
        const now = new Date();

        submissions.forEach(sub => {
            const date = new Date(sub.createdAt);
            const weekStart = this.getWeekStart(date);
            const weekKey = weekStart.toISOString().split('T')[0];
            const weeksAgo = Math.floor((now - weekStart) / (7 * 24 * 60 * 60 * 1000));

            if (!weeks[weekKey]) {
                weeks[weekKey] = {
                    week: `W${weeksAgo === 0 ? 'This' : weeksAgo}`,
                    weekLabel: this.formatWeekLabel(weekStart),
                    totalScore: 0,
                    totalMarks: 0,
                    count: 0,
                    weeksAgo
                };
            }

            weeks[weekKey].totalScore += sub.score || 0;
            weeks[weekKey].totalMarks += sub.totalMarks || 100;
            weeks[weekKey].count++;
        });

        return Object.values(weeks)
            .map(w => ({
                ...w,
                accuracy: w.totalMarks > 0 ? Math.round((w.totalScore / w.totalMarks) * 100) : 0
            }))
            .sort((a, b) => a.weeksAgo - b.weeksAgo);
    }

    groupByMonth(submissions) {
        const months = {};
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        submissions.forEach(sub => {
            const date = new Date(sub.createdAt);
            const monthKey = `${date.getFullYear()}-${date.getMonth()}`;

            if (!months[monthKey]) {
                months[monthKey] = {
                    month: monthNames[date.getMonth()],
                    year: date.getFullYear(),
                    totalScore: 0,
                    totalMarks: 0,
                    count: 0,
                    sortKey: date.getFullYear() * 12 + date.getMonth()
                };
            }

            months[monthKey].totalScore += sub.score || 0;
            months[monthKey].totalMarks += sub.totalMarks || 100;
            months[monthKey].count++;
        });

        return Object.values(months)
            .map(m => ({
                ...m,
                accuracy: m.totalMarks > 0 ? Math.round((m.totalScore / m.totalMarks) * 100) : 0
            }))
            .sort((a, b) => b.sortKey - a.sortKey);
    }

    getWeekStart(date) {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(d.setDate(diff));
    }

    formatWeekLabel(date) {
        const options = { month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    determineTrend(weeklyData) {
        if (weeklyData.length < 2) return 'insufficient_data';

        const recent = weeklyData.slice(0, 3);
        const older = weeklyData.slice(3, 6);

        if (recent.length === 0 || older.length === 0) return 'stable';

        const recentAvg = recent.reduce((a, w) => a + w.accuracy, 0) / recent.length;
        const olderAvg = older.reduce((a, w) => a + w.accuracy, 0) / older.length;

        const diff = recentAvg - olderAvg;

        if (diff > 5) return 'improving';
        if (diff < -5) return 'declining';
        return 'stable';
    }

    calculateImprovementRate(weeklyData) {
        if (weeklyData.length < 2) return '+0%';

        const latest = weeklyData[0]?.accuracy || 0;
        const oldest = weeklyData[weeklyData.length - 1]?.accuracy || 0;

        if (oldest === 0) return '+0%';

        const change = ((latest - oldest) / oldest * 100).toFixed(1);
        return change >= 0 ? `+${change}%` : `${change}%`;
    }

    /**
     * Calculate batch ranking for a student
     * @param {Array} allSubmissions - All submissions in the batch
     * @param {String} studentId - Current student ID
     * @returns {Object} Ranking data
     */
    calculateBatchRanking(allSubmissions, studentId) {
        // Group submissions by student
        const studentScores = {};

        allSubmissions.forEach(sub => {
            const sId = sub.student?._id?.toString() || sub.student?.toString();
            if (!sId) return;

            if (!studentScores[sId]) {
                studentScores[sId] = {
                    studentId: sId,
                    name: sub.student?.name || 'Anonymous',
                    totalScore: 0,
                    totalMarks: 0,
                    testCount: 0
                };
            }

            studentScores[sId].totalScore += sub.score || 0;
            studentScores[sId].totalMarks += sub.totalMarks || 100;
            studentScores[sId].testCount++;
        });

        // Calculate average percentage for each student
        const rankedStudents = Object.values(studentScores)
            .map(s => ({
                ...s,
                avgPercentage: s.totalMarks > 0
                    ? Math.round((s.totalScore / s.totalMarks) * 100)
                    : 0
            }))
            .filter(s => s.testCount >= 1) // Minimum 1 test to be ranked
            .sort((a, b) => b.avgPercentage - a.avgPercentage);

        // Find current student's rank
        const currentStudentIndex = rankedStudents.findIndex(
            s => s.studentId === studentId.toString()
        );

        const totalStudents = rankedStudents.length;
        const currentRank = currentStudentIndex >= 0 ? currentStudentIndex + 1 : null;

        // Calculate percentile
        const percentile = currentRank
            ? Math.round(((totalStudents - currentRank) / totalStudents) * 100)
            : 0;

        // Get competitors
        const nearestCompetitors = [];
        if (currentStudentIndex > 0) {
            nearestCompetitors.push({
                rank: currentStudentIndex,
                name: 'Student Above',
                avgScore: rankedStudents[currentStudentIndex - 1].avgPercentage
            });
        }
        if (currentStudentIndex < rankedStudents.length - 1 && currentStudentIndex >= 0) {
            nearestCompetitors.push({
                rank: currentStudentIndex + 2,
                name: 'Student Below',
                avgScore: rankedStudents[currentStudentIndex + 1].avgPercentage
            });
        }

        return {
            currentRank,
            totalStudents,
            percentile,
            topPerformerScore: rankedStudents[0]?.avgPercentage || 0,
            yourScore: rankedStudents[currentStudentIndex]?.avgPercentage || 0,
            topPerformerGap: currentRank > 1
                ? rankedStudents[0].avgPercentage - (rankedStudents[currentStudentIndex]?.avgPercentage || 0)
                : 0,
            nearestCompetitors
        };
    }

    /**
     * Calculate difficulty-wise performance
     * @param {Array} answers - Array of answer objects with question data
     * @returns {Object} Difficulty analysis
     */
    calculateDifficultyAnalysis(answers) {
        const difficultyStats = {
            easy: { correct: 0, total: 0, avgTime: 0 },
            medium: { correct: 0, total: 0, avgTime: 0 },
            hard: { correct: 0, total: 0, avgTime: 0 }
        };

        answers.forEach(ans => {
            const difficulty = ans.questionId?.difficulty || 'medium';
            if (difficultyStats[difficulty]) {
                difficultyStats[difficulty].total++;
                if (ans.isCorrect) {
                    difficultyStats[difficulty].correct++;
                }
            }
        });

        return Object.entries(difficultyStats).map(([difficulty, stats]) => ({
            difficulty,
            correct: stats.correct,
            total: stats.total,
            accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
            label: difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
        }));
    }

    /**
     * Calculate chapter mastery levels
     * @param {Array} submissions - Submissions with populated question data
     * @returns {Object} Chapter mastery breakdown
     */
    calculateChapterMastery(submissions) {
        const chapterStats = {};

        submissions.forEach(sub => {
            if (!sub.answers) return;

            sub.answers.forEach(ans => {
                const question = ans.questionId;
                if (!question) return;

                const subject = question.subject || 'General';
                const chapter = question.chapter || 'Miscellaneous';
                const key = `${subject}|${chapter}`;

                if (!chapterStats[key]) {
                    chapterStats[key] = {
                        subject,
                        chapter,
                        correct: 0,
                        total: 0,
                        lastAttempted: sub.createdAt
                    };
                }

                chapterStats[key].total++;
                if (ans.isCorrect) chapterStats[key].correct++;

                if (new Date(sub.createdAt) > new Date(chapterStats[key].lastAttempted)) {
                    chapterStats[key].lastAttempted = sub.createdAt;
                }
            });
        });

        // Calculate accuracy and categorize
        const chapters = Object.values(chapterStats).map(ch => ({
            ...ch,
            accuracy: ch.total > 0 ? Math.round((ch.correct / ch.total) * 100) : 0
        }));

        // Categorize by mastery level
        return {
            mastered: chapters.filter(c => c.accuracy >= 85 && c.total >= 5)
                .sort((a, b) => b.accuracy - a.accuracy),
            proficient: chapters.filter(c => c.accuracy >= 65 && c.accuracy < 85 && c.total >= 3)
                .sort((a, b) => b.accuracy - a.accuracy),
            learning: chapters.filter(c => c.accuracy >= 40 && c.accuracy < 65 && c.total >= 2)
                .sort((a, b) => b.total - a.total),
            needsWork: chapters.filter(c => c.accuracy < 40 && c.total >= 2)
                .sort((a, b) => a.accuracy - b.accuracy),
            allChapters: chapters.sort((a, b) => b.total - a.total)
        };
    }

    /**
     * Calculate time management analysis
     * @param {Array} submissions - Submissions with time data
     * @returns {Object} Time analysis
     */
    calculateTimeAnalysis(submissions) {
        if (!submissions || submissions.length === 0) {
            return {
                avgTimePerTest: 0,
                avgTimePerQuestion: 0,
                fastestTest: null,
                slowestTest: null,
                timeManagementScore: 0,
                insights: []
            };
        }

        let totalTime = 0;
        let totalQuestions = 0;
        let testTimes = [];

        submissions.forEach(sub => {
            const timeTaken = sub.timeTaken || 0; // in seconds
            const questionCount = sub.answers?.length || 0;

            if (timeTaken > 0) {
                totalTime += timeTaken;
                totalQuestions += questionCount;
                testTimes.push({
                    id: sub._id,
                    title: sub.test?.title || 'Test',
                    timeTaken,
                    questionCount,
                    timePerQuestion: questionCount > 0 ? timeTaken / questionCount : 0
                });
            }
        });

        testTimes.sort((a, b) => a.timePerQuestion - b.timePerQuestion);

        const avgTimePerQuestion = totalQuestions > 0
            ? Math.round(totalTime / totalQuestions)
            : 0;

        // Generate insights
        const insights = [];
        if (avgTimePerQuestion < 60) {
            insights.push({
                type: 'warning',
                message: 'You tend to rush through questions. Consider spending more time on each.'
            });
        } else if (avgTimePerQuestion > 180) {
            insights.push({
                type: 'info',
                message: 'You take your time with questions. Try to improve speed without sacrificing accuracy.'
            });
        } else {
            insights.push({
                type: 'success',
                message: 'Your time per question is well-balanced!'
            });
        }

        // Time management score (0-100)
        const idealTimePerQuestion = 90; // 1.5 minutes
        const timeDeviation = Math.abs(avgTimePerQuestion - idealTimePerQuestion);
        const timeManagementScore = Math.max(0, 100 - (timeDeviation / idealTimePerQuestion * 50));

        return {
            avgTimePerTest: submissions.length > 0 ? Math.round(totalTime / submissions.length / 60) : 0, // in minutes
            avgTimePerQuestion, // in seconds
            avgTimePerQuestionFormatted: this.formatTime(avgTimePerQuestion),
            fastestTest: testTimes[0] || null,
            slowestTest: testTimes[testTimes.length - 1] || null,
            timeManagementScore: Math.round(timeManagementScore),
            insights
        };
    }

    formatTime(seconds) {
        if (seconds < 60) return `${seconds}s`;
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    }

    /**
     * Generate comprehensive performance report
     * @param {Object} data - All analytics data
     * @returns {Object} Complete report
     */
    generatePerformanceReport(data) {
        const { submissions, practiceTests, analytics } = data;

        const allSubmissions = [...(submissions || []), ...(practiceTests || [])];

        const growth = this.calculateGrowthTrend(allSubmissions);
        const time = this.calculateTimeAnalysis(submissions);
        const chapters = this.calculateChapterMastery(submissions);

        // Collect all answers for difficulty analysis
        const allAnswers = submissions?.flatMap(s => s.answers || []) || [];
        const difficulty = this.calculateDifficultyAnalysis(allAnswers);

        return {
            summary: {
                totalTests: allSubmissions.length,
                avgAccuracy: analytics?.overallAccuracy || 0,
                strongestSubject: analytics?.subjectPerformance?.[0]?.subject || 'N/A',
                weakestSubject: analytics?.subjectPerformance?.slice(-1)[0]?.subject || 'N/A',
                trend: growth.trend,
                improvementRate: growth.improvementRate
            },
            growth,
            time,
            chapters,
            difficulty,
            generatedAt: new Date().toISOString()
        };
    }
}

// Singleton instance
const analyticsService = new AnalyticsService();
export default analyticsService;
