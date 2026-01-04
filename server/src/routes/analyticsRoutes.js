/**
 * Analytics Routes
 * Endpoints for advanced student performance analytics
 */

import express from 'express';
import { protect } from '../middleware/auth.js';
import {
    getDashboardAnalytics,
    getGrowthAnalytics,
    getChapterAnalytics,
    getRankingAnalytics,
    getDifficultyAnalytics,
    getTimeAnalytics,
    getPerformanceReport
} from '../controllers/analyticsController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Dashboard overview
router.get('/dashboard', getDashboardAnalytics);

// Growth and trends
router.get('/growth', getGrowthAnalytics);

// Chapter-wise mastery
router.get('/chapters', getChapterAnalytics);

// Batch ranking
router.get('/ranking', getRankingAnalytics);

// Difficulty analysis
router.get('/difficulty', getDifficultyAnalytics);

// Time management
router.get('/time', getTimeAnalytics);

// Comprehensive report
router.get('/report', getPerformanceReport);

export default router;
