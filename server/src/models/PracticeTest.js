import mongoose from 'mongoose';

const practiceTestSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    config: {
        examType: String,
        subjects: [String],
        chapters: [String],
        difficulty: String,
        numQuestions: Number
    },
    questions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PYQ'
    }],
    answers: [{
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'PYQ'
        },
        selectedOption: mongoose.Schema.Types.Mixed,
        isCorrect: Boolean,
        marksObtained: Number
    }],
    score: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['ongoing', 'completed'],
        default: 'ongoing'
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    },
    duration: {
        type: Number // in minutes
    }
}, {
    timestamps: true
});

const PracticeTest = mongoose.model('PracticeTest', practiceTestSchema);
export default PracticeTest;
