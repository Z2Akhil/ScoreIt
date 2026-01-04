/**
 * AI Controller
 * Handles AI-powered features:
 * - Question Generation
 * - Solution Generation
 * - Performance Analysis
 * - Study Plan Generation
 */

import aiService from '../services/aiService.js';
import PYQ from '../models/PYQ.js';
import Submission from '../models/Submission.js';
import PracticeTest from '../models/PracticeTest.js';

// @desc    Check AI service status
// @route   GET /api/ai/status
// @access  Public
export const getAIStatus = async (req, res) => {
    try {
        const providerInfo = aiService.getProviderInfo();
        res.json({
            success: true,
            ...providerInfo,
            message: providerInfo.available ? 'AI service is operational' : 'AI service is not configured'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Generate questions using AI
// @route   POST /api/ai/generate-questions
// @access  Private (Teacher/Student)
export const generateQuestions = async (req, res) => {
    const {
        subject,
        chapter,
        chapters: chaptersArr,
        examType,
        difficulty,
        count = 1,
        questionType = 'mcq_single',
        saveToDatabase = false
    } = req.body;

    // Validate required fields
    if (!subject || (!chapter && !chaptersArr)) {
        return res.status(400).json({
            success: false,
            message: 'Subject and at least one chapter/topic are required'
        });
    }

    // Determine the chapter context
    let chapterContext = '';
    if (chapter) {
        chapterContext = chapter;
    } else if (Array.isArray(chaptersArr)) {
        chapterContext = chaptersArr.join(', ');
    } else if (chaptersArr) {
        chapterContext = chaptersArr;
    }

    if (!aiService.isAvailable()) {
        return res.status(503).json({
            success: false,
            message: 'AI service is not configured. Please set up GROQ_API_KEY or OPENROUTER_API_KEY.'
        });
    }

    try {
        let questions;
        const generationParams = {
            subject,
            chapter: chapterContext,
            examType: examType || 'jee',
            difficulty: difficulty || 'medium',
            questionType: Array.isArray(req.body.questionTypes) ? req.body.questionTypes[0] : questionType
        };

        if (parseInt(count) === 1) {
            // Generate single question
            const result = await aiService.generateQuestion(generationParams);
            if (!result.success) {
                return res.status(500).json({
                    success: false,
                    message: result.error?.message || 'Failed to generate question',
                    error: result.error
                });
            }
            questions = [result.data];
        } else {
            // Generate batch questions (service caps at 12 for token safety)
            const result = await aiService.generateBatchQuestions(generationParams, parseInt(count));
            if (!result.success) {
                return res.status(500).json({
                    success: false,
                    message: result.error?.message || 'Failed to generate questions',
                    error: result.error
                });
            }
            questions = result.data;
        }

        // Optionally save to database
        if (saveToDatabase && questions.length > 0) {
            const savedQuestions = await PYQ.insertMany(questions);
            return res.status(201).json({
                success: true,
                message: `Generated and saved ${savedQuestions.length} question(s)`,
                questions: savedQuestions,
                savedToDatabase: true
            });
        }

        res.status(200).json({
            success: true,
            message: `Generated ${questions.length} question(s)`,
            questions,
            savedToDatabase: false
        });
    } catch (error) {
        console.error('Question generation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate questions: ' + error.message
        });
    }
};

// @desc    Generate detailed solution for a question
// @route   POST /api/ai/generate-solution
// @access  Private (Student)
export const generateSolution = async (req, res) => {
    const { questionId, questionText, options, correctAnswer, subject, chapter, examType } = req.body;

    if (!aiService.isAvailable()) {
        return res.status(503).json({
            success: false,
            message: 'AI service is not configured'
        });
    }

    try {
        let question;

        // If questionId provided, fetch from database
        if (questionId) {
            question = await PYQ.findById(questionId);
            if (!question) {
                return res.status(404).json({
                    success: false,
                    message: 'Question not found'
                });
            }
        } else if (questionText) {
            // Use provided question data
            question = {
                questionText,
                options: options || [],
                correctAnswer,
                subject: subject || 'Not specified',
                chapter: chapter || 'Not specified',
                examType: examType || 'jee'
            };
        } else {
            return res.status(400).json({
                success: false,
                message: 'Either questionId or questionText is required'
            });
        }

        const solutionResult = await aiService.generateDetailedSolution(question);

        if (solutionResult.success && solutionResult.data) {
            // Optionally update the question in database with new solution
            if (questionId && solutionResult.data) {
                await PYQ.findByIdAndUpdate(questionId, {
                    explanation: JSON.stringify(solutionResult.data)
                });
            }

            res.json({
                success: true,
                question: {
                    _id: question._id,
                    questionText: question.questionText,
                    options: question.options,
                    correctAnswer: question.correctAnswer
                },
                solution: solutionResult.data
            });
        } else {
            res.status(500).json({
                success: false,
                message: solutionResult.error?.message || 'Solution generation failed',
                error: solutionResult.error
            });
        }
    } catch (error) {
        console.error('Solution generation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate solution: ' + error.message
        });
    }
};

// @desc    Analyze student performance
// @route   GET /api/ai/analyze-performance
// @access  Private (Student)
export const analyzePerformance = async (req, res) => {
    if (!aiService.isAvailable()) {
        return res.status(503).json({
            success: false,
            message: 'AI service is not configured'
        });
    }

    try {
        // Fetch student's test submissions
        const testSubmissions = await Submission.find({
            student: req.user._id,
            status: 'evaluated'
        }).populate('test').sort({ createdAt: -1 }).limit(50);

        // Fetch practice test history
        const practiceTests = await PracticeTest.find({
            student: req.user._id,
            status: 'completed'
        }).sort({ createdAt: -1 }).limit(50);

        // Combine all submissions
        const allSubmissions = [
            ...testSubmissions.map(s => ({
                type: 'test',
                score: s.score,
                totalMarks: s.totalMarks,
                percentage: s.percentage,
                answers: s.answers,
                createdAt: s.createdAt
            })),
            ...practiceTests.map(p => ({
                type: 'practice',
                score: p.score,
                totalMarks: p.config?.numQuestions * 4 || 40,
                percentage: p.score ? (p.score / (p.config?.numQuestions * 4 || 40)) * 100 : 0,
                answers: p.answers,
                createdAt: p.createdAt
            }))
        ];

        if (allSubmissions.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'No test history found. Take some tests to get performance analysis.',
                performanceData: null,
                analysis: null
            });
        }

        const analysisResult = await aiService.analyzeStudentPerformance(allSubmissions, {
            name: req.user.name,
            classBatch: req.user.classBatch
        });

        res.json({
            success: analysisResult.success,
            performanceData: analysisResult.data?.performanceData || null,
            analysis: analysisResult.data?.analysis || null,
            testCount: allSubmissions.length,
            generatedAt: analysisResult.data?.generatedAt || new Date().toISOString(),
            error: analysisResult.error || null
        });
    } catch (error) {
        console.error('Performance analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze performance: ' + error.message
        });
    }
};

