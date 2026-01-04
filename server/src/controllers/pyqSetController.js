
import PYQSet from '../models/PYQSet.js';
import mongoose from 'mongoose';

// Get all available PYQ sets
export const getPYQSets = async (req, res) => {
    try {
        const { examType } = req.query;

        let query = { isActive: true };
        if (examType) {
            query.examType = examType;
        }

        const sets = await PYQSet.find(query)
            .select('name examType year totalQuestions durationMinutes totalMarks')
            .sort({ year: -1 });

        res.status(200).json({
            success: true,
            count: sets.length,
            data: sets
        });
    } catch (error) {
        console.error('Error fetching PYQ sets:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch PYQ sets',
            error: error.message
        });
    }
};

// Get a specific PYQ set with questions
export const getPYQSetById = async (req, res) => {
    try {
        const set = await PYQSet.findById(req.params.id)
            .populate('questions');

        if (!set) {
            return res.status(404).json({
                success: false,
                message: 'PYQ Set not found'
            });
        }

        res.status(200).json({
            success: true,
            data: set
        });
    } catch (error) {
        console.error('Error fetching PYQ set:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch PYQ set',
            error: error.message
        });
    }
};
