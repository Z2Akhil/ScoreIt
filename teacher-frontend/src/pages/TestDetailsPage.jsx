import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Users,
    CheckCircle2,
    XCircle,
    BarChart3,
    Calendar,
    Clock,
    FileText,
    TrendingUp,
    Search,
    ChevronRight,
    Loader2,
    BookOpen,
    ClipboardList,
    CheckCircle,
    Circle,
    Sparkles
} from 'lucide-react';
import api from '../services/api';
import MathText from '../components/MathText';

const TestDetailsPage = () => {
    const { testId } = useParams();
    const [test, setTest] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('questions'); // 'questions' or 'submissions'

    useEffect(() => {
        fetchData();
    }, [testId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            // Fetch test details with questions
            const testRes = await api.get(`/tests/${testId}`);
            setTest(testRes.data.test);
            setQuestions(testRes.data.questions || []);

            // Then get submissions for this test
            try {
                const subRes = await api.get(`/submissions/test/${testId}`);
                setSubmissions(subRes.data);
            } catch (subErr) {
                // Submissions might not exist yet, that's okay
                console.log('No submissions found');
            }

            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load test data');
            setLoading(false);
        }
    };

    const filteredSubmissions = submissions.filter(sub =>
        sub.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.student?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const stats = {
        totalQuestions: questions.length,
        totalAttempts: submissions.length,
        avgScore: submissions.length > 0
            ? (submissions.reduce((acc, curr) => acc + curr.score, 0) / submissions.length).toFixed(1)
            : 0,
        highestScore: submissions.length > 0
            ? Math.max(...submissions.map(s => s.score))
            : 0,
        passRate: submissions.length > 0
            ? ((submissions.filter(s => s.score >= (test?.totalMarks * 0.4)).length / submissions.length) * 100).toFixed(0)
            : 0
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Test Details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="card-premium p-10 max-w-md w-full text-center">
                    <XCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
                    <h2 className="text-2xl font-black text-slate-900 mb-2">Error Loading Data</h2>
                    <p className="text-slate-500 mb-8">{error}</p>
                    <Link to="/dashboard" className="btn-primary w-full inline-block">Back to Dashboard</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit">
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-[0.25em] mb-4 border border-indigo-100">
                            <BarChart3 size={14} />
                            Test History
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-2">
                            {test.title}
                        </h1>
                        <div className="flex flex-wrap items-center gap-6 text-slate-500 font-medium">
                            <span className="flex items-center gap-2">
                                <FileText size={18} className="text-indigo-600" />
                                Code: <span className="text-slate-900 font-black uppercase">{test.hexCode}</span>
                            </span>
                            <span className="flex items-center gap-2">
                                <Calendar size={18} className="text-indigo-600" />
                                {new Date(test.createdAt).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-2">
                                <Clock size={18} className="text-indigo-600" />
                                {test.duration} Minutes
                            </span>
                            <span className="flex items-center gap-2">
                                <BookOpen size={18} className="text-indigo-600" />
                                {questions.length} Questions
                            </span>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                    <StatBox label="Questions" value={stats.totalQuestions} icon={<FileText className="text-indigo-600" />} />
                    <StatBox label="Attempts" value={stats.totalAttempts} icon={<Users className="text-blue-600" />} />
                    <StatBox label="Avg Score" value={`${stats.avgScore}/${test.totalMarks || 0}`} icon={<TrendingUp className="text-emerald-600" />} />
                    <StatBox label="Pass Rate" value={`${stats.passRate}%`} icon={<CheckCircle2 className="text-amber-600" />} />
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-4 mb-8">
                    <button
                        onClick={() => setActiveTab('questions')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm transition-all ${activeTab === 'questions'
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                            : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                            }`}
                    >
                        <ClipboardList size={18} />
                        Questions ({questions.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('submissions')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm transition-all ${activeTab === 'submissions'
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                            : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                            }`}
                    >
                        <Users size={18} />
                        Submissions ({submissions.length})
                    </button>
                </div>

                {/* Tab Content */}
                {activeTab === 'questions' ? (
                    <QuestionsTab questions={questions} />
                ) : (
                    <SubmissionsTab
                        submissions={filteredSubmissions}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        test={test}
                    />
                )}
            </div>
        </div>
    );
};

// Questions Tab Component
const QuestionsTab = ({ questions }) => {
    if (questions.length === 0) {
        return (
            <div className="card-premium p-16 text-center">
                <FileText size={48} className="mx-auto text-slate-200 mb-4" />
                <h3 className="text-xl font-bold text-slate-600 mb-2">No Questions Found</h3>
                <p className="text-slate-400">This test doesn't have any questions yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {questions.map((question, idx) => (
                <div key={question._id || idx} className="card-premium p-8 hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-6">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-lg shrink-0">
                            {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                            {/* Question Header Badges */}
                            <div className="flex flex-wrap gap-2 mb-4">
                                {question.subject && (
                                    <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-[10px] font-black uppercase tracking-wider border border-purple-100">
                                        {question.subject}
                                    </span>
                                )}
                                {question.chapter && (
                                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-wider border border-blue-100">
                                        {question.chapter}
                                    </span>
                                )}
                                {question.difficulty && (
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${question.difficulty === 'easy'
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                        : question.difficulty === 'hard'
                                            ? 'bg-rose-50 text-rose-600 border-rose-100'
                                            : 'bg-amber-50 text-amber-600 border-amber-100'
                                        }`}>
                                        {question.difficulty}
                                    </span>
                                )}
                                <span className="px-3 py-1 bg-slate-50 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-wider border border-slate-100">
                                    {question.marks || 4} Marks
                                </span>
                                {question.negativeMarks > 0 && (
                                    <span className="px-3 py-1 bg-rose-50 text-rose-500 rounded-full text-[10px] font-black uppercase tracking-wider border border-rose-100">
                                        -{question.negativeMarks} Negative
                                    </span>
                                )}
                            </div>

                            {/* Question Text */}
                            <div className="text-slate-800 font-medium text-lg mb-6 leading-relaxed">
                                <MathText text={question.questionText} />
                            </div>

                            {/* Question Image if exists */}
                            {question.image && (
                                <div className="mb-6">
                                    <img
                                        src={question.image}
                                        alt="Question"
                                        className="max-w-full h-auto rounded-xl border border-slate-200"
                                        style={{ maxHeight: '300px' }}
                                    />
                                </div>
                            )}

                            {/* Options */}
                            {question.options && question.options.length > 0 && (
                                <div className="grid gap-3 mb-6">
                                    {question.options.map((option, optIdx) => {
                                        const isCorrect =
                                            question.correctAnswer === optIdx ||
                                            (Array.isArray(question.correctAnswer) && question.correctAnswer.includes(optIdx));
                                        const optionText = typeof option === 'object' ? option.text : option;

                                        return (
                                            <div
                                                key={optIdx}
                                                className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${isCorrect
                                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                                    : 'bg-slate-50 border-slate-100 text-slate-600'
                                                    }`}
                                            >
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-sm ${isCorrect
                                                    ? 'bg-emerald-500 text-white'
                                                    : 'bg-slate-200 text-slate-500'
                                                    }`}>
                                                    {isCorrect ? <CheckCircle size={16} /> : String.fromCharCode(65 + optIdx)}
                                                </div>
                                                <div className="flex-1 pt-1">
                                                    <MathText text={optionText} />
                                                </div>
                                                {isCorrect && (
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">
                                                        Correct
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* For Numeric Type */}
                            {question.type === 'numeric' && (
                                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 mb-6">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Correct Answer:</span>
                                    <div className="text-xl font-bold text-emerald-700 mt-1">
                                        <MathText text={String(question.correctAnswer)} />
                                    </div>
                                </div>
                            )}

                            {/* Explanation */}
                            {question.explanation && (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                                    <div className="flex items-center gap-2 text-amber-700 font-bold text-sm mb-3">
                                        <Sparkles size={16} />
                                        Solution / Explanation
                                    </div>
                                    <div className="text-amber-800 font-medium leading-relaxed">
                                        <MathText text={question.explanation} />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

// Submissions Tab Component
const SubmissionsTab = ({ submissions, searchTerm, setSearchTerm, test }) => {
    return (
        <div className="card-premium overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <h3 className="text-2xl font-black text-slate-900">Student Submissions</h3>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search student..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 pr-6 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:bg-white font-medium transition-all w-full md:w-80"
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50">
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Time</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Score</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {submissions.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-8 py-12 text-center text-slate-400 font-medium">
                                    No submissions found
                                </td>
                            </tr>
                        ) : (
                            submissions.map((sub) => (
                                <tr key={sub._id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-black uppercase text-xs">
                                                {sub.student?.name?.charAt(0) || '?'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{sub.student?.name || 'Unknown'}</p>
                                                <p className="text-xs text-slate-400 font-medium">{sub.student?.email || ''}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="text-sm font-bold text-slate-600">
                                            {new Date(sub.createdAt).toLocaleDateString()}
                                        </div>
                                        <div className="text-[10px] font-bold text-slate-400 uppercase">
                                            {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-3">
                                            <span className="text-lg font-black text-slate-900">{sub.score}</span>
                                            <span className="text-xs font-bold text-slate-300">/ {test?.totalMarks || 0}</span>
                                        </div>
                                        <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                                            <div
                                                className="h-full bg-indigo-600 rounded-full"
                                                style={{ width: `${(sub.score / (test?.totalMarks || 1)) * 100}%` }}
                                            />
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${sub.status === 'evaluated'
                                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                            : 'bg-amber-50 text-amber-600 border border-amber-200'
                                            }`}>
                                            {sub.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <Link
                                            to={`/submission/${sub._id}/review`}
                                            className="p-3 text-slate-300 hover:text-indigo-600 hover:bg-white rounded-xl transition-all shadow-sm inline-block"
                                        >
                                            <ChevronRight size={18} />
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const StatBox = ({ label, value, icon }) => (
    <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm group hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all shrink-0">
                {icon}
            </div>
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none text-right">{label}</span>
        </div>
        <h4 className="text-3xl font-black text-slate-900 leading-none">{value}</h4>
    </div>
);

export default TestDetailsPage;
