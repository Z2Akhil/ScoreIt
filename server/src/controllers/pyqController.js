import PYQ from '../models/PYQ.js';

// @desc    Get all PYQs with filtering
// @route   GET /api/pyqs
// @access  Public
export const getPYQs = async (req, res) => {
    const { examType, subject, chapter, year, difficulty, search } = req.query;
    const query = {};

    if (examType) query.examType = examType;
    if (subject) query.subject = subject;
    if (chapter) query.chapter = chapter;
    if (year) query.year = parseInt(year);
    if (difficulty) query.difficulty = difficulty;

    if (search) {
        query.$or = [
            { questionText: { $regex: search, $options: 'i' } },
            { tags: { $in: [new RegExp(search, 'i')] } },
            { source: { $regex: search, $options: 'i' } }
        ];
    }

    try {
        const pyqs = await PYQ.find(query).sort({ year: -1 });
        res.json(pyqs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get PYQ by ID
// @route   GET /api/pyqs/:id
// @access  Public
export const getPYQById = async (req, res) => {
    try {
        const pyq = await PYQ.findById(req.params.id);
        if (!pyq) {
            return res.status(404).json({ message: 'PYQ not found' });
        }
        res.json(pyq);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new PYQ
// @route   POST /api/pyqs
// @access  Private (Teacher/Admin)
export const createPYQ = async (req, res) => {
    try {
        const pyq = await PYQ.create(req.body);
        res.status(201).json(pyq);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update PYQ
// @route   PUT /api/pyqs/:id
// @access  Private (Teacher/Admin)
export const updatePYQ = async (req, res) => {
    try {
        const pyq = await PYQ.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!pyq) {
            return res.status(404).json({ message: 'PYQ not found' });
        }
        res.json(pyq);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete PYQ
// @route   DELETE /api/pyqs/:id
// @access  Private (Teacher/Admin)
export const deletePYQ = async (req, res) => {
    try {
        const pyq = await PYQ.findByIdAndDelete(req.params.id);
        if (!pyq) {
            return res.status(404).json({ message: 'PYQ not found' });
        }
        res.json({ message: 'PYQ removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Bulk create PYQs
// @route   POST /api/pyqs/bulk
// @access  Private (Teacher/Admin)
export const bulkCreatePYQs = async (req, res) => {
    try {
        const pyqs = await PYQ.insertMany(req.body);
        res.status(201).json(pyqs);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
