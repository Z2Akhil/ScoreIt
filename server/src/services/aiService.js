/**
 * AI Service Layer - Hardened Production Version
 * Supports Groq and OpenRouter with retry, validation, and structured logging
 */

import OpenAI from 'openai';
import Groq from 'groq-sdk';
import { z } from 'zod';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

// ============================================================================
// CONSTANTS
// ============================================================================

const MAX_BATCH_SIZE = 12; // Cap to prevent token overflow (~6k tokens for 15 hard JEE questions)
const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1000;
const LOG_CONTENT_PREVIEW_LENGTH = 200; // Truncate LLM responses in logs for security

// Subject ordering: Physics → Chemistry → Maths → Biology
const PCMB_ORDER = ['Physics', 'Chemistry', 'Maths', 'Mathematics', 'Biology'];

// ============================================================================
// ZOD SCHEMAS (Matching PYQ Model)
// ============================================================================

const OptionSchema = z.object({
    text: z.string().min(1),
    isCorrect: z.boolean(),
    explanation: z.string().optional()
});

const QuestionSchema = z.object({
    questionText: z.string().min(10, 'Question text too short'),
    questionType: z.enum(['mcq_single', 'mcq_multiple', 'numeric', 'subjective']).default('mcq_single'),
    options: z.array(OptionSchema).min(2).max(6).optional(),
    correctAnswer: z.union([z.number(), z.string(), z.array(z.number())]),
    marks: z.number().min(1).max(10).default(4),
    negativeMarks: z.number().min(0).max(4).default(1),
    difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    examType: z.enum(['boards', 'jee', 'neet', 'wbjee']),
    subject: z.string().min(2),
    chapter: z.string().min(2),
    year: z.number().min(2015).max(2024),
    tags: z.array(z.string()).optional().default([]),
    explanation: z.string().optional(),
    questionImageUrl: z.string().url().optional()
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate a unique request ID for logging correlation
 */
function generateRequestId() {
    return crypto.randomUUID();
}

/**
 * Truncate content for safe logging (prevents exposing prompts/keys)
 */
function truncateForLog(content, maxLength = LOG_CONTENT_PREVIEW_LENGTH) {
    if (!content) return '[empty]';
    if (content.length <= maxLength) return content;
    return content.slice(0, maxLength) + '... [truncated]';
}

/**
 * Structured logger
 */
function logRequest({ requestId, provider, model, tokensUsed, durationMs, success, error }) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        requestId,
        provider,
        model,
        tokensUsed: tokensUsed || null,
        durationMs,
        success
    };
    if (error) {
        logEntry.error = error.message || error;
    }
    console.log('[AIService]', JSON.stringify(logEntry));
}

/**
 * Exponential back-off retry wrapper
 * Retries up to MAX_RETRIES times on transient errors (502, 529, network issues)
 */
async function withRetry(fn, { requestId, provider }) {
    let lastError = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;
            const isRetryable = isRetryableError(error);

            console.log(`[AIService] Attempt ${attempt}/${MAX_RETRIES} failed for ${provider}:`,
                truncateForLog(error.message));

            if (!isRetryable || attempt === MAX_RETRIES) {
                break;
            }

            const delayMs = BASE_RETRY_DELAY_MS * Math.pow(2, attempt - 1);
            console.log(`[AIService] Retrying in ${delayMs}ms...`);
            await sleep(delayMs);
        }
    }

    throw lastError;
}

/**
 * Check if error is retryable (transient network/server issues)
 */
