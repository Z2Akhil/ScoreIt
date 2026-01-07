import express from 'express';
import {
    createTest,
    getTeacherTests,
    getTestByCode,
    getTestDetails,
    updateTest,
    deleteTest,
    getTeacherAnalytics,
    checkCodeAvailability
} from '../controllers/testController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
    .post(protect, authorize('teacher'), createTest);

router.get('/teacher', protect, authorize('teacher'), getTeacherTests);
router.get('/analytics', protect, authorize('teacher'), getTeacherAnalytics);
router.get('/check-code/:code', protect, authorize('teacher'), checkCodeAvailability);
router.get('/code/:code', protect, getTestByCode);

router.route('/:id')
    .get(protect, getTestDetails)
    .put(protect, authorize('teacher'), updateTest)
    .delete(protect, authorize('teacher'), deleteTest);

export default router;

