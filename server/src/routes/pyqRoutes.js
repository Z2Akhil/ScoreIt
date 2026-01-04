import express from 'express';
import {
    getPYQs,
    getPYQById,
    createPYQ,
    updatePYQ,
    deletePYQ
} from '../controllers/pyqController.js';
import { protect, teacherOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getPYQs);
router.get('/:id', getPYQById);

// Teacher/Admin only routes
router.post('/', protect, teacherOnly, createPYQ);
router.put('/:id', protect, teacherOnly, updatePYQ);
router.delete('/:id', protect, teacherOnly, deletePYQ);

export default router;
