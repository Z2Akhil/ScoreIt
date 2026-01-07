import React, { useState, useRef } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const BulkUploadPage = () => {
    const [questions, setQuestions] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);
                if (Array.isArray(json)) {
                    setQuestions(json.map(q => ({
                        ...q,
                        questionType: q.questionType || 'mcq_single',
                        examType: q.examType || 'jee',
                        difficulty: q.difficulty || 'medium',
                        marks: q.marks || 4,
                        negativeMarks: q.negativeMarks || 1,
                        options: q.options || [],
                        tags: q.tags || [],
                        questionImageUrl: q.questionImageUrl || '',
                        solutionImageUrl: q.solutionImageUrl || ''
                    })));
                    setError(null);
                } else {
                    setError('JSON must be an array of questions');
                }
            } catch (err) {
                setError('Invalid JSON file');
            }
        };
        reader.readAsText(file);
    };

    const handleFieldChange = (index, field, value) => {
        const updatedQuestions = [...questions];
        updatedQuestions[index][field] = value;
        setQuestions(updatedQuestions);
    };

    const handleOptionChange = (qIndex, oIndex, field, value) => {
        const updatedQuestions = [...questions];
        if (!updatedQuestions[qIndex].options[oIndex]) {
            updatedQuestions[qIndex].options[oIndex] = {};
        }
        updatedQuestions[qIndex].options[oIndex][field] = value;
        setQuestions(updatedQuestions);
    };

    const handleImageUpload = (index, field, event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const updatedQuestions = [...questions];
            updatedQuestions[index][field] = e.target.result; // Base64 string
            setQuestions(updatedQuestions);
        };
        reader.readAsDataURL(file);
    };

    const handleSaveAll = async () => {
        setIsUploading(true);
        setError(null);
        setSuccess(null);

        try {
            await api.post('/pyqs/bulk', questions);
            setSuccess('All questions saved successfully!');
            setQuestions([]);
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save questions');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 font-outfit">Bulk PYQ Upload</h1>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="text-slate-600 hover:text-indigo-600 transition-colors"
                    >
                        Back to Dashboard
                    </button>
                </div>

                {/* Upload Section */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8">
                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 hover:border-indigo-400 transition-colors cursor-pointer"
                        onClick={() => fileInputRef.current.click()}>
                        <svg className="w-12 h-12 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-lg font-medium text-slate-700">Click to upload JSON file</p>
                        <p className="text-sm text-slate-500 mt-1">Make sure it's an array of PYQ objects</p>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            accept=".json"
                            className="hidden"
                        />
                    </div>
                    {error && <p className="mt-4 text-red-600 text-center">{error}</p>}
                    {success && <p className="mt-4 text-green-600 text-center">{success}</p>}
                </div>

                {/* Question List */}
                {questions.length > 0 && (
                    <div className="space-y-8">
                        {questions.map((q, idx) => (
                            <div key={idx} className="bg-white p-8 rounded-2xl shadow-md border border-slate-200 relative">
                                <span className="absolute -top-4 -left-4 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold shadow-lg">
                                    {idx + 1}
                                </span>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Text Inputs */}
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 mb-1">Question Text</label>
                                            <textarea
                                                value={q.questionText}
                                                onChange={(e) => handleFieldChange(idx, 'questionText', e.target.value)}
                                                className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[120px]"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Exam Type</label>
                                                <select
                                                    value={q.examType}
                                                    onChange={(e) => handleFieldChange(idx, 'examType', e.target.value)}
                                                    className="w-full p-2.5 rounded-lg border border-slate-300 outline-none"
                                                >
                                                    <option value="jee">JEE</option>
                                                    <option value="neet">NEET</option>
                                                    <option value="wbjee">WBJEE</option>
                                                    <option value="boards">Boards</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Subject</label>
                                                <input
                                                    type="text"
                                                    value={q.subject}
                                                    onChange={(e) => handleFieldChange(idx, 'subject', e.target.value)}
                                                    className="w-full p-2.5 rounded-lg border border-slate-300 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Chapter</label>
                                                <input
                                                    type="text"
                                                    value={q.chapter}
                                                    onChange={(e) => handleFieldChange(idx, 'chapter', e.target.value)}
                                                    className="w-full p-2.5 rounded-lg border border-slate-300 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Year</label>
                                                <input
                                                    type="number"
                                                    value={q.year}
                                                    onChange={(e) => handleFieldChange(idx, 'year', e.target.value)}
                                                    className="w-full p-2.5 rounded-lg border border-slate-300 outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Metadata & Images */}
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Difficulty</label>
                                                <select
                                                    value={q.difficulty}
                                                    onChange={(e) => handleFieldChange(idx, 'difficulty', e.target.value)}
                                                    className="w-full p-2.5 rounded-lg border border-slate-300 outline-none"
                                                >
                                                    <option value="easy">Easy</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="hard">Hard</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Question Type</label>
                                                <select
                                                    value={q.questionType}
                                                    onChange={(e) => handleFieldChange(idx, 'questionType', e.target.value)}
                                                    className="w-full p-2.5 rounded-lg border border-slate-300 outline-none"
                                                >
                                                    <option value="mcq_single">MCQ (Single)</option>
                                                    <option value="mcq_multiple">MCQ (Multiple)</option>
                                                    <option value="numeric">Numeric</option>
                                                    <option value="subjective">Subjective</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Image Uploads */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Question Image</label>
                                                <input
                                                    type="file"
                                                    onChange={(e) => handleImageUpload(idx, 'questionImageUrl', e)}
                                                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                                />
                                                {q.questionImageUrl && <img src={q.questionImageUrl} alt="Q" className="mt-2 h-20 object-contain border rounded" />}
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-1">Solution Image</label>
                                                <input
                                                    type="file"
                                                    onChange={(e) => handleImageUpload(idx, 'solutionImageUrl', e)}
                                                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                                                />
                                                {q.solutionImageUrl && <img src={q.solutionImageUrl} alt="S" className="mt-2 h-20 object-contain border rounded" />}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 mb-1">Explanation</label>
                                            <textarea
                                                value={q.explanation}
                                                onChange={(e) => handleFieldChange(idx, 'explanation', e.target.value)}
                                                className="w-full p-3 rounded-lg border border-slate-300 outline-none h-24"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Options Review (for MCQ) */}
                                {(q.questionType === 'mcq_single' || q.questionType === 'mcq_multiple') && (
                                    <div className="mt-6 border-t pt-6">
                                        <h3 className="text-md font-bold text-slate-800 mb-4">Review Options</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {q.options.map((opt, oIdx) => (
                                                <div key={oIdx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                                                    <input
                                                        type={q.questionType === 'mcq_single' ? 'radio' : 'checkbox'}
                                                        checked={opt.isCorrect}
                                                        onChange={(e) => handleOptionChange(idx, oIdx, 'isCorrect', e.target.checked)}
                                                        className="mt-1.5 w-4 h-4 text-indigo-600 outline-none"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={opt.text}
                                                        onChange={(e) => handleOptionChange(idx, oIdx, 'text', e.target.value)}
                                                        className="bg-transparent border-b border-slate-300 focus:border-indigo-500 outline-none w-full py-0.5"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        <div className="flex justify-center pb-12">
                            <button
                                onClick={handleSaveAll}
                                disabled={isUploading}
                                className={`px-12 py-4 rounded-full text-white font-bold text-lg shadow-xl transition-all ${isUploading
                                    ? 'bg-slate-400 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-slate-800 hover:scale-105 active:scale-95'
                                    }`}
                            >
                                {isUploading ? 'Saving Questions...' : `Save ${questions.length} Questions to Database`}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BulkUploadPage;
