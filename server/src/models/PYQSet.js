import mongoose from 'mongoose';

const pyqSetSchema = new mongoose.Schema({
    examType: {
        type: String,
        required: true,
        enum: ['jee', 'neet', 'wbjee', 'boards']
    },
    year: {
        type: Number,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    questions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PYQ'
    }],
    totalQuestions: {
        type: Number,
        default: 0
    },
    durationMinutes: {
        type: Number,
        default: 180
    },
    totalMarks: {
        type: Number,
        default: 360
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

// Prevent duplicate sets for same name
pyqSetSchema.index({ name: 1 }, { unique: true });

const PYQSet = mongoose.models.PYQSet || mongoose.model('PYQSet', pyqSetSchema);

export default PYQSet;
