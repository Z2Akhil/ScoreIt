import express from 'express';
import {
    registerStudent,
    registerTeacher,
    loginUser,
    getUserProfile
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerStudent);
router.post('/register/teacher', registerTeacher);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);

export default router;
