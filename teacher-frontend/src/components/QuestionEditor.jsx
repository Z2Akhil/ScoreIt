import React, { useState, useRef } from 'react';
import {
    X,
    Save,
    Plus,
    Trash2,
    Upload,
    Image as ImageIcon,
    CheckCircle2
} from 'lucide-react';

const QuestionEditor = ({ question, onSave, onCancel }) => {
    const [formData, setFormData] = useState(question || {
        type: 'mcq-single',
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        marks: 4,
        questionImage: null,
        solutionImage: null,
        explanation: ''
    });

    const [questionImageUrl, setQuestionImageUrl] = useState('');
    const [solutionImageUrl, setSolutionImageUrl] = useState('');

    const fileInputRef = useRef(null);
    const solutionFileInputRef = useRef(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData({ ...formData, options: newOptions });
    };

    const handleAddOption = () => {
        setFormData({ ...formData, options: [...formData.options, ''] });
    };

    const handleRemoveOption = (index) => {
        if (formData.options.length > 2) {
            const newOptions = formData.options.filter((_, i) => i !== index);
            setFormData({
                ...formData,
                options: newOptions,
                correctAnswer: formData.correctAnswer >= index ? Math.max(0, formData.correctAnswer - 1) : formData.correctAnswer
            });
        }
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, questionImage: reader.result });
                setQuestionImageUrl(''); // Clear URL if file is uploaded
            };
            reader.readAsDataURL(file);
        }
    };

    const handleQuestionUrlBlur = () => {
        if (questionImageUrl.trim()) {
            setFormData({ ...formData, questionImage: questionImageUrl.trim() });
        }
    };

    const handleSolutionImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, solutionImage: reader.result });
                setSolutionImageUrl(''); // Clear URL if file is uploaded
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSolutionUrlBlur = () => {
        if (solutionImageUrl.trim()) {
            setFormData({ ...formData, solutionImage: solutionImageUrl.trim() });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.questionText.trim()) {
            alert('Please enter a question');
            return;
        }
        if (formData.type.includes('mcq') && formData.options.some(opt => !opt.trim())) {
            alert('Please fill all options');
            return;
        }
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
            <div className="bg-white rounded-[2.5rem] max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-slate-100 rounded-t-[2.5rem] p-8 z-10">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-black text-slate-900">
                            {question ? 'Edit Question' : 'Add New Question'}
                        </h2>
                        <button
                            onClick={onCancel}
                            className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {/* Question Type */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                            Question Type
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { value: 'mcq-single', label: 'Single Choice' },
                                { value: 'mcq-multiple', label: 'Multiple Choice' },
                                { value: 'numeric', label: 'Numerical' },
                                { value: 'subjective', label: 'Subjective' }
                            ].map((type) => (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, type: type.value })}
                                    className={`px-4 py-3 rounded-xl font-bold text-sm transition-all border-2 ${formData.type === type.value
                                        ? 'bg-indigo-50 text-indigo-700 border-indigo-600'
                                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                                        }`}
                                >
                                    {type.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Question Text */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                            Question
                        </label>
                        <textarea
                            name="questionText"
                            value={formData.questionText}
                            onChange={handleChange}
                            rows={4}
                            className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none focus:border-indigo-600 focus:bg-white font-medium resize-none transition-all"
                            placeholder="Enter your question here..."
                            required
                        />
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                            Image (Optional)
                        </label>
                        <div className="flex flex-col gap-4">
                            <input
                                type="text"
                                value={questionImageUrl}
                                onChange={(e) => setQuestionImageUrl(e.target.value)}
                                onBlur={handleQuestionUrlBlur}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:bg-white font-medium transition-all text-sm"
                                placeholder="Or paste Image URL here..."
                            />
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>
                        {formData.questionImage ? (
                            <div className="relative group mt-4">
                                <img
                                    src={formData.questionImage}
                                    alt="Question"
                                    className="w-full max-h-64 object-contain rounded-2xl border-2 border-slate-200 bg-slate-50"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData({ ...formData, questionImage: null });
                                        setQuestionImageUrl('');
                                    }}
                                    className="absolute top-4 right-4 w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full p-8 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl hover:bg-slate-100 hover:border-indigo-400 transition-all group"
                            >
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                                        <Upload className="text-slate-400 group-hover:text-indigo-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-600 group-hover:text-indigo-600 mb-1">Upload Image</p>
                                        <p className="text-xs text-slate-400">PNG, JPG up to 5MB</p>
                                    </div>
                                </div>
                            </button>
                        )}
                    </div>

                    {/* Options for MCQ */}
                    {formData.type.includes('mcq') && (
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                                Answer Options
                            </label>
                            <div className="space-y-3">
                                {formData.options.map((option, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, correctAnswer: index })}
                                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all ${formData.correctAnswer === index
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                                }`}
                                        >
                                            {formData.correctAnswer === index ? <CheckCircle2 size={16} /> : <div className="w-3 h-3 rounded-full border-2 border-current" />}
                                        </button>
                                        <input
                                            type="text"
                                            value={option}
                                            onChange={(e) => handleOptionChange(index, e.target.value)}
                                            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:bg-white font-medium transition-all"
                                            placeholder={`Option ${index + 1}`}
                                            required
                                        />
                                        {formData.options.length > 2 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveOption(index)}
                                                className="w-8 h-8 bg-rose-50 text-rose-600 rounded-lg flex items-center justify-center hover:bg-rose-100 transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={handleAddOption}
                                    className="w-full py-3 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-100 hover:border-indigo-400 hover:text-indigo-600 transition-all flex items-center justify-center gap-2"
                                >
                                    <Plus size={16} />
                                    Add Option
                                </button>
                            </div>
                            <p className="text-xs text-slate-500 mt-2 ml-1">Click the circle to mark the correct answer</p>
                        </div>
                    )}

                    {/* Explanation */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                            Explanation / Solution Text (Optional)
                        </label>
                        <textarea
                            name="explanation"
                            value={formData.explanation}
                            onChange={handleChange}
                            rows={3}
                            className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none focus:border-indigo-600 focus:bg-white font-medium resize-none transition-all"
                            placeholder="Explain the solution..."
                        />
                    </div>

                    {/* Solution Image Upload */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                            Solution Image (Optional)
                        </label>
                        <div className="flex flex-col gap-4">
                            <input
                                type="text"
                                value={solutionImageUrl}
                                onChange={(e) => setSolutionImageUrl(e.target.value)}
                                onBlur={handleSolutionUrlBlur}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:bg-white font-medium transition-all text-sm"
                                placeholder="Or paste Solution Image URL here..."
                            />
                            <input
                                type="file"
                                ref={solutionFileInputRef}
                                onChange={handleSolutionImageUpload}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>
                        {formData.solutionImage ? (
                            <div className="relative group mt-4">
                                <img
                                    src={formData.solutionImage}
                                    alt="Solution"
                                    className="w-full max-h-64 object-contain rounded-2xl border-2 border-slate-200 bg-slate-50"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData({ ...formData, solutionImage: null });
                                        setSolutionImageUrl('');
                                    }}
                                    className="absolute top-4 right-4 w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => solutionFileInputRef.current?.click()}
                                className="w-full p-8 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl hover:bg-slate-100 hover:border-indigo-400 transition-all group"
                            >
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                                        <ImageIcon className="text-slate-400 group-hover:text-indigo-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-600 group-hover:text-indigo-600 mb-1">Upload Solution Image</p>
                                        <p className="text-xs text-slate-400">PNG, JPG up to 5MB</p>
                                    </div>
                                </div>
                            </button>
                        )}
                    </div>

                    {/* Marks */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">
                            Marks
                        </label>
                        <input
                            type="number"
                            name="marks"
                            value={formData.marks}
                            onChange={handleChange}
                            min="1"
                            className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none focus:border-indigo-600 focus:bg-white font-bold transition-all"
                            required
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 pt-6 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                        >
                            <Save size={18} />
                            {question ? 'Update' : 'Add'} Question
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuestionEditor;
