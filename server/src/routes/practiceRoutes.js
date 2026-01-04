import express from 'express';
import {
    generatePracticeTest,
    getPracticeTest,
    submitPracticeTest,
    getPracticeHistory
} from '../controllers/practiceController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', protect, generatePracticeTest);
router.get('/history', protect, getPracticeHistory);
router.get('/:id', protect, getPracticeTest);
router.post('/:id/submit', protect, submitPracticeTest);

export default router;
