import PracticeTest from '../models/PracticeTest.js';
import PYQ from '../models/PYQ.js';
import aiService from '../services/aiService.js';

// @desc    Generate a new practice test
// @route   POST /api/practice/generate
// @access  Private (Student)
export const generatePracticeTest = async (req, res) => {
    const { examType, subjects, chapters, difficulty, numQuestions, duration } = req.body;

    try {
        const totalTargetCount = numQuestions || 15;
        const subjectsList = subjects && subjects.length > 0 ? subjects : ['Physics', 'Chemistry', 'Mathematics'];
        const questionsPerSubject = Math.floor(totalTargetCount / subjectsList.length);
        let extraQuestions = totalTargetCount % subjectsList.length;

        let allQuestions = [];
        const subjectOrder = ['physics', 'chemistry', 'mathematics', 'biology'];

        for (const subject of subjectsList) {
            let countForThisSubject = questionsPerSubject + (extraQuestions > 0 ? 1 : 0);
            if (extraQuestions > 0) extraQuestions--;

            if (countForThisSubject === 0) continue;

            // Build query for this subject
            const query = {};
            if (examType) {
                if (examType === 'wbjee') {
                    query.examType = { $in: ['wbjee', 'jee'] };
                } else {
                    query.examType = examType;
                }
            }

            query.subject = new RegExp(`^${subject}$`, 'i');

            const subjectChapters = chapters && chapters[subject] ? chapters[subject] : [];
            const chapterRegexes = subjectChapters.length > 0
                ? subjectChapters.map(c => new RegExp(`^${c}$`, 'i'))
                : [];

            if (chapterRegexes.length > 0) query.chapter = { $in: chapterRegexes };
            if (difficulty && difficulty !== 'mixed') query.difficulty = difficulty;

            // Step 1: Fetch from DB (with chapter match)
            let subjectQuestions = await PYQ.aggregate([
                { $match: query },
                { $sample: { size: countForThisSubject } }
            ]);

            // Step 2: Fallback (without chapter match)
            if (subjectQuestions.length < countForThisSubject && chapterRegexes.length > 0) {
                const needed = countForThisSubject - subjectQuestions.length;
                const existingIds = subjectQuestions.map(q => q._id);

                const fallbackQuery = { ...query };
                delete fallbackQuery.chapter;
                fallbackQuery._id = { $nin: existingIds };

                const additional = await PYQ.aggregate([
                    { $match: fallbackQuery },
                    { $sample: { size: needed } }
                ]);
                subjectQuestions = [...subjectQuestions, ...additional];
            }

            // Step 3: AI Fallback for this subject
            if (subjectQuestions.length < countForThisSubject && aiService.isAvailable()) {
                const remainingNeeded = countForThisSubject - subjectQuestions.length;
                try {
                    const aiResult = await aiService.generateBatchQuestions({
                        subject: subject,
                        chapter: chapterRegexes.length > 0 ? Array.isArray(chapters[subject]) ? chapters[subject][0] : chapters[subject] : 'General',
                        examType: examType || 'jee',
                        difficulty: difficulty || 'medium',
                        questionType: 'mcq_single'
                    }, remainingNeeded);

                    if (aiResult.success && aiResult.data) {
                        // Save AI questions to DB so they can be populated on reload
                        const savedAiQuestions = await PYQ.insertMany(aiResult.data, { ordered: false });
                        subjectQuestions = [...subjectQuestions, ...savedAiQuestions];
                    } else {
                        console.error(`AI Fallback failed for subject ${subject}:`, aiResult.error?.message || 'Unknown error');
                    }
                } catch (aiError) {
                    console.error(`AI Fallback exception for subject ${subject}:`, aiError.message);
                }
            }

            allQuestions = [...allQuestions, ...subjectQuestions];
        }

        // Final Robustness: If still short, try to pull from ANY selected subject
        if (allQuestions.length < totalTargetCount) {
            const missedCount = totalTargetCount - allQuestions.length;
            const existingIds = allQuestions.filter(q => q._id).map(q => q._id);

            const genericQuery = {
                subject: { $in: subjectsList.map(s => new RegExp(`^${s}$`, 'i')) },
                _id: { $nin: existingIds }
            };
            if (examType) genericQuery.examType = examType;

            const extraFromDB = await PYQ.aggregate([
                { $match: genericQuery },
                { $sample: { size: missedCount } }
            ]);
            allQuestions = [...allQuestions, ...extraFromDB];
        }

        // Sort questions by Subject Order: Physics -> Chemistry -> Mathematics
        allQuestions.sort((a, b) => {
            const indexA = subjectOrder.indexOf(a.subject.toLowerCase());
            const indexB = subjectOrder.indexOf(b.subject.toLowerCase());
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;
            return a.subject.localeCompare(b.subject);
        });

        if (allQuestions.length === 0) {
            return res.status(404).json({ message: 'No questions found and AI generation failed' });
        }

        const practiceTest = await PracticeTest.create({
            student: req.user._id,
            config: { examType, subjects, chapters, difficulty, numQuestions: allQuestions.length },
            questions: allQuestions.map(q => q._id),
            duration: duration || 60,
            status: 'ongoing',
            startTime: new Date()
        });

        res.status(201).json({
            test: practiceTest,
            questions: allQuestions.map(q => {
                const { correctAnswer, ...rest } = q;
                return rest;
            })
        });
    } catch (error) {
        console.error('Practice Generation Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a specific practice test
// @route   GET /api/practice/:id
// @access  Private (Student)
export const getPracticeTest = async (req, res) => {
    try {
        const test = await PracticeTest.findById(req.params.id).populate('questions');
        if (!test) {
            return res.status(404).json({ message: 'Practice test not found' });
        }

        if (test.student.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json(test);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Submit practice test answers
// @route   POST /api/practice/:id/submit
// @access  Private (Student)
export const submitPracticeTest = async (req, res) => {
    const { answers } = req.body;

    try {
        const test = await PracticeTest.findById(req.params.id).populate('questions');
        if (!test) {
            return res.status(404).json({ message: 'Practice test not found' });
        }

        let totalScore = 0;
        const evaluatedAnswers = answers.map(ans => {
            const question = test.questions.find(q => q._id.toString() === ans.questionId);
            let isCorrect = false;

            if (question) {
                // MCQ Single: correctAnswer is index (Number)
                // MCQ Multiple: correctAnswer is Array
                // Numeric: correctAnswer is Number/String
                if (Array.isArray(question.correctAnswer)) {
                    isCorrect = JSON.stringify(question.correctAnswer.sort()) === JSON.stringify(ans.selectedOption.sort());
                } else {
                    isCorrect = String(question.correctAnswer) === String(ans.selectedOption);
                }

                if (isCorrect) {
                    totalScore += question.marks;
                } else {
                    totalScore -= (question.negativeMarks || 0);
                }
            }

            return {
                ...ans,
                isCorrect,
                marksObtained: isCorrect ? question.marks : -(question.negativeMarks || 0)
            };
        });

        test.answers = evaluatedAnswers;
        test.score = totalScore;
        test.status = 'completed';
        test.endTime = new Date();
        await test.save();

        res.json(test);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get practice history for a student
// @route   GET /api/practice/history
// @access  Private (Student)
export const getPracticeHistory = async (req, res) => {
    try {
        const history = await PracticeTest.find({ student: req.user._id })
            .sort({ createdAt: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
