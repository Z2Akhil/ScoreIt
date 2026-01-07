import Submission from '../models/Submission.js';
import Test from '../models/Test.js';
import Question from '../models/Question.js';

// @desc    Start a new test attempt
// @route   POST /api/submissions/start
// @access  Private (Student)
export const startTest = async (req, res) => {
    const { testId } = req.body;

    try {
        const test = await Test.findById(testId);
        if (!test) {
            return res.status(404).json({ message: 'Test not found' });
        }

        // Check for expiry
        if (test.expiryDate) {
            const now = new Date();
            let expiryDateTime = new Date(test.expiryDate);

            if (test.expiryTime) {
                const [hours, minutes] = test.expiryTime.split(':');
                expiryDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
            } else {
                expiryDateTime.setHours(23, 59, 59, 999);
            }

            if (now > expiryDateTime) {
                return res.status(400).json({ message: 'Test has expired' });
            }
        }

        // Check for duplicate attempts
        const existingSubmission = await Submission.findOne({
            student: req.user._id,
            test: testId,
            status: { $in: ['ongoing', 'evaluated'] }
        });

        if (existingSubmission) {
            return res.status(400).json({
                message: 'You have already attempted or are currently attempting this test',
                submissionId: existingSubmission._id
            });
        }

        const submission = await Submission.create({
            student: req.user._id,
            test: testId,
            status: 'ongoing',
            startTime: new Date()
        });

        res.status(201).json(submission);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Submit test answers and evaluate
// @route   POST /api/submissions/submit/:id
// @access  Private (Student)
export const submitTest = async (req, res) => {
    const { answers } = req.body; // Array of { questionId, selectedOption }

    try {
        const submission = await Submission.findById(req.params.id).populate('test');
        if (!submission) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        // Verify student owns this submission
        if (submission.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to submit this test' });
        }

        const testQuestions = await Question.find({ test: submission.test._id });

        // Calculate total possible marks
        const totalPossibleMarks = testQuestions.reduce((sum, q) => sum + q.marks, 0);

        let totalScore = 0;
        const evaluatedAnswers = answers.map(ans => {
            const question = testQuestions.find(q => q._id.toString() === ans.questionId);
            let isCorrect = false;
            let marksObtained = 0;

            if (question) {
                // Handle different answer types
                if (Array.isArray(question.correctAnswer)) {
                    // MCQ Multiple
                    const userAns = Array.isArray(ans.selectedOption) ? ans.selectedOption : [];
                    isCorrect = JSON.stringify([...question.correctAnswer].sort()) === JSON.stringify([...userAns].sort());
                } else if (question.type === 'numeric') {
                    // Numeric - compare as numbers with tolerance
                    const correctNum = parseFloat(question.correctAnswer);
                    const userNum = parseFloat(ans.selectedOption);
                    isCorrect = Math.abs(correctNum - userNum) < 0.01;
                } else {
                    // MCQ Single
                    isCorrect = question.correctAnswer === ans.selectedOption;
                }

                if (isCorrect) {
                    marksObtained = question.marks;
                    totalScore += question.marks;
                } else if (ans.selectedOption !== null && ans.selectedOption !== undefined && ans.selectedOption !== '') {
                    // Only apply negative marks if answer was attempted
                    marksObtained = -(question.negativeMarks || 0);
                    totalScore -= (question.negativeMarks || 0);
                }
            }

            return {
                questionId: ans.questionId,
                selectedOption: ans.selectedOption,
                isCorrect,
                marksObtained
            };
        });

        // Calculate time taken in seconds
        const endTime = new Date();
        const timeTaken = Math.round((endTime - new Date(submission.startTime)) / 1000);

        // Calculate percentage
        const percentage = totalPossibleMarks > 0 ? Math.round((totalScore / totalPossibleMarks) * 100) : 0;

        submission.answers = evaluatedAnswers;
        submission.score = Math.max(0, totalScore); // Ensure score doesn't go negative
        submission.totalMarks = totalPossibleMarks;
        submission.percentage = Math.max(0, percentage);
        submission.timeTaken = timeTaken;
        submission.status = 'evaluated';
        submission.endTime = endTime;

        await submission.save();

        res.json(submission);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get results for current student
// @route   GET /api/submissions/my-results
// @access  Private (Student)
export const getMyResults = async (req, res) => {
    try {
        const results = await Submission.find({ student: req.user._id })
            .populate('test')
            .sort({ createdAt: -1 });
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get results for a specific test (for teachers)
// @route   GET /api/submissions/test/:testId
// @access  Private (Teacher)
export const getTestAnalytics = async (req, res) => {
    try {
        const submissions = await Submission.find({ test: req.params.testId })
            .populate('student', 'name email classBatch')
            .sort({ score: -1 });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a specific submission by ID
// @route   GET /api/submissions/:id
// @access  Private (Student - own submissions only)
export const getSubmissionById = async (req, res) => {
    try {
        const submission = await Submission.findById(req.params.id)
            .populate('test')
            .populate({
                path: 'answers.questionId',
                model: 'Question'
            });

        if (!submission) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        // Verify student owns this submission OR user is the teacher of this test
        const isStudent = submission.student.toString() === req.user._id.toString();
        const isTeacher = req.user.role === 'teacher' && submission.test.teacher.toString() === req.user._id.toString();

        if (!isStudent && !isTeacher) {
            return res.status(403).json({ message: 'Not authorized to view this submission' });
        }

        res.json(submission);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get student analytics (subject/chapter-wise performance)
// @route   GET /api/submissions/analytics
// @access  Private (Student)
export const getStudentAnalytics = async (req, res) => {
    try {
        // Get all student submissions
        const submissions = await Submission.find({
            student: req.user._id,
            status: 'evaluated'
        }).populate({
            path: 'test',
            select: 'subjects chapters examType'
        }).populate({
            path: 'answers.questionId',
            model: 'Question',
            select: 'subject chapter type correctAnswer'
        });

        // Calculate subject-wise performance
        const subjectStats = {};
        const chapterStats = {};

        submissions.forEach(sub => {
            if (!sub.answers || !sub.test) return;

            sub.answers.forEach(answer => {
                const question = answer.questionId;
                if (!question) return;

                const subject = question.subject || sub.test.subjects?.[0] || 'General';
                const chapter = question.chapter || 'Miscellaneous';

                // Subject stats
                if (!subjectStats[subject]) {
                    subjectStats[subject] = { correct: 0, total: 0 };
                }
                subjectStats[subject].total++;
                if (answer.isCorrect) subjectStats[subject].correct++;

                // Chapter stats
                const chapterKey = `${subject}|${chapter}`;
                if (!chapterStats[chapterKey]) {
                    chapterStats[chapterKey] = { subject, chapter, correct: 0, total: 0 };
                }
                chapterStats[chapterKey].total++;
                if (answer.isCorrect) chapterStats[chapterKey].correct++;
            });
        });

        // Convert to arrays with percentages
        const subjectPerformance = Object.entries(subjectStats).map(([subject, stats]) => ({
            subject,
            correct: stats.correct,
            total: stats.total,
            accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
        })).sort((a, b) => b.accuracy - a.accuracy);

        const chapterPerformance = Object.values(chapterStats).map(ch => ({
            ...ch,
            accuracy: ch.total > 0 ? Math.round((ch.correct / ch.total) * 100) : 0
        })).sort((a, b) => b.total - a.total);

        // Calculate overall stats
        const totalSubmissions = submissions.length;
        const overallCorrect = Object.values(subjectStats).reduce((acc, s) => acc + s.correct, 0);
        const overallTotal = Object.values(subjectStats).reduce((acc, s) => acc + s.total, 0);

        res.json({
            totalSubmissions,
            overallAccuracy: overallTotal > 0 ? Math.round((overallCorrect / overallTotal) * 100) : 0,
            totalQuestions: overallTotal,
            subjectPerformance,
            chapterPerformance: chapterPerformance.slice(0, 10), // Top 10 chapters
            weakAreas: chapterPerformance.filter(ch => ch.accuracy < 60 && ch.total >= 3).slice(0, 5),
            strongAreas: chapterPerformance.filter(ch => ch.accuracy >= 80 && ch.total >= 3).slice(0, 5)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
