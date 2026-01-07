import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
    test: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Test',
        required: true
    },
    type: {
        type: String,
        enum: ['mcq-single', 'mcq-multiple', 'numeric', 'subjective'],
        required: true
    },
    questionText: {
        type: String,
        required: true
    },
    questionImage: {
        type: String // URL or Base64
    },
    solutionImage: {
        type: String // URL or Base64 for solution explanation
    },
    options: [{
        type: String
    }],
    correctAnswer: {
        type: mongoose.Schema.Types.Mixed, // Can be index (Number) or array of indexes, or numeric value for numeric type
        required: true
    },
    marks: {
        type: Number,
        required: true,
        default: 4
    },
    negativeMarks: {
        type: Number,
        default: 0
    },
    subject: {
        type: String,
        trim: true
    },
    chapter: {
        type: String,
        trim: true
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
    },
    explanation: {
        type: String // Solution explanation for the question
    }
}, {
    timestamps: true
});

// Index for faster analytics queries
questionSchema.index({ test: 1, subject: 1, chapter: 1 });

const Question = mongoose.model('Question', questionSchema);
export default Question;
