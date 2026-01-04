import express from 'express';
import {
    startTest,
    submitTest,
    getMyResults,
    getTestAnalytics,
    getSubmissionById,
    getStudentAnalytics
} from '../controllers/submissionController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/start', protect, startTest);
router.post('/submit/:id', protect, submitTest);
router.get('/my-results', protect, getMyResults);
router.get('/analytics', protect, getStudentAnalytics);
router.get('/test/:testId', protect, authorize('teacher'), getTestAnalytics);
router.get('/:id', protect, getSubmissionById);

export default router;
