import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    CheckCircle2,
    XCircle,
    Info,
    Loader2,
    CheckCircle,
    AlertCircle,
    FileText,
    User,
    Clock,
    Target,
    Zap
} from 'lucide-react';
import api from '../services/api';
import MathText from '../components/MathText';

const SubmissionReviewPage = () => {
    const { submissionId } = useParams();
    const navigate = useNavigate();
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchSubmission();
    }, [submissionId]);

    const fetchSubmission = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/submissions/${submissionId}`);
            setSubmission(res.data);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load submission data');
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-20">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Submission...</p>
                </div>
            </div>
        );
    }

    if (error || !submission) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 pt-20">
                <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full text-center shadow-xl border border-slate-100">
                    <XCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
                    <h2 className="text-2xl font-black text-slate-900 mb-2">Error Loading Data</h2>
                    <p className="text-slate-500 mb-8 font-medium">{error || 'Submission not found'}</p>
                    <Link to="/dashboard" className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold inline-block">Back to Dashboard</Link>
                </div>
            </div>
        );
    }

    const { test, answers, score, totalMarks, percentage, createdAt } = submission;

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-6 lg:px-8 pt-32">
            <div className="max-w-5xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Back
                </button>

                {/* Header Information */}
                <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-sm mb-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 opacity-50 group-hover:scale-110 transition-transform duration-700"></div>

                    <div className="relative z-10 flex flex-col md:flex-row justify-between gap-8">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-wider mb-4 border border-indigo-100">
                                <Zap size={14} fill="currentColor" />
                                Detailed Review
                            </div>
                            <h1 className="text-3xl font-black text-slate-900 mb-2">{test?.title}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-slate-500 font-medium text-sm">
                                <span className="flex items-center gap-1.5">
                                    <Clock size={16} className="text-indigo-500" />
                                    Attempted on {new Date(createdAt).toLocaleString()}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-8 px-8 py-4 bg-slate-50 rounded-[2rem] border border-slate-100">
                            <div className="text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Score</p>
                                <p className="text-3xl font-black text-slate-900">{score}<span className="text-sm text-slate-300">/{totalMarks}</span></p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Percentage</p>
                                <p className="text-3xl font-black text-indigo-600">{percentage}%</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Question List */}
                <div className="space-y-8">
                    {answers.map((ans, idx) => {
                        const question = ans.questionId;
                        if (!question) return null;

                        const isCorrect = ans.isCorrect;
                        const isAttempted = ans.selectedOption !== null && ans.selectedOption !== undefined && ans.selectedOption !== '';

                        return (
                            <div key={idx} className={`bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-sm relative overflow-hidden ${isCorrect ? 'border-l-4 border-l-emerald-500' : isAttempted ? 'border-l-4 border-l-rose-500' : 'border-l-4 border-l-slate-300'}`}>
                                <div className="flex items-start gap-6">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 ${isCorrect ? 'bg-emerald-50 text-emerald-600' :
                                            isAttempted ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'
                                        }`}>
                                        {idx + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        {/* Status Badge */}
                                        <div className="flex gap-2 mb-4">
                                            {isCorrect ? (
                                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">
                                                    <CheckCircle2 size={12} /> Correct (+{ans.marksObtained})
                                                </span>
                                            ) : isAttempted ? (
                                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[10px] font-black uppercase tracking-wider border border-rose-100">
                                                    <AlertCircle size={12} /> Incorrect ({ans.marksObtained})
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-50 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-wider border border-slate-100">
                                                    <Info size={12} /> Unattempted
                                                </span>
                                            )}
                                        </div>

                                        {/* Question Text */}
                                        <div className="text-slate-800 font-bold text-lg mb-6 leading-relaxed">
                                            <MathText text={question.questionText} />
                                        </div>

                                        {/* Question Image */}
                                        {(question.questionImage || question.questionImageUrl || question.image || question.imageUrl) && (
                                            <div className="mb-6">
                                                <img
                                                    src={question.questionImage || question.questionImageUrl || question.image || question.imageUrl}
                                                    alt="Question"
                                                    className="max-w-full h-auto rounded-xl border border-slate-100 bg-white p-2"
                                                    style={{ maxHeight: '400px' }}
                                                />
                                            </div>
                                        )}

                                        {/* Options */}
                                        {question.options && question.options.length > 0 && (
                                            <div className="grid gap-3 mb-8">
                                                {question.options.map((option, optIdx) => {
                                                    const optionText = typeof option === 'object' ? option.text : option;
                                                    const isSelected = ans.selectedOption === optIdx || (Array.isArray(ans.selectedOption) && ans.selectedOption.includes(optIdx));
                                                    const isCorrectOption = question.correctAnswer === optIdx || (Array.isArray(question.correctAnswer) && question.correctAnswer.includes(optIdx)) || (typeof option === 'object' && option.isCorrect);

                                                    let className = "flex items-start gap-4 p-5 rounded-2xl border-2 transition-all ";
                                                    if (isSelected && isCorrectOption) className += "bg-emerald-50 border-emerald-500 text-emerald-900";
                                                    else if (isSelected && !isCorrectOption) className += "bg-rose-50 border-rose-500 text-rose-900";
                                                    else if (!isSelected && isCorrectOption) className += "bg-emerald-50/50 border-emerald-200 border-dashed text-emerald-800";
                                                    else className += "bg-white border-slate-100 text-slate-600 opacity-60";

                                                    return (
                                                        <div key={optIdx} className={className}>
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-sm ${isSelected ? (isCorrectOption ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white') :
                                                                    (isCorrectOption ? 'bg-emerald-200 text-emerald-700' : 'bg-slate-100 text-slate-400')
                                                                }`}>
                                                                {isSelected ? (isCorrectOption ? <CheckCircle size={18} /> : <XCircle size={18} />) : String.fromCharCode(65 + optIdx)}
                                                            </div>
                                                            <div className="flex-1 pt-1 font-medium">
                                                                <MathText text={optionText} />
                                                            </div>
                                                            {isCorrectOption && (
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-100 px-2 py-1 rounded-lg">
                                                                    Correct
                                                                </span>
                                                            )}
                                                            {isSelected && !isCorrectOption && (
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-rose-600 bg-rose-100 px-2 py-1 rounded-lg">
                                                                    Your Choice
                                                                </span>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Numeric Answer */}
                                        {question.questionType === 'numeric' && (
                                            <div className="space-y-4 mb-8">
                                                <div className={`p-4 rounded-xl border-2 ${isCorrect ? 'bg-emerald-50 border-emerald-500' : 'bg-rose-50 border-rose-500'}`}>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Your Answer</p>
                                                    <p className={`text-2xl font-black ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                                                        {ans.selectedOption || 'No answer'}
                                                    </p>
                                                </div>
                                                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1">Correct Answer</p>
                                                    <p className="text-2xl font-black text-emerald-800">{String(question.correctAnswer)}</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Explanation */}
                                        {(question.explanation || question.solutionImage || question.solutionImageUrl) && (
                                            <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-8">
                                                <div className="flex items-center gap-2 text-indigo-700 font-black text-xs uppercase tracking-[0.2em] mb-4">
                                                    <CheckCircle2 size={16} /> Solution & Explanation
                                                </div>
                                                <div className="text-indigo-900 font-medium leading-relaxed prose-slate max-w-none">
                                                    <MathText text={question.explanation || 'No detailed explanation provided.'} />
                                                </div>
                                                {(question.solutionImage || question.solutionImageUrl) && (
                                                    <div className="mt-6">
                                                        <img
                                                            src={question.solutionImage || question.solutionImageUrl}
                                                            alt="Solution"
                                                            className="max-w-full h-auto rounded-xl border border-indigo-200 shadow-sm"
                                                            style={{ maxHeight: '400px' }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SubmissionReviewPage;
