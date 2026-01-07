import React from 'react';
import {
    Edit2,
    Trash2,
    Image as ImageIcon,
    CheckCircle2
} from 'lucide-react';
import MathText from './MathText';

const QuestionCard = ({ question, index, onEdit, onDelete }) => {
    const getTypeLabel = (type) => {
        const labels = {
            'mcq-single': 'Single Choice',
            'mcq-multiple': 'Multiple Choice',
            'numeric': 'Numerical',
            'subjective': 'Subjective'
        };
        return labels[type] || type;
    };

    const getTypeColor = (type) => {
        const colors = {
            'mcq-single': 'bg-indigo-50 text-indigo-700 border-indigo-200',
            'mcq-multiple': 'bg-purple-50 text-purple-700 border-purple-200',
            'numeric': 'bg-emerald-50 text-emerald-700 border-emerald-200',
            'subjective': 'bg-amber-50 text-amber-700 border-amber-200'
        };
        return colors[type] || 'bg-slate-50 text-slate-700 border-slate-200';
    };

    return (
        <div className="card-premium p-6 group hover:border-indigo-200">
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                        <span className="text-sm font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
                            Q{index + 1}
                        </span>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${getTypeColor(question.type)}`}>
                            {getTypeLabel(question.type)}
                        </span>
                        {question.year && (
                            <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                                PYQ {question.year}
                            </span>
                        )}
                        {question.subject && (
                            <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                                {question.subject}
                            </span>
                        )}
                        <span className="text-sm font-bold text-indigo-600 ml-auto">
                            {question.marks} marks
                        </span>
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mb-4 leading-relaxed">
                        <MathText text={question.questionText} />
                    </h4>

                    {question.questionImage && (
                        <div className="mb-4 relative group/img">
                            <img
                                src={question.questionImage}
                                alt="Question"
                                className="w-full max-h-48 object-contain rounded-xl border border-slate-200 bg-slate-50"
                            />
                            <div className="absolute top-2 left-2 bg-slate-900/70 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                <ImageIcon size={12} />
                                Image
                            </div>
                        </div>
                    )}

                    {question.type.includes('mcq') && question.options && (
                        <div className="space-y-2">
                            {question.options.map((option, idx) => {
                                // always work with an array
                                const correctIndexes = Array.isArray(question.correctAnswer)
                                    ? question.correctAnswer
                                    : [question.correctAnswer];

                                const isCorrect = correctIndexes.includes(idx);

                                return (
                                    <div
                                        key={idx}
                                        className={`p-3 rounded-xl flex items-center gap-3 ${isCorrect
                                            ? 'bg-emerald-50 border-2 border-emerald-300'
                                            : 'bg-slate-50 border border-slate-200'
                                            }`}
                                    >
                                        {isCorrect && (
                                            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                        )}
                                        <span className="font-medium text-slate-700">
                                            <MathText text={typeof option === 'object' ? option.text : option} />
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {question.type === 'numeric' && (
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                            <p className="text-xs font-bold text-emerald-700 uppercase tracking-widest mb-1">Correct Answer</p>
                            <p className="text-xl font-black text-slate-900">{question.correctAnswer}</p>
                        </div>
                    )}

                    {(question.explanation || question.solutionImage) && (
                        <div className="mt-6 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">Solution Explanation</p>
                            {question.explanation && <MathText text={question.explanation} className="text-slate-600 text-sm leading-relaxed" />}
                            {question.solutionImage && (
                                <img src={question.solutionImage} alt="Solution" className="w-full max-h-48 object-contain rounded-xl mt-3" />
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <button
                    onClick={onEdit}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-all border border-indigo-200"
                >
                    <Edit2 size={14} />
                    Edit
                </button>
                <button
                    onClick={onDelete}
                    className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-700 rounded-xl font-bold text-sm hover:bg-rose-100 transition-all border border-rose-200"
                >
                    <Trash2 size={14} />
                    Delete
                </button>
            </div>
        </div>
    );
};

export default QuestionCard;