// @desc    Generate personalized study plan
// @route   POST /api/ai/study-plan
// @access  Private (Student)
export const generateStudyPlan = async (req, res) => {
    const { targetExam, availableDays, hoursPerDay, weakAreas } = req.body;

    if (!aiService.isAvailable()) {
        return res.status(503).json({
            success: false,
            message: 'AI service is not configured'
        });
    }

    try {
        // If weakAreas not provided, try to detect from submission history
        let detectedWeakAreas = weakAreas;

        if (!weakAreas || weakAreas.length === 0) {
            // Fetch recent submissions to detect weak areas
            const submissions = await Submission.find({
                student: req.user._id,
                status: 'evaluated'
            }).limit(20);

            // Basic weak area detection (simplified)
            // In a full implementation, you'd analyze answer patterns
            detectedWeakAreas = [];
        }

        // Note: generateStudyPlan is not yet implemented, returns NOT_IMPLEMENTED error
        res.status(501).json({
            success: false,
            message: 'Study plan generation is not yet implemented',
            error: { code: 'NOT_IMPLEMENTED', message: 'Feature pending' }
        });
    } catch (error) {
        console.error('Study plan generation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate study plan: ' + error.message
        });
    }
};

// @desc    Get AI-generated question explanation (quick lookup)
// @route   GET /api/ai/explanation/:questionId
// @access  Private (Student)
export const getQuestionExplanation = async (req, res) => {
    try {
        const question = await PYQ.findById(req.params.questionId);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: 'Question not found'
            });
        }

        // Check if explanation exists
        if (question.explanation) {
            // Try to parse if it's JSON (enhanced explanation)
            try {
                const parsedExplanation = JSON.parse(question.explanation);
                return res.json({
                    success: true,
                    questionId: question._id,
                    explanation: parsedExplanation,
                    isEnhanced: true
                });
            } catch {
                // Plain text explanation
                return res.json({
                    success: true,
                    questionId: question._id,
                    explanation: question.explanation,
                    isEnhanced: false
                });
            }
        }

        // Generate explanation if not exists and AI is available
        if (aiService.isAvailable()) {
            const solutionResult = await aiService.generateDetailedSolution(question);

            if (solutionResult.success && solutionResult.data) {
                // Save for future use
                await PYQ.findByIdAndUpdate(question._id, {
                    explanation: JSON.stringify(solutionResult.data)
                });

                return res.json({
                    success: true,
                    questionId: question._id,
                    explanation: solutionResult.data,
                    isEnhanced: true,
                    freshlyGenerated: true
                });
            }
        }

        res.status(404).json({
            success: false,
            message: 'No explanation available for this question'
        });
    } catch (error) {
        console.error('Explanation fetch error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
