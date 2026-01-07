import mongoose from 'mongoose';

const pyqSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: true,
        trim: true
    },
    questionType: {
        type: String,
        enum: ['mcq_single', 'mcq_multiple', 'numeric', 'subjective'],
        required: true
    },
    options: [{
        text: String,
        isCorrect: Boolean,
        explanation: String
    }],
    correctAnswer: {
        type: mongoose.Schema.Types.Mixed // String for numeric/subjective, Number for MCQ (index), Array for MCQ-multiple
    },
    marks: {
        type: Number,
        default: 4
    },
    negativeMarks: {
        type: Number,
        default: 1
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
    },
    examType: {
        type: String,
        enum: ['boards', 'jee', 'neet', 'wbjee'],
        required: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    chapter: {
        type: String,
        required: true,
        trim: true
    },
    year: {
        type: Number,
        required: true
    },
    tags: [{
        type: String
    }],
    explanation: {
        type: String
    },
    aiGenerated: {
        type: Boolean,
        default: false
    },
    source: {
        type: String // e.g., "JEE Main 2021"
    },
    questionImageUrl: {
        type: String // URL to question image if any
    },
    solutionImageUrl: {
        type: String // URL to solution image if any
    }
}, {
    timestamps: true
});

// Indexes for faster searching
pyqSchema.index({ examType: 1, subject: 1, chapter: 1 });
pyqSchema.index({ year: 1 });
pyqSchema.index({ tags: 1 });

const PYQ = mongoose.model('PYQ', pyqSchema);
export default PYQ;
