import Test from '../models/Test.js';
import Question from '../models/Question.js';

// @desc    Create a new test with questions
// @route   POST /api/tests
// @access  Private (Teacher)
export const createTest = async (req, res) => {
    const {
        title, duration, totalMarks, examType,
        classBatch, difficulty, subjects, chapters,
        hexCode, expiryDate, expiryTime, questions
    } = req.body;

    try {
        // Enforce 6-character hex code
        if (!hexCode || hexCode.length !== 6) {
            return res.status(400).json({ message: 'Test code must be exactly 6 characters' });
        }

        const normalizedCode = hexCode.toUpperCase();

        // Check if there is an active (non-expired) test with this code
        const existingTests = await Test.find({ hexCode: normalizedCode });

        for (const existingTest of existingTests) {
            const now = new Date();
            let isExpired = false;

            if (existingTest.expiryDate) {
                let expiryDateTime = new Date(existingTest.expiryDate);
                if (existingTest.expiryTime) {
                    const [hours, minutes] = existingTest.expiryTime.split(':');
                    expiryDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
                } else {
                    expiryDateTime.setHours(23, 59, 59, 999);
                }

                if (now > expiryDateTime) {
                    isExpired = true;
                }
            } else {
                // If no expiry date, it's considered permanently active unless archived
                if (existingTest.status !== 'archived') {
                    isExpired = false;
                } else {
                    isExpired = true;
                }
            }

            if (!isExpired) {
                return res.status(400).json({
                    message: `A live test already exists with code ${normalizedCode}. Please use a different code or wait for it to expire.`
                });
            }
        }

        const calculatedTotalMarks = totalMarks || (questions && questions.length > 0
            ? questions.reduce((sum, q) => sum + (q.marks || 0), 0)
            : 0);

        const test = await Test.create({
            title,
            teacher: req.user._id,
            hexCode: normalizedCode,
            duration,
            totalMarks: calculatedTotalMarks,
            examType,
            classBatch,
            difficulty,
            subjects,
            chapters,
            expiryDate,
            expiryTime
        });

        if (test && questions && questions.length > 0) {
            const questionsWithTestId = questions.map(q => ({
                ...q,
                test: test._id
            }));
            await Question.insertMany(questionsWithTestId);
        }

        res.status(201).json(test);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all tests for a teacher
// @route   GET /api/tests/teacher
// @access  Private (Teacher)
export const getTeacherTests = async (req, res) => {
    try {
        // Aggregate to include question count for each test
        const tests = await Test.aggregate([
            { $match: { teacher: req.user._id } },
            {
                $lookup: {
                    from: 'questions',
                    localField: '_id',
                    foreignField: 'test',
                    as: 'questionsList'
                }
            },
            {
                $addFields: {
                    questionCount: { $size: '$questionsList' }
                }
            },
            {
                $project: {
                    questionsList: 0 // Remove the full questions array, keep only count
                }
            },
            { $sort: { createdAt: -1 } }
        ]);
        res.json(tests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get test by hex code (for students)
// @route   GET /api/tests/code/:code
// @access  Private (Student)
export const getTestByCode = async (req, res) => {
    try {
        const tests = await Test.find({ hexCode: req.params.code.toUpperCase() }).sort({ createdAt: -1 });

        if (!tests || tests.length === 0) {
            return res.status(404).json({ message: 'Test not found' });
        }

        // Find the most recent active (non-expired) test
        let activeTest = null;
        const now = new Date();

        for (const test of tests) {
            let isExpired = false;
            if (test.expiryDate) {
                let expiryDateTime = new Date(test.expiryDate);
                if (test.expiryTime) {
                    const [hours, minutes] = test.expiryTime.split(':');
                    expiryDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
                } else {
                    expiryDateTime.setHours(23, 59, 59, 999);
                }
                if (now > expiryDateTime) isExpired = true;
            }

            if (!isExpired && test.status !== 'archived') {
                activeTest = test;
                break;
            }
        }

        if (!activeTest) {
            return res.status(400).json({ message: 'This test code has expired or is no longer active' });
        }

        const questions = await Question.find({ test: activeTest._id }).select('-correctAnswer'); // Hide answers from students

        res.json({ test: activeTest, questions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get test with full details (for teachers)
// @route   GET /api/tests/:id
// @access  Private (Teacher)
export const getTestDetails = async (req, res) => {
    try {
        const test = await Test.findById(req.params.id);

        if (!test) {
            return res.status(404).json({ message: 'Test not found' });
        }

        // Verify teacher owns this test
        if (test.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this test' });
        }

        const questions = await Question.find({ test: test._id });

        res.json({ test, questions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a test
// @route   PUT /api/tests/:id
// @access  Private (Teacher)
export const updateTest = async (req, res) => {
    try {
        const test = await Test.findById(req.params.id);

        if (!test) {
            return res.status(404).json({ message: 'Test not found' });
        }

        if (test.teacher.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const updatedTest = await Test.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a test
// @route   DELETE /api/tests/:id
// @access  Private (Teacher)
export const deleteTest = async (req, res) => {
    try {
        const test = await Test.findById(req.params.id);

        if (!test) {
            return res.status(404).json({ message: 'Test not found' });
        }

        if (test.teacher.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Test.findByIdAndDelete(req.params.id);
        await Question.deleteMany({ test: test._id });

        res.json({ message: 'Test and associated questions removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get teacher analytics (batch-wise performance)
// @route   GET /api/tests/analytics
// @access  Private (Teacher)
export const getTeacherAnalytics = async (req, res) => {
    try {
        // Import Submission model dynamically to avoid circular dependencies
        const Submission = (await import('../models/Submission.js')).default;

        // Get all tests for this teacher
        const tests = await Test.find({ teacher: req.user._id });
        const testIds = tests.map(t => t._id);

        // Get all submissions for these tests
        const submissions = await Submission.find({
            test: { $in: testIds },
            status: 'evaluated'
        }).populate('student', 'name email classBatch');

        // Calculate batch-wise stats
        const batchStats = {};
        const testStats = {};

        submissions.forEach(sub => {
            const batch = sub.student?.classBatch || 'Unknown';
            const testId = sub.test.toString();

            // Batch stats
            if (!batchStats[batch]) {
                batchStats[batch] = { students: new Set(), totalScore: 0, totalMaxScore: 0, count: 0 };
            }
            batchStats[batch].students.add(sub.student?._id?.toString());
            batchStats[batch].totalScore += sub.score || 0;
            batchStats[batch].totalMaxScore += sub.totalMarks || 100;
            batchStats[batch].count++;

            // Test stats
            if (!testStats[testId]) {
                const test = tests.find(t => t._id.toString() === testId);
                testStats[testId] = {
                    title: test?.title || 'Unknown Test',
                    submissions: 0,
                    totalScore: 0,
                    maxScore: test?.totalMarks || 100
                };
            }
            testStats[testId].submissions++;
            testStats[testId].totalScore += sub.score || 0;
        });

        // Convert to arrays
        const batchPerformance = Object.entries(batchStats).map(([batch, stats]) => ({
            batch,
            studentCount: stats.students.size,
            submissionCount: stats.count,
            avgScore: stats.count > 0 ? Math.round(stats.totalScore / stats.count) : 0,
            avgPercentage: stats.totalMaxScore > 0 ? Math.round((stats.totalScore / stats.totalMaxScore) * 100) : 0
        })).sort((a, b) => b.studentCount - a.studentCount);

        const testPerformance = Object.entries(testStats).map(([testId, stats]) => ({
            testId,
            title: stats.title,
            submissions: stats.submissions,
            avgScore: stats.submissions > 0 ? Math.round(stats.totalScore / stats.submissions) : 0
        })).sort((a, b) => b.submissions - a.submissions);

        res.json({
            totalTests: tests.length,
            totalSubmissions: submissions.length,
            uniqueStudents: new Set(submissions.map(s => s.student?._id?.toString())).size,
            batchPerformance,
            testPerformance: testPerformance.slice(0, 10)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc    Check if a test code is available (not used by a live test)
// @route   GET /api/tests/check-code/:code
// @access  Private (Teacher)
export const checkCodeAvailability = async (req, res) => {
    try {
        const code = req.params.code.toUpperCase();

        if (code.length !== 6) {
            return res.status(400).json({ available: false, message: 'Test code must be exactly 6 characters' });
        }

        const existingTests = await Test.find({ hexCode: code });
        const now = new Date();
        let isAvailable = true;
        let activeTestTitle = '';

        for (const test of existingTests) {
            let isExpired = false;
            if (test.expiryDate) {
                let expiryDateTime = new Date(test.expiryDate);
                if (test.expiryTime) {
                    const [hours, minutes] = test.expiryTime.split(':');
                    expiryDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
                } else {
                    expiryDateTime.setHours(23, 59, 59, 999);
                }
                if (now > expiryDateTime) isExpired = true;
            } else {
                if (test.status !== 'archived') isExpired = false;
                else isExpired = true;
            }

            if (!isExpired) {
                isAvailable = false;
                activeTestTitle = test.title;
                break;
            }
        }

        if (isAvailable) {
            res.json({ available: true, message: 'Code is available' });
        } else {
            res.json({
                available: false,
                message: `Code is currently in use by a live test: "${activeTestTitle}"`
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
