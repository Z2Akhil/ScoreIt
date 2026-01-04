import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    test: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Test',
        required: true
    },
    answers: [{
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Question'
        },
        selectedOption: mongoose.Schema.Types.Mixed,
        isCorrect: Boolean,
        marksObtained: Number
    }],
    score: {
        type: Number,
        default: 0
    },
    totalMarks: {
        type: Number,
        default: 0
    },
    percentage: {
        type: Number,
        default: 0
    },
    timeTaken: {
        type: Number, // in seconds
        default: 0
    },
    status: {
        type: String,
        enum: ['ongoing', 'submitted', 'evaluated'],
        default: 'ongoing'
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for faster student/test queries
submissionSchema.index({ student: 1, test: 1 });
submissionSchema.index({ test: 1, score: -1 });

const Submission = mongoose.model('Submission', submissionSchema);
export default Submission;