function isRetryableError(error) {
    const retryableStatusCodes = [429, 500, 502, 503, 504, 529];
    const statusCode = error.status || error.statusCode || error.response?.status;

    if (statusCode && retryableStatusCodes.includes(statusCode)) {
        return true;
    }

    // Network errors
    const message = (error.message || '').toLowerCase();
    return message.includes('econnreset') ||
        message.includes('timeout') ||
        message.includes('network') ||
        message.includes('socket hang up');
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Distribute questions evenly across subjects (round-robin)
 * @param {string[]} subjects - List of subjects in PCMB order
 * @param {number} count - Total questions to generate
 * @returns {Object} - Map of subject to question count
 */
function distributeQuestions(subjects, count) {
    // Sort subjects by PCMB order
    const sortedSubjects = [...subjects].sort((a, b) => {
        const aIdx = PCMB_ORDER.findIndex(s => s.toLowerCase() === a.toLowerCase());
        const bIdx = PCMB_ORDER.findIndex(s => s.toLowerCase() === b.toLowerCase());
        return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
    });

    const distribution = {};
    sortedSubjects.forEach(s => distribution[s] = 0);

    // Round-robin distribution
    let remaining = count;
    let idx = 0;
    while (remaining > 0) {
        const subject = sortedSubjects[idx % sortedSubjects.length];
        distribution[subject]++;
        remaining--;
        idx++;
    }

    return { distribution, orderedSubjects: sortedSubjects };
}

// ============================================================================
// AI SERVICE CLASS
// ============================================================================

class AIService {
    constructor() {
        // Fail-fast: Validate required environment variables
        this.validateEnvVars();

        this.fallbackOrder = (process.env.AI_FALLBACK_ORDER || 'groq,openrouter').split(',').map(p => p.trim());
        this.groq = null;
        this.openrouter = null;

        // Initialize providers based on keys
        if (process.env.GROQ_API_KEY) {
            this.groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
        }

        if (process.env.OPENROUTER_API_KEY) {
            this.openrouter = new OpenAI({
                baseURL: 'https://openrouter.ai/api/v1'.trim(), // Defensive trim
                apiKey: process.env.OPENROUTER_API_KEY,
                defaultHeaders: {
                    'HTTP-Referer': process.env.OPENROUTER_REFERER || 'http://localhost:5000',
                    'X-Title': 'ScoreIt',
                }
            });
        }

        console.log('[AIService] Initialized with providers:', this.fallbackOrder.filter(p => this[p]));
    }

    /**
     * Validate required environment variables at startup
     */
    validateEnvVars() {
        const hasGroq = !!process.env.GROQ_API_KEY;
        const hasOpenRouter = !!process.env.OPENROUTER_API_KEY;

        if (!hasGroq && !hasOpenRouter) {
            const errorMsg = `
╔══════════════════════════════════════════════════════════════════╗
║  FATAL: No AI provider configured!                               ║
║  Set at least one of:                                            ║
║    - GROQ_API_KEY                                                ║
║    - OPENROUTER_API_KEY                                          ║
║  in your .env file                                               ║
╚══════════════════════════════════════════════════════════════════╝`;
            console.error(errorMsg);
            throw new Error('AI Service requires at least one provider API key (GROQ_API_KEY or OPENROUTER_API_KEY)');
        }
    }

    /**
     * Check if AI service is available
     */
    isAvailable() {
        return !!(this.groq || this.openrouter);
    }

    /**
     * Get current provider info
     */
    getProviderInfo() {
        return {
            available: this.isAvailable(),
            fallbackOrder: this.fallbackOrder,
            groqConfigured: !!this.groq,
            openrouterConfigured: !!this.openrouter
        };
    }

    /**
     * Generate a single question using AI fallback
     * @returns {Object} - Shaped response: { success, data, error }
     */
    async generateQuestion(params) {
        const requestId = generateRequestId();
        const startTime = Date.now();
        let lastError = null;
        let usedProvider = null;
        let usedModel = null;

        for (const provider of this.fallbackOrder) {
            try {
                if (provider === 'groq' && this.groq) {
                    usedProvider = 'groq';
                    usedModel = 'llama-3.3-70b-versatile';
                    const result = await withRetry(
                        () => this.generateWithGroq(params),
                        { requestId, provider }
                    );

                    logRequest({
                        requestId,
                        provider: usedProvider,
                        model: usedModel,
                        durationMs: Date.now() - startTime,
                        success: true
                    });

                    return { success: true, data: result, error: null };
                }
                if (provider === 'openrouter' && this.openrouter) {
                    usedProvider = 'openrouter';
                    usedModel = 'meta-llama/llama-3.3-70b-instruct:free';
                    const result = await withRetry(
                        () => this.generateWithOpenRouter(params),
                        { requestId, provider }
                    );

                    logRequest({
                        requestId,
                        provider: usedProvider,
                        model: usedModel,
                        durationMs: Date.now() - startTime,
                        success: true
                    });

                    return { success: true, data: result, error: null };
                }
            } catch (error) {
                console.error(`[AIService] Provider ${provider} failed:`, truncateForLog(error.message));
                lastError = error;
                continue;
            }
        }

        logRequest({
            requestId,
            provider: usedProvider || 'none',
            model: usedModel || 'none',
            durationMs: Date.now() - startTime,
            success: false,
            error: lastError
        });

        return {
            success: false,
            data: null,
            error: {
                code: 'ALL_PROVIDERS_FAILED',
                message: `All AI providers failed after retries`,
                details: lastError?.message
            }
        };
    }

    /**
     * Generate batch of questions
     * @returns {Object} - Shaped response: { success, data, error }
     */
    async generateBatchQuestions(params, count = 5) {
        const requestId = generateRequestId();
        const startTime = Date.now();

        // Cap batch size to prevent token overflow
        const actualCount = Math.min(count, MAX_BATCH_SIZE);
        if (count > MAX_BATCH_SIZE) {
            console.warn(`[AIService] Batch size ${count} exceeds max ${MAX_BATCH_SIZE}. Capping to ${MAX_BATCH_SIZE}.`);
        }

        let lastError = null;
        let usedProvider = null;
        let usedModel = null;

        for (const provider of this.fallbackOrder) {
            try {
                if (provider === 'groq' && this.groq) {
                    usedProvider = 'groq';
                    usedModel = 'llama-3.3-70b-versatile';
                    const result = await withRetry(
                        () => this.generateBatchWithGroq(params, actualCount),
                        { requestId, provider }
                    );

                    logRequest({
                        requestId,
                        provider: usedProvider,
                        model: usedModel,
                        durationMs: Date.now() - startTime,
                        success: true
                    });

                    return { success: true, data: result, error: null };
                }
                if (provider === 'openrouter' && this.openrouter) {
                    usedProvider = 'openrouter';
                    usedModel = 'meta-llama/llama-3.3-70b-instruct:free';
                    const result = await withRetry(
                        () => this.generateBatchWithOpenRouter(params, actualCount),
                        { requestId, provider }
                    );

                    logRequest({
                        requestId,
                        provider: usedProvider,
                        model: usedModel,
                        durationMs: Date.now() - startTime,
                        success: true
                    });

                    return { success: true, data: result, error: null };
                }
            } catch (error) {
                console.error(`[AIService] Batch provider ${provider} failed:`, truncateForLog(error.message));
                lastError = error;
                continue;
            }
        }

        logRequest({
            requestId,
            provider: usedProvider || 'none',
            model: usedModel || 'none',
            durationMs: Date.now() - startTime,
            success: false,
            error: lastError
        });

        return {
            success: false,
            data: null,
            error: {
                code: 'ALL_PROVIDERS_FAILED',
                message: `All AI providers failed for batch generation after retries`,
                details: lastError?.message
            }
        };
    }

    async generateWithGroq(params) {
        const prompt = this.buildQuestionPrompt(params.subject, params.chapter, params.examType, params.difficulty, params.questionType);
        const completion = await this.groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
            response_format: { type: 'json_object' }
        });
        return this.parseQuestionResponse(completion.choices[0].message.content, params);
    }

    async generateWithOpenRouter(params) {
        const prompt = this.buildQuestionPrompt(params.subject, params.chapter, params.examType, params.difficulty, params.questionType);
        const completion = await this.openrouter.chat.completions.create({
            model: 'meta-llama/llama-3.3-70b-instruct:free',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7
        });
        return this.parseQuestionResponse(completion.choices[0].message.content, params);
    }

    async generateBatchWithGroq(params, count) {
        const prompt = this.buildBatchQuestionPrompt(params.subject, params.chapter, params.examType, params.difficulty, params.questionType, count);
        const completion = await this.groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.8,
            response_format: { type: 'json_object' }
        });
        return this.parseBatchQuestionResponse(completion.choices[0].message.content, params);
    }

    async generateBatchWithOpenRouter(params, count) {
        const prompt = this.buildBatchQuestionPrompt(params.subject, params.chapter, params.examType, params.difficulty, params.questionType, count);
        const completion = await this.openrouter.chat.completions.create({
            model: 'meta-llama/llama-3.3-70b-instruct:free',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.8
        });
        return this.parseBatchQuestionResponse(completion.choices[0].message.content, params);
    }

    buildQuestionPrompt(subject, chapter, examType, difficulty, questionType) {
        const examContext = {
            jee: 'JEE Main/Advanced level - focus on conceptual depth and problem-solving',
            neet: 'NEET-UG level - focus on biology, physics, chemistry applications in medicine',
            boards: 'CBSE Class 11-12 board exam level - focus on NCERT concepts',
            wbjee: 'WBJEE level - moderate difficulty engineering entrance'
        };

        const difficultyGuide = {
            easy: 'Basic conceptual understanding, direct formula application, 1-2 steps',
            medium: 'Moderate difficulty, requires good conceptual clarity, 2-3 steps',
            hard: 'Challenging, requires deep understanding, multi-step problem solving, may combine concepts'
        };

        // Handle "mixed" or empty chapter
        const chapterInstruction = (!chapter || chapter.toLowerCase() === 'mixed')
            ? 'Pick any appropriate topic within the subject'
            : `Chapter: ${chapter}`;

        // One-shot JEE example for consistent output format
        const oneShotExample = `
EXAMPLE OUTPUT (follow this exact JSON structure):
{
    "questionText": "A particle moves in a straight line with velocity $v = 4t - t^2$ m/s. The displacement in the first 3 seconds is:",
    "questionType": "mcq_single",
    "options": [
        {"text": "$9$ m", "isCorrect": true, "explanation": "Integrating v from 0 to 3: $\\\\int_0^3 (4t - t^2) dt = [2t^2 - t^3/3]_0^3 = 18 - 9 = 9$ m"},
        {"text": "$12$ m", "isCorrect": false, "explanation": "This would be the answer if we only calculated $2t^2$ at t=3"},
        {"text": "$6$ m", "isCorrect": false, "explanation": "Incorrect integration bounds or formula"},
        {"text": "$3$ m", "isCorrect": false, "explanation": "This confuses velocity at t=3 with displacement"}
    ],
    "correctAnswer": 0,
    "marks": 4,
    "negativeMarks": 1,
    "difficulty": "medium",
    "examType": "jee",
    "subject": "Physics",
    "chapter": "Kinematics",
    "year": 2022,
    "tags": ["kinematics", "integration", "velocity"],
    "explanation": "Step 1: Write $v = 4t - t^2$\\nStep 2: Displacement $s = \\\\int_0^3 v \\\\, dt$\\nStep 3: $s = [2t^2 - t^3/3]_0^3 = 18 - 9 = 9$ m"
}`;

        return `You are a specialized Question Generator for high-stakes Indian exams (${examType.toUpperCase()}).
Your task is to create a ${difficulty} difficulty ${questionType.replace('_', ' ')} question that feels like an AUTHENTIC Previous Year Question (PYQ).

Subject: ${subject}
${chapterInstruction}
Exam Context: ${examContext[examType] || 'Competitive exam'}
Difficulty Guide: ${difficultyGuide[difficulty]}

Requirements:
1. QUALITY: The question must be conceptually accurate and mirror the style and complexity of real PYQs.
2. STRUCTURE: 
   - For MCQ: Provide 4 distinct options (A, B, C, D). Each MUST have an "explanation" field describing why it is correct or incorrect.
   - For Numeric: Provide a clear question that results in a precise numerical value.
3. EXPLANATION: Provide a detailed, step-by-step mathematical or logical solution. This is CRITICAL for student learning.
4. METADATA: Include year (2015-2024), relevant concept tags, and potential common mistakes.
5. FORMAT: Use LaTeX for all mathematical expressions. Wrap every single mathematical symbol, variable, or equation in $ delimiters (e.g., $x^2$, $\\frac{a}{b}$).
   - AVOID: \\mathrm{}, ~ (tilde for spaces), complex macros
   - Units: Keep clean - put outside math or use $\\text{mol}$
   - Ensure KaTeX compatibility

6. TOKEN SAFETY: If you run out of tokens, stop at the last complete question and return only valid JSON for what you finished.

${oneShotExample}

Return ONLY valid JSON matching the structure above. No markdown code blocks, no explanatory text before or after.`;
    }

    buildBatchQuestionPrompt(subject, chapter, examType, difficulty, questionType, count) {
        // Handle "mixed" or empty chapter
        const chapterInstruction = (!chapter || chapter.toLowerCase() === 'mixed')
            ? 'Pick any appropriate topic within the subject for each question'
            : `Chapter: ${chapter}`;

        // One-shot example
        const oneShotExample = `
EXAMPLE of ONE question in the array:
{
    "questionText": "The de Broglie wavelength of an electron accelerated through a potential difference of $100$ V is approximately:",
    "questionType": "mcq_single",
    "options": [
        {"text": "$1.23$ Å", "isCorrect": true, "explanation": "$\\\\lambda = \\\\frac{12.27}{\\\\sqrt{V}}$ Å, so $\\\\lambda = 12.27/10 = 1.227$ Å"},
        {"text": "$0.123$ Å", "isCorrect": false, "explanation": "Off by a factor of 10"},
        {"text": "$12.3$ Å", "isCorrect": false, "explanation": "Forgot to take square root of V"},
        {"text": "$0.0123$ Å", "isCorrect": false, "explanation": "Off by a factor of 100"}
    ],
    "correctAnswer": 0,
    "marks": 4,
    "negativeMarks": 1,
    "difficulty": "medium",
    "examType": "jee",
    "subject": "Physics",
    "chapter": "Modern Physics",
    "year": 2021,
    "tags": ["de-broglie", "wavelength", "electron"],
    "explanation": "Using $\\\\lambda = \\\\frac{12.27}{\\\\sqrt{V}}$ Å for electrons..."
}`;

        return `You are a high-stakes exam question bank generator. Generate EXACTLY ${count} unique, high-quality questions for ${examType.toUpperCase()}.

Subject: ${subject}
${chapterInstruction}
Difficulty: ${difficulty}
Type: ${questionType}

CRITICAL RULES:
1. PCMB Order: If multiple subjects, order as Physics → Chemistry → Maths → Biology
2. Equal Split: Distribute questions evenly across subjects (round-robin)
3. Year: Use years 2015-2024 only
4. LaTeX: Wrap ALL math in $ delimiters. Avoid \\mathrm{} and ~
5. Token Safety: If running out of space, stop at last complete question and return valid JSON for what you finished

${oneShotExample}

Return ONLY a JSON object with a "questions" array:
{
  "questions": [
    // ${count} question objects here exactly as specified above
  ]
}

No markdown code blocks, no text before or after the JSON.`;
    }

    /**
     * Parse and validate single question response using Zod
     */
    parseQuestionResponse(content, params = {}) {
        try {
            let jsonStr = content;
            // Extract JSON from markdown code blocks if present
            const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) jsonStr = jsonMatch[1].trim();

            const parsed = JSON.parse(jsonStr);

            // Derive correctAnswer index if not explicitly correct or to be safe
            if (parsed.options && Array.isArray(parsed.options)) {
                if (parsed.questionType === 'mcq_multiple') {
                    parsed.correctAnswer = parsed.options
                        .map((opt, idx) => opt.isCorrect ? idx : -1)
                        .filter(idx => idx !== -1);
                } else if (parsed.questionType !== 'numeric') {
                    const correctIdx = parsed.options.findIndex(opt => opt.isCorrect);
                    if (correctIdx !== -1) parsed.correctAnswer = correctIdx;
                }
            }

            // Apply defaults and overrides
            const enriched = {
                ...parsed,
                examType: params.examType || parsed.examType,
                subject: params.subject || parsed.subject,
                chapter: params.chapter || parsed.chapter || 'General',
                aiGenerated: true,
                source: `AI Generated - ${new Date().toISOString().split('T')[0]}`
            };

            // Validate with Zod
            const validated = QuestionSchema.parse(enriched);

            return validated;
        } catch (error) {
            // Truncate content in logs for security
            console.error('[AIService] Failed to parse AI response:', truncateForLog(content));

            if (error instanceof z.ZodError) {
                const issues = error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
                throw new Error(`Question validation failed: ${issues}`);
            }
            throw new Error('Failed to parse AI question: ' + error.message);
        }
    }

    /**
     * Parse and validate batch question response using Zod
     */
    parseBatchQuestionResponse(content, params) {
        try {
            let jsonStr = content;
            // Extract JSON from markdown code blocks if present
            const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) jsonStr = jsonMatch[1].trim();

            let parsed = JSON.parse(jsonStr);
            if (!Array.isArray(parsed) && parsed.questions) parsed = parsed.questions;

            const questions = Array.isArray(parsed) ? parsed : [];
            const validatedQuestions = [];
            const errors = [];

            for (let i = 0; i < questions.length; i++) {
                const q = questions[i];
                try {
                    // Ensure correctAnswer is an index derived from options
                    if (q.options && Array.isArray(q.options)) {
                        if (q.questionType === 'mcq_multiple' || params.questionType === 'mcq_multiple') {
                            q.correctAnswer = q.options
                                .map((opt, idx) => opt.isCorrect ? idx : -1)
                                .filter(idx => idx !== -1);
                        } else if (q.questionType !== 'numeric' && params.questionType !== 'numeric') {
                            const correctIdx = q.options.findIndex(opt => opt.isCorrect);
                            if (correctIdx !== -1) q.correctAnswer = correctIdx;
                        }
                    }

                    const enriched = {
                        ...q,
                        examType: params.examType || q.examType,
                        subject: params.subject || q.subject,
                        chapter: params.chapter || q.chapter || 'General',
                        aiGenerated: true,
                        source: `AI Generated - ${new Date().toISOString().split('T')[0]}`
                    };

                    const validated = QuestionSchema.parse(enriched);
                    validatedQuestions.push(validated);
                } catch (err) {
                    errors.push(`Question ${i + 1}: ${err.message}`);
                }
            }

            if (validatedQuestions.length === 0) {
                throw new Error(`No valid questions parsed. Errors: ${errors.join('; ')}`);
            }

            if (errors.length > 0) {
                console.warn(`[AIService] ${errors.length} questions failed validation:`, errors);
            }

            return validatedQuestions;
        } catch (error) {
            // Truncate content in logs for security
            console.error('[AIService] Failed to parse batch AI response:', truncateForLog(content));

            if (error instanceof z.ZodError) {
                const issues = error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
                throw new Error(`Batch validation failed: ${issues}`);
            }
            throw new Error('Failed to parse AI questions: ' + error.message);
        }
    }

    /**
     * Generate questions with multi-subject distribution (PCMB order)
     * @param {Object} params - Generation parameters
     * @param {string[]} params.subjects - Array of subjects
     * @param {number} count - Total questions to generate
     * @returns {Object} - Shaped response: { success, data, error }
     */
    async generateMultiSubjectBatch(params, count = 10) {
        const { subjects = [], chapter, examType, difficulty, questionType } = params;

        if (!subjects || subjects.length === 0) {
            return {
                success: false,
                data: null,
                error: { code: 'NO_SUBJECTS', message: 'At least one subject is required' }
            };
        }

        // Distribute questions with PCMB ordering
        const { distribution, orderedSubjects } = distributeQuestions(subjects, count);

        const allQuestions = [];
        const errors = [];

        // Generate for each subject in PCMB order
        for (const subject of orderedSubjects) {
            const subjectCount = distribution[subject];
            if (subjectCount === 0) continue;

            const result = await this.generateBatchQuestions({
                subject,
                chapter: chapter || 'mixed',
                examType,
                difficulty,
                questionType
            }, subjectCount);

            if (result.success && result.data) {
                allQuestions.push(...result.data);
            } else {
                errors.push(`${subject}: ${result.error?.message || 'Unknown error'}`);
            }
        }

        if (allQuestions.length === 0) {
            return {
                success: false,
                data: null,
                error: {
                    code: 'ALL_SUBJECTS_FAILED',
                    message: 'Failed to generate questions for all subjects',
                    details: errors.join('; ')
                }
            };
        }

        return {
            success: true,
            data: allQuestions,
            error: errors.length > 0 ? { warnings: errors } : null
        };
    }

    async generateDetailedSolution(question) {
        return { success: false, data: null, error: { code: 'NOT_IMPLEMENTED', message: 'Detailed solutions moving to fallback logic' } };
    }

    async analyzeStudentPerformance(submissions) {
        return { success: false, data: null, error: { code: 'NOT_IMPLEMENTED', message: 'Analysis service pending update' } };
    }

}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

const aiService = new AIService();
export default aiService;

// Also export utilities for testing
export { distributeQuestions, QuestionSchema, PCMB_ORDER };
