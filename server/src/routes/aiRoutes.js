/**
 * AI Routes
 * Endpoints for AI-powered features
 */

import express from 'express';
import { protect } from '../middleware/auth.js';
import {
    getAIStatus,
    generateQuestions,
    generateSolution,
    analyzePerformance,
    generateStudyPlan,
    getQuestionExplanation
} from '../controllers/aiController.js';

const router = express.Router();

// Public route - check AI availability
router.get('/status', getAIStatus);

// Protected routes - require authentication
router.post('/generate-questions', protect, generateQuestions);
router.post('/generate-solution', protect, generateSolution);
router.get('/analyze-performance', protect, analyzePerformance);
router.post('/study-plan', protect, generateStudyPlan);
router.get('/explanation/:questionId', protect, getQuestionExplanation);

export default router;
