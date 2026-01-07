import express from 'express';
import {
    getPYQs,
    getPYQById,
    createPYQ,
    updatePYQ,
    deletePYQ,
    bulkCreatePYQs
} from '../controllers/pyqController.js';
import { protect, teacherOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getPYQs);
router.get('/:id', getPYQById);

// Teacher/Admin only routes
router.post('/', protect, teacherOnly, createPYQ);
router.put('/:id', protect, teacherOnly, updatePYQ);
router.delete('/:id', protect, teacherOnly, deletePYQ);
router.post('/bulk', protect, teacherOnly, bulkCreatePYQs);

export default router;
