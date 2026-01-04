import mongoose from 'mongoose';

const testSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    hexCode: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },
    duration: {
        type: Number, // in minutes
        required: true
    },
    totalMarks: {
        type: Number
    },
    examType: {
        type: String,
        enum: ['boards', 'jee', 'neet', 'wbjee'],
        required: true
    },
    classBatch: {
        type: String,
        required: true
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard', 'mixed'],
        default: 'medium'
    },
    subjects: [{
        type: String
    }],
    chapters: [{
        type: String
    }],
    expiryDate: {
        type: Date
    },
    expiryTime: {
        type: String // Format HH:mm
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'published'
    }
}, {
    timestamps: true
});

const Test = mongoose.model('Test', testSchema);
export default Test;
