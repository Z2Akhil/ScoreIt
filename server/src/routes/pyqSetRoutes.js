
import express from 'express';
import { getPYQSets, getPYQSetById } from '../controllers/pyqSetController.js';

const router = express.Router();

router.get('/', getPYQSets);
router.get('/:id', getPYQSetById);

export default router;
