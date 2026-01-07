import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Save,
    Eye,
    Plus,
    Trash2,
    Sparkles,
    Calendar,
    Clock,
    Hash,
    FileText,
    Zap,
    BookOpen,
    Target,
    Users,
    GraduationCap,
    Settings2,
    ChevronRight,
    ChevronDown,
    Wand2,
    Atom,
    FlaskConical,
    Calculator,
    Dna,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Info
} from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import QuestionEditor from '../components/QuestionEditor';
import api from '../services/api';
import MathText from '../components/MathText';
import { syllabusData, examTypes as examTypesData, getSubjectsForExam, getChaptersForSubject } from '../data/syllabusData';

const CreateTestPage = () => {
    const navigate = useNavigate();
    const [mode, setMode] = useState(null); // 'ai' or 'manual' or null (selection screen)
    const [step, setStep] = useState('config'); // 'config' or 'questions'
    const [showEditor, setShowEditor] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [preview, setPreview] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [expandedSubject, setExpandedSubject] = useState(null);
    const [codeStatus, setCodeStatus] = useState({ validating: false, valid: false, message: '' });

    const [testConfig, setTestConfig] = useState({
        examType: 'jee',
        classLevel: '12',
        classBatch: '',
        subjects: [],
        chapters: {}, // { physics: ['Chapter 1', ...], chemistry: [...] }
        difficulty: 'medium',
        numQuestions: 30,
        duration: 60,
        title: '',
        hexCode: '',
        expiryDate: '',
        expiryTime: ''
    });

    const [questions, setQuestions] = useState([]);

    // Get available subjects based on exam type and class
    const availableSubjects = testConfig.examType === 'boards'
        ? getSubjectsForExam('boards', testConfig.classLevel)
        : getSubjectsForExam(testConfig.examType);

    useEffect(() => {
        setTestConfig(prev => ({
            ...prev,
            subjects: [],
            chapters: {}
        }));
    }, [testConfig.examType, testConfig.classLevel]);
    useEffect(() => {
        const checkCode = async () => {
            if (testConfig.hexCode.length === 6) {
                setCodeStatus({ validating: true, valid: false, message: 'Checking availability...' });
                try {
                    const { data } = await api.get(`/tests/check-code/${testConfig.hexCode}`);
                    setCodeStatus({
                        validating: false,
                        valid: data.available,
                        message: data.message
                    });
                } catch (err) {
                    setCodeStatus({
                        validating: false,
                        valid: false,
                        message: err.response?.data?.message || 'Error checking code'
                    });
                }
            } else {
                setCodeStatus({ validating: false, valid: false, message: '' });
            }
        };

        const timeoutId = setTimeout(checkCode, 500); // Debounce
        return () => clearTimeout(timeoutId);
    }, [testConfig.hexCode]);

    const examTypes = [
        { value: 'boards', label: 'Boards', icon: BookOpen, color: 'indigo' },
        { value: 'jee', label: 'JEE', icon: Target, color: 'purple' },
        { value: 'neet', label: 'NEET', icon: GraduationCap, color: 'emerald' },
        { value: 'wbjee', label: 'WBJEE', icon: Sparkles, color: 'amber' }
    ];

    const handleConfigChange = (field, value) => {
        setTestConfig({ ...testConfig, [field]: value });
    };

    const toggleSelection = (field, value) => {
        const current = testConfig[field];
        if (current.includes(value)) {
            handleConfigChange(field, current.filter(v => v !== value));
        } else {
            handleConfigChange(field, [...current, value]);
        }
    };

    const generateTestCode = () => {
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        handleConfigChange('hexCode', code);
    };

    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerateTest = async () => {
        if (!testConfig.title || !testConfig.hexCode || !testConfig.expiryDate) {
            alert('Please fill in test title, code, and expiry date first');
            return;
        }
        if (testConfig.hexCode.length !== 6) {
            alert('Test code must be exactly 6 characters');
            return;
        }
        if (testConfig.subjects.length === 0) {
            alert('Please select at least one subject');
            return;
        }

        setIsGenerating(true);

        try {
            // Get chapters from selected subjects
            const chapters = Object.values(testConfig.chapters).flat();

            // Call AI API to generate questions
            const { data } = await api.post('/ai/generate-questions', {
                count: testConfig.numQuestions,
                subject: testConfig.subjects[0], // Primary subject
                chapters: chapters.length > 0 ? chapters : testConfig.subjects,
                examType: testConfig.examType,
                difficulty: testConfig.difficulty,
                questionTypes: ['mcq_single', 'mcq_multiple', 'numeric'],
                saveToDatabase: false
            });

            if (data.success && data.questions) {
                // Transform AI-generated questions to frontend format
                const generatedQuestions = data.questions.map((q, i) => ({
                    id: Date.now() + i,
                    type: q.questionType === 'mcq_multiple' ? 'mcq-multiple' :
                        q.questionType === 'numeric' ? 'numeric' : 'mcq-single',
                    questionText: q.questionText,
                    options: q.options?.map(opt => typeof opt === 'string' ? opt : opt.text) || ['Option A', 'Option B', 'Option C', 'Option D'],
                    correctAnswer: q.correctAnswer,
                    marks: q.marks || 4,
                    negativeMarks: q.negativeMarks || 1,
                    questionImage: q.questionImage || q.questionImageUrl || null,
                    explanation: q.explanation || '',
                    difficulty: q.difficulty || testConfig.difficulty,
                    subject: q.subject || testConfig.subjects[0],
                    chapter: q.chapter || ''
                }));
                setQuestions(generatedQuestions);
                setStep('questions');
            } else {
                throw new Error('Failed to generate questions');
            }
        } catch (err) {
            console.error('AI generation error:', err);
            // Fallback to mock generation if AI fails
            alert('AI generation temporarily unavailable. Using sample questions.');
            const mockQuestions = Array.from({ length: testConfig.numQuestions }, (_, i) => ({
                id: Date.now() + i,
                type: 'mcq-single',
                questionText: `Sample question ${i + 1} for ${testConfig.subjects.join(', ')}`,
                options: ['Option A', 'Option B', 'Option C', 'Option D'],
                correctAnswer: Math.floor(Math.random() * 4),
                marks: 4,
                questionImage: null
            }));
            setQuestions(mockQuestions);
            setStep('questions');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleStartManual = () => {
        if (!testConfig.title || !testConfig.hexCode || !testConfig.expiryDate) {
            alert('Please fill in test title, code, and expiry date');
            return;
        }
        setStep('questions');
    };

    const handleAddQuestion = (questionData) => {
        if (editingQuestion) {
            setQuestions(questions.map(q => q.id === editingQuestion.id ? { ...questionData, id: editingQuestion.id } : q));
        } else {
            setQuestions([...questions, { ...questionData, id: Date.now() }]);
        }
        setShowEditor(false);
        setEditingQuestion(null);
    };

    const handleDeleteQuestion = (id) => {
        setQuestions(questions.filter(q => q.id !== id));
    };

    const handleEditQuestion = (question) => {
        setEditingQuestion(question);
        setShowEditor(true);
    };

    const handlePublish = async () => {
        if (!testConfig.title || !testConfig.hexCode || !testConfig.expiryDate) {
            alert('Please fill all required fields');
            return;
        }
        if (questions.length === 0) {
            alert('Please add at least one question');
            return;
        }

        try {
            if (testConfig.hexCode.length !== 6) {
                alert('Test code must be exactly 6 characters');
                return;
            }

            setIsPublishing(true);

            // Flatten chapters from { physics: [], chemistry: [] } to ['Chapter 1', ...]
            // and filter out any invalid entries (like empty objects)
            const flattenedChapters = Object.values(testConfig.chapters)
                .flat()
                .filter(ch => typeof ch === 'string' && ch.trim() !== '');

            const payload = {
                ...testConfig,
                chapters: flattenedChapters,
                questions: questions.map(({ id, ...rest }) => rest) // Remove frontend-only IDs
            };
            await api.post('/tests', payload);
            alert(`Test "${testConfig.title}" published successfully with code: ${testConfig.hexCode}`);
            navigate('/dashboard');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to publish test. Please check all fields.');
        } finally {
            setIsPublishing(false);
        }
    };

    // Mode Selection Screen
    if (!mode) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                    <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-100/40 rounded-full blur-[120px] animate-pulse-slow"></div>
                    <div className="absolute bottom-1/4 left-1/4 w-[600px] h-[600px] bg-purple-100/30 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
                </div>

                <div className="max-w-5xl w-full">
                    <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit">
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Dashboard
                    </Link>

                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-[0.25em] mb-6 border border-indigo-100">
                            <Sparkles size={14} fill="currentColor" />
                            Test Creation Modes
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight mb-4">
                            Choose Your Path
                        </h1>
                        <p className="text-slate-500 font-medium text-xl max-w-2xl mx-auto">
                            Start with AI-powered generation or build from scratch
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        {/* AI Mode */}
                        <button
                            onClick={() => setMode('ai')}
                            className="card-premium group text-left relative overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-600 border-none text-white p-12 hover:-translate-y-2 hover:shadow-2xl transition-all"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
                            <div className="relative z-10">
                                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-8 border border-white/30 group-hover:scale-110 transition-transform duration-500">
                                    <Wand2 size={40} className="text-white" />
                                </div>
                                <h3 className="text-3xl font-black mb-4 flex items-center gap-3">
                                    AI Generate
                                    <ChevronRight className="group-hover:translate-x-2 transition-transform" />
                                </h3>
                                <p className="text-white/80 text-lg font-medium mb-6">
                                    Let AI create questions based on your parameters
                                </p>
                                <ul className="space-y-2 text-white/70 text-sm">
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-white/60"></div>
                                        Configure exam parameters
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-white/60"></div>
                                        AI generates questions instantly
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-white/60"></div>
                                        Review and customize as needed
                                    </li>
                                </ul>
                            </div>
                        </button>

                        {/* Manual Mode */}
                        <button
                            onClick={() => setMode('manual')}
                            className="card-premium group text-left p-12 border-2 border-slate-200 hover:border-indigo-300 hover:-translate-y-2 hover:shadow-2xl transition-all"
                        >
                            <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-indigo-600 transition-all duration-500">
                                <FileText size={40} className="text-indigo-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-4 flex items-center gap-3">
                                Manual Create
                                <ChevronRight className="text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-2 transition-all" />
                            </h3>
                            <p className="text-slate-500 text-lg font-medium mb-6">
                                Build your test from scratch with complete control
                            </p>
                            <ul className="space-y-2 text-slate-500 text-sm">
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                    Full creative control
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                    Add questions one by one
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                    Perfect for custom assessments
                                </li>
                            </ul>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Configuration Screen (for both modes initially, but AI will auto-proceed)
    if (step === 'config') {
        return (
            <div className="min-h-screen bg-slate-50 pt-12 pb-20 px-6 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit">
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Dashboard
                    </Link>

                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-[0.25em] mb-4 border border-indigo-100">
                                {mode === 'ai' ? <Wand2 size={14} /> : <FileText size={14} />}
                                {mode === 'ai' ? 'AI Generation Mode' : 'Manual Creation Mode'}
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                                Configure Test
                            </h1>
                        </div>
                        <button
                            onClick={() => setMode(null)}
                            className="px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                        >
                            Change Mode
                        </button>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Main Configuration */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Exam Type */}
                            <div className="card-premium p-8">
                                <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                                    <Target size={20} className="text-indigo-600" />
                                    Exam Type
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {examTypes.map((exam) => {
                                        const Icon = exam.icon;
                                        const isSelected = testConfig.examType === exam.value;
                                        return (
                                            <button
                                                key={exam.value}
                                                onClick={() => handleConfigChange('examType', exam.value)}
                                                className={`p-6 rounded-2xl border-2 transition-all text-center ${isSelected
                                                    ? 'border-indigo-600 bg-indigo-50 shadow-lg'
                                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                                    }`}
                                            >
                                                <div className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-3 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                                                    }`}>
                                                    <Icon size={24} />
                                                </div>
                                                <p className={`font-bold text-sm ${isSelected ? 'text-indigo-900' : 'text-slate-600'}`}>
                                                    {exam.label}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Class Selection (Only for Boards) */}
                            {testConfig.examType === 'boards' && (
                                <div className="card-premium p-8">
                                    <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                                        <GraduationCap size={20} className="text-emerald-600" />
                                        Select Class
                                    </h3>
                                    <div className="flex flex-wrap gap-4">
                                        {['9', '10', '11', '12'].map((cls) => (
                                            <button
                                                key={cls}
                                                onClick={() => handleConfigChange('classLevel', cls)}
                                                className={`px-8 py-4 rounded-2xl font-black text-lg border-2 transition-all ${testConfig.classLevel === cls
                                                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-lg'
                                                    : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                                                    }`}
                                            >
                                                Class {cls}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Class/Batch Name */}
                            <div className="card-premium p-8">
                                <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                                    <Users size={20} className="text-indigo-600" />
                                    Batch Name
                                </h3>
                                <input
                                    type="text"
                                    value={testConfig.classBatch}
                                    onChange={(e) => handleConfigChange('classBatch', e.target.value)}
                                    className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none focus:border-indigo-600 focus:bg-white font-medium transition-all"
                                    placeholder="e.g., Morning Batch, Dropper Batch 2025"
                                />
                            </div>

                            {/* Subjects & Chapters */}
                            <div className="card-premium p-8">
                                <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                                    <BookOpen size={20} className="text-indigo-600" />
                                    Subjects & Chapters
                                </h3>

                                <div className="space-y-4">
                                    {availableSubjects.map(subject => {
                                        const isSelected = testConfig.subjects.includes(subject);
                                        const chapters = testConfig.examType === 'boards'
                                            ? getChaptersForSubject('boards', subject, testConfig.classLevel)
                                            : getChaptersForSubject(testConfig.examType, subject);
                                        const selectedChapters = testConfig.chapters[subject] || [];
                                        const isExpanded = expandedSubject === subject;

                                        const SubjectIcon = {
                                            physics: Atom,
                                            chemistry: FlaskConical,
                                            mathematics: Calculator,
                                            biology: Dna
                                        }[subject.toLowerCase()] || BookOpen;

                                        return (
                                            <div key={subject} className={`rounded-2xl border-2 overflow-hidden transition-all ${isSelected ? 'border-indigo-600 bg-indigo-50/30' : 'border-slate-200 bg-white'
                                                }`}>
                                                {/* Subject Header */}
                                                <div
                                                    className="flex items-center justify-between p-5 cursor-pointer hover:bg-slate-50"
                                                    onClick={() => {
                                                        const newSubjects = isSelected
                                                            ? testConfig.subjects.filter(s => s !== subject)
                                                            : [...testConfig.subjects, subject];
                                                        const newChapters = { ...testConfig.chapters };
                                                        if (isSelected) delete newChapters[subject];
                                                        setTestConfig(prev => ({
                                                            ...prev,
                                                            subjects: newSubjects,
                                                            chapters: newChapters
                                                        }));
                                                    }}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                                                            }`}>
                                                            <SubjectIcon size={22} />
                                                        </div>
                                                        <div>
                                                            <span className="font-black capitalize text-lg text-slate-900">{subject}</span>
                                                            {isSelected && selectedChapters.length > 0 && (
                                                                <p className="text-xs text-indigo-600 font-bold mt-1">
                                                                    {selectedChapters.length} of {chapters.length} chapters
                                                                </p>
                                                            )}
                                                            {isSelected && selectedChapters.length === 0 && (
                                                                <p className="text-xs text-amber-600 font-bold mt-1">
                                                                    All chapters (mixed)
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        {isSelected && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setExpandedSubject(isExpanded ? null : subject);
                                                                }}
                                                                className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-200 transition-all flex items-center gap-2"
                                                            >
                                                                Chapters
                                                                <ChevronDown size={14} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Chapter Selection (Expandable) */}
                                                {isSelected && isExpanded && (
                                                    <div className="px-5 pb-5 bg-white border-t border-slate-100">
                                                        <div className="flex items-center justify-between mb-4 pt-4">
                                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                                                Select chapters (or leave empty for all)
                                                            </span>
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={() => setTestConfig(prev => ({
                                                                        ...prev,
                                                                        chapters: { ...prev.chapters, [subject]: chapters }
                                                                    }))}
                                                                    className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-bold hover:bg-indigo-200"
                                                                >
                                                                    All
                                                                </button>
                                                                <button
                                                                    onClick={() => setTestConfig(prev => ({
                                                                        ...prev,
                                                                        chapters: { ...prev.chapters, [subject]: [] }
                                                                    }))}
                                                                    className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold hover:bg-slate-200"
                                                                >
                                                                    Clear
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                                                            {chapters.map(chapter => {
                                                                const isChapterSelected = selectedChapters.includes(chapter);
                                                                return (
                                                                    <button
                                                                        key={chapter}
                                                                        onClick={() => {
                                                                            const newChapters = isChapterSelected
                                                                                ? selectedChapters.filter(c => c !== chapter)
                                                                                : [...selectedChapters, chapter];
                                                                            setTestConfig(prev => ({
                                                                                ...prev,
                                                                                chapters: { ...prev.chapters, [subject]: newChapters }
                                                                            }));
                                                                        }}
                                                                        className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${isChapterSelected
                                                                            ? 'bg-indigo-600 text-white'
                                                                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                                                            }`}
                                                                    >
                                                                        {chapter}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Difficulty & Quantity */}
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="card-premium p-8">
                                    <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                                        <Settings2 size={18} className="text-indigo-600" />
                                        Difficulty
                                    </h3>
                                    <div className="space-y-2">
                                        {['easy', 'medium', 'hard', 'mixed'].map(level => (
                                            <button
                                                key={level}
                                                onClick={() => handleConfigChange('difficulty', level)}
                                                className={`w-full px-4 py-3 rounded-xl font-bold text-sm transition-all ${testConfig.difficulty === level
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                                    }`}
                                            >
                                                {level.charAt(0).toUpperCase() + level.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="card-premium p-8">
                                    <h3 className="text-lg font-black text-slate-900 mb-6">
                                        Test Parameters
                                    </h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                                                Questions
                                            </label>
                                            <input
                                                type="number"
                                                value={testConfig.numQuestions}
                                                onChange={(e) => handleConfigChange('numQuestions', Number(e.target.value))}
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-bold"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                                                Duration (min)
                                            </label>
                                            <input
                                                type="number"
                                                value={testConfig.duration}
                                                onChange={(e) => handleConfigChange('duration', Number(e.target.value))}
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-bold"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar - Test Details */}
                        <div className="space-y-6">
                            <div className="card-premium p-8 sticky top-6">
                                <h3 className="text-lg font-black text-slate-900 mb-6">
                                    Test Details
                                </h3>
                                <div className="space-y-5">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                                            Test Title
                                        </label>
                                        <input
                                            type="text"
                                            value={testConfig.title}
                                            onChange={(e) => handleConfigChange('title', e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-medium"
                                            placeholder="Enter test title"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                                            Test Code
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={testConfig.hexCode}
                                                onChange={(e) => handleConfigChange('hexCode', e.target.value.toUpperCase())}
                                                maxLength={6}
                                                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-mono font-bold uppercase"
                                                placeholder="ABC123"
                                            />
                                            <button
                                                onClick={generateTestCode}
                                                className="px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all"
                                            >
                                                <Hash size={18} />
                                            </button>
                                        </div>
                                        {testConfig.hexCode.length === 6 && (
                                            <div className={`mt-2 flex items-center gap-2 text-[11px] font-bold ${codeStatus.validating ? 'text-slate-400' :
                                                codeStatus.valid ? 'text-emerald-600' : 'text-rose-600'
                                                }`}>
                                                {codeStatus.validating ? (
                                                    <Loader2 size={12} className="animate-spin" />
                                                ) : codeStatus.valid ? (
                                                    <CheckCircle2 size={12} />
                                                ) : (
                                                    <AlertCircle size={12} />
                                                )}
                                                {codeStatus.message}
                                            </div>
                                        )}
                                        {testConfig.hexCode.length > 0 && testConfig.hexCode.length < 6 && (
                                            <p className="mt-2 text-[11px] font-bold text-amber-600 flex items-center gap-2">
                                                <Info size={12} /> Code must be 6 characters
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                                            Expiry Date
                                        </label>
                                        <input
                                            type="date"
                                            value={testConfig.expiryDate}
                                            onChange={(e) => handleConfigChange('expiryDate', e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-medium"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                                            Expiry Time
                                        </label>
                                        <input
                                            type="time"
                                            value={testConfig.expiryTime}
                                            onChange={(e) => handleConfigChange('expiryTime', e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-medium"
                                        />
                                    </div>

                                    <button
                                        onClick={mode === 'ai' ? handleGenerateTest : handleStartManual}
                                        disabled={isGenerating || (testConfig.hexCode.length === 6 && !codeStatus.valid) || testConfig.hexCode.length !== 6}
                                        className="w-full mt-6 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {mode === 'ai' ? (
                                            isGenerating ? (
                                                <>
                                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                    </svg>
                                                    Generating with AI...
                                                </>
                                            ) : (
                                                <>
                                                    <Wand2 size={20} />
                                                    Generate Test
                                                </>
                                            )
                                        ) : (
                                            <>
                                                <Plus size={20} />
                                                Start Adding Questions
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Questions Management Screen (same for both modes after generation/config)
    if (preview) {
        return (
            <TestPreview
                testConfig={testConfig}
                questions={questions}
                onClose={() => setPreview(false)}
            />
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-12 pb-20 px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit">
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-[0.25em] mb-4 border border-indigo-100">
                            <Sparkles size={14} fill="currentColor" />
                            {mode === 'ai' ? 'AI-Generated Test' : 'Manual Test'}
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-2">
                            {testConfig.title || 'Untitled Test'}
                        </h1>
                        <p className="text-slate-500 font-medium text-lg">
                            {questions.length} questions • {testConfig.duration} minutes
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={() => setPreview(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:shadow-md transition-all"
                        >
                            <Eye size={18} />
                            Preview
                        </button>
                        <button
                            onClick={handlePublish}
                            disabled={isPublishing || (testConfig.hexCode.length === 6 && !codeStatus.valid) || testConfig.hexCode.length !== 6}
                            className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all disabled:opacity-50"
                        >
                            <Save size={18} />
                            {isPublishing ? 'Publishing...' : 'Publish Test'}
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-black text-slate-900">Questions</h3>
                    <div className="flex gap-3">
                        {mode === 'ai' && (
                            <button
                                onClick={handleGenerateTest}
                                disabled={isGenerating}
                                className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-xl font-bold text-sm hover:bg-purple-100 transition-all border border-purple-200 disabled:opacity-50"
                            >
                                {isGenerating ? (
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                ) : (
                                    <Zap size={16} />
                                )}
                                {isGenerating ? 'Regenerating...' : 'Regenerate All'}
                            </button>
                        )}
                        <button
                            onClick={() => setShowEditor(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md"
                        >
                            <Plus size={16} />
                            Add Question
                        </button>
                    </div>
                </div>

                {questions.length === 0 ? (
                    <div className="card-premium p-12 text-center">
                        <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <FileText className="text-slate-400" size={40} />
                        </div>
                        <h4 className="text-xl font-bold text-slate-900 mb-2">No questions yet</h4>
                        <p className="text-slate-500 mb-6">Start by adding questions manually</p>
                        <button
                            onClick={() => setShowEditor(true)}
                            className="btn-primary"
                        >
                            Add Your First Question
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {questions.map((question, index) => (
                            <QuestionCard
                                key={question.id}
                                question={question}
                                index={index}
                                onEdit={() => handleEditQuestion(question)}
                                onDelete={() => handleDeleteQuestion(question.id)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {showEditor && (
                <QuestionEditor
                    question={editingQuestion}
                    onSave={handleAddQuestion}
                    onCancel={() => {
                        setShowEditor(false);
                        setEditingQuestion(null);
                    }}
                />
            )}
        </div>
    );
};

const TestPreview = ({ testConfig, questions, onClose }) => (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
        <div className="bg-white rounded-[2.5rem] max-w-4xl w-full max-h-[90vh] overflow-y-auto p-10">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-slate-900">Test Preview</h2>
                <button
                    onClick={onClose}
                    className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                    Close
                </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-6 bg-slate-50 rounded-2xl mb-8">
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Title</p>
                    <p className="font-bold text-slate-900">{testConfig.title || 'Untitled'}</p>
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Code</p>
                    <p className="font-bold text-slate-900 uppercase">{testConfig.hexCode || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Exam Type</p>
                    <p className="font-bold text-slate-900 capitalize">{testConfig.examType}</p>
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Duration</p>
                    <p className="font-bold text-slate-900">{testConfig.duration} min</p>
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Marks</p>
                    <p className="font-bold text-slate-900">{testConfig.totalMarks}</p>
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Questions</p>
                    <p className="font-bold text-slate-900">{questions.length}</p>
                </div>
            </div>

            <h3 className="text-xl font-black text-slate-900 mb-4">Questions</h3>
            <div className="space-y-6">
                {questions.map((q, idx) => (
                    <div key={q.id || idx} className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                        <div className="flex flex-wrap gap-2 mb-4">
                            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                                {q.difficulty || 'Normal'}
                            </span>
                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                                {(q.type || q.questionType)?.replace('-', ' ')?.replace('_', ' ') || 'MCQ'}
                            </span>
                            {q.year && (
                                <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                                    PYQ {q.year}
                                </span>
                            )}
                            {q.subject && (
                                <span className="text-[9px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-2.5 py-1 rounded-full border border-purple-100">
                                    {q.subject}
                                </span>
                            )}
                        </div>
                        <div className="flex items-start justify-between mb-4">
                            <h4 className="text-lg font-bold text-slate-900 leading-relaxed flex-1">
                                <span className="mr-2">Q{idx + 1}.</span>
                                <MathText text={q.questionText} className="inline" />
                            </h4>
                            <span className="text-sm font-bold text-indigo-600 ml-4 shrink-0">{q.marks} marks</span>
                        </div>
                        {q.questionImage && (
                            <img src={q.questionImage} alt="Question" className="w-full max-h-48 object-contain rounded-xl mb-4" />
                        )}
                        {q.type.includes('mcq') && (
                            <div className="space-y-2">
                                {q.options.map((opt, i) => {
                                    const correctIndexes = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer];
                                    const isCorrect = correctIndexes.includes(i);
                                    return (
                                        <div
                                            key={i}
                                            className={`p-3 rounded-xl ${isCorrect ? 'bg-emerald-50 border border-emerald-200' : 'bg-white border border-slate-200'
                                                }`}
                                        >
                                            <MathText text={typeof opt === 'object' ? opt.text : opt} />
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        {(q.explanation || q.solutionImage) && (
                            <div className="mt-6 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">Solution Explanation</p>
                                {q.explanation && <MathText text={q.explanation} className="text-slate-600 text-sm leading-relaxed" />}
                                {q.solutionImage && (
                                    <img src={q.solutionImage} alt="Solution" className="w-full max-h-48 object-contain rounded-xl mt-3" />
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export default CreateTestPage;
