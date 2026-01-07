
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import PYQ from '../models/PYQ.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Configure environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const samplePYQs = [
    // JEE Physics - Mechanics
    {
        questionText: "A particle is moving with speed v = b√x along positive x-axis. Calculate the speed of the particle at t = τ (assume that the particle is at origin at t = 0).",
        questionType: "mcq_single",
        options: [
            { text: "b²τ/2", isCorrect: true },
            { text: "b²τ", isCorrect: false },
            { text: "bτ", isCorrect: false },
            { text: "bτ/2", isCorrect: false }
        ],
        correctAnswer: 0,
        explanation: "v = dx/dt = b√x => dx/√x = b dt. Integrating from 0 to x and 0 to t: 2√x = bt => √x = bt/2 => v = b(bt/2) = b²t/2. At t = τ, v = b²τ/2.",
        difficulty: "medium",
        examType: "jee",
        subject: "Physics",
        chapter: "Mechanics",
        year: 2019,
        source: "JEE Main 2019",
        marks: 4,
        negativeMarks: 1
    },
    // NEET Biology - Botany
    {
        questionText: "Which of the following plants is monoecious?",
        questionType: "mcq_single",
        options: [
            { text: "Carica papaya", isCorrect: false },
            { text: "Chara", isCorrect: true },
            { text: "Marchantia polymorpha", isCorrect: false },
            { text: "Cycas circinalis", isCorrect: false }
        ],
        correctAnswer: 1,
        explanation: "Chara is a monoecious plant because both male (antheridium) and female (oogonium) sex organs are present on the same plant. Papaya and Cycas are dioecious.",
        difficulty: "medium",
        examType: "neet",
        subject: "Biology",
        chapter: "Botany",
        year: 2021,
        source: "NEET 2021",
        marks: 4,
        negativeMarks: 1
    },
    // WBJEE Mathematics - Calculus
    {
        questionText: "The value of lim(x→0) (e^x - 1 - x) / x² is:",
        questionType: "mcq_single",
        options: [
            { text: "1", isCorrect: false },
            { text: "1/2", isCorrect: true },
            { text: "0", isCorrect: false },
            { text: "Does not exist", isCorrect: false }
        ],
        correctAnswer: 1,
        explanation: "Using L'Hospital's rule twice: lim(x→0) (e^x - 1)/2x = lim(x→0) e^x/2 = 1/2. Alternatively using expansion of e^x.",
        difficulty: "easy",
        examType: "wbjee",
        subject: "Mathematics",
        chapter: "Calculus",
        year: 2020,
        source: "WBJEE 2020",
        marks: 2,
        negativeMarks: 0.5
    },
    // JEE Chemistry - Organic (Image based example)
    {
        questionText: "Identify the major product formed in the following reaction:",
        questionImageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Friedel-Crafts-Benzene-Alkylation-Mechanism.png/640px-Friedel-Crafts-Benzene-Alkylation-Mechanism.png", // Placeholder for mechanism reaction
        questionType: "mcq_single",
        options: [
            { text: "Toluene", isCorrect: false },
            { text: "Ethylbenzene", isCorrect: true },
            { text: "Propylbenzene", isCorrect: false },
            { text: "Butylbenzene", isCorrect: false }
        ],
        correctAnswer: 1,
        explanation: "Friedel-Crafts alkylation of benzene with ethyl chloride in presence of AlCl3 gives Ethylbenzene.",
        difficulty: "medium",
        examType: "jee",
        subject: "Chemistry",
        chapter: "Organic Chemistry",
        year: 2018,
        source: "JEE Advanced 2018",
        marks: 4,
        negativeMarks: 1
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // Clear existing PYQs? Maybe not, just add if not exists.
        // For development, let's clear for clean state or just append.
        // Let's clear to ensure we don't have duplicates for this demo.
        await PYQ.deleteMany({ source: { $in: ["JEE Main 2019", "NEET 2021", "WBJEE 2020", "JEE Advanced 2018"] } });

        await PYQ.insertMany(samplePYQs);
        console.log('PYQs Seeded Successfully');

        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedDB();
