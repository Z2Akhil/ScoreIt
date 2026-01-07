import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import {
  Award,
  Clock,
  Target,
  TrendingUp,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  ChevronRight,
  Zap,
  BookOpen,
  History,
  AlertCircle,
  Loader2,
  Layout
} from 'lucide-react';
import api from '../services/api';
import MathText from '../components/MathText';

const PracticeResultPage = () => {
  const { practiceId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResult();
  }, [practiceId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/practice/${practiceId}`);
      setResult(res.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load result');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div className="card-premium p-10 max-w-md w-full">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-slate-900 mb-2">Error</h2>
          <p className="text-slate-500 mb-8">{error}</p>
          <Link to="/dashboard" className="btn-primary w-full inline-block">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const stats = {
    totalQuestions: result.questions.length,
    attempted: result.answers.length,
    correct: result.answers.filter(a => a.isCorrect).length,
    incorrect: result.answers.filter(a => !a.isCorrect).length,
    score: result.score,
    accuracy: result.answers.length > 0
      ? Math.round((result.answers.filter(a => a.isCorrect).length / result.answers.length) * 100)
      : 0,
    timeSpent: Math.round((new Date(result.endTime) - new Date(result.startTime)) / 60000)
  };

  const barData = [
    { name: 'Correct', value: stats.correct, color: '#10b981' },
    { name: 'Incorrect', value: stats.incorrect, color: '#f43f5e' },
    { name: 'Skipped', value: stats.totalQuestions - stats.attempted, color: '#94a3b8' }
  ];

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">

        {/* Navigation */}
        <div className="flex items-center justify-between mb-10">
          <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold transition-colors group">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>
          <button className="flex items-center gap-2 px-6 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-sm hover:shadow-md transition-all">
            <History size={16} /> Full History
          </button>
        </div>

        {/* Hero Score Section */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-8 md:p-12 mb-12 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-50 rounded-full -mr-32 -mt-32 opacity-50 group-hover:scale-110 transition-transform duration-1000"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-purple-50 text-purple-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
                <Sparkles size={14} fill="currentColor" /> Practice Session Summary
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">
                {result.config.subjects.join(', ')} Practice
              </h1>
              <p className="text-slate-500 font-medium mb-8 flex items-center gap-2 justify-center md:justify-start">
                {new Date(result.createdAt).toLocaleDateString()}
                <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
                Correct: <span className="font-bold text-emerald-600">{stats.correct}</span> / {stats.totalQuestions}
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-8">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Accuracy</p>
                  <p className="text-4xl font-black text-emerald-500 leading-none">{stats.accuracy}%</p>
                </div>
                <div className="w-px h-12 bg-slate-100 hidden sm:block"></div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Pace</p>
                  <p className="text-4xl font-black text-slate-900 leading-none">
                    {(stats.timeSpent / (stats.attempted || 1)).toFixed(1)}m <span className="text-lg text-slate-400 font-bold">/ q</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="w-52 h-52 rounded-[2.5rem] bg-indigo-600 flex flex-col items-center justify-center text-white shadow-2xl relative overflow-hidden rotate-3 hover:rotate-0 transition-transform duration-500 group-hover:shadow-indigo-200">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-700 to-purple-500 opacity-50"></div>
                <div className="relative z-10 text-center">
                  <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Session Complete</p>
                  <CheckCircle2 size={48} className="mx-auto" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <MetricBox label="Efficiency" value={stats.accuracy > 80 ? 'High' : 'Normal'} icon={<Zap className="text-amber-500" />} />
          <MetricBox label="Time Taken" value={`${stats.timeSpent} min`} icon={<Clock className="text-blue-500" />} />
          <MetricBox label="Attempts" value={stats.attempted} icon={<CheckCircle2 className="text-emerald-500" />} />
          <MetricBox label="Skipped" value={stats.totalQuestions - stats.attempted} icon={<History className="text-slate-400" />} />
        </div>

        {/* Chart Section */}
        <div className="card-premium mb-12">
          <h3 className="text-lg font-bold text-slate-900 mb-10 flex items-center gap-2">
            <Target className="text-indigo-600" size={20} />
            Question Breakdown
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={60}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Analysis (Simplified for now) */}
        <div className="grid lg:grid-cols-2 gap-12 mb-12">
          <div className="bg-slate-900 rounded-[3rem] p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,#8b5cf620,transparent)]"></div>
            <div className="relative z-10">
              <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
                <Sparkles className="text-purple-400" size={24} fill="currentColor" />
                Performance Summary
              </h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-1" />
                  <p className="text-slate-300 font-medium leading-relaxed">
                    You answered {stats.correct} questions correctly out of {stats.totalQuestions}.
                  </p>
                </div>
                <div className="flex gap-4">
                  <TrendingUp size={18} className="text-indigo-400 shrink-0 mt-1" />
                  <p className="text-slate-300 font-medium leading-relaxed">
                    Your accuracy stands at {stats.accuracy}%.
                    Keep practicing to reach the 90% benchmark.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="card-premium border-none shadow-xl bg-white p-10">
            <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
              <Zap className="text-amber-500" size={24} fill="currentColor" />
              Growth Plan
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-indigo-200 transition-all">
                <span className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-indigo-600 font-bold text-xs shrink-0 group-hover:scale-110 transition-transform">
                  1
                </span>
                <p className="text-slate-700 font-bold text-sm leading-relaxed">Review incorrect attempts to identify conceptual gaps.</p>
              </div>
              <div className="flex items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-indigo-200 transition-all">
                <span className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-indigo-600 font-bold text-xs shrink-0 group-hover:scale-110 transition-transform">
                  2
                </span>
                <p className="text-slate-700 font-bold text-sm leading-relaxed">Practice more questions from {result.config.chapters.join(', ') || 'selected chapters'}.</p>
              </div>
            </div>
            <Link to="/practice-builder" className="w-full mt-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 group">
              Launch Targeted Drill <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Question Review Section */}
        <div className="card-premium mb-12">
          <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
            <BookOpen className="text-indigo-600" size={24} />
            Review Solutions
          </h3>
          <div className="space-y-6">
            {result.questions.map((question, idx) => {
              const userAnswer = result.answers.find(a => a.questionId === question._id);
              const isCorrect = userAnswer?.isCorrect;
              const questionType = question.questionType || question.type;

              return (
                <div
                  key={question._id}
                  className={`p-6 rounded-2xl border-2 ${isCorrect
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : userAnswer
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-slate-50 border-slate-200'
                    }`}
                >
                  <div className="flex items-start gap-4">
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${isCorrect
                      ? 'bg-emerald-500 text-white'
                      : userAnswer
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-300 text-white'
                      }`}>
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-full">
                          {question.difficulty || 'Normal'}
                        </span>
                        <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-full">
                          {question.questionType?.replace('_', ' ') || 'MCQ'}
                        </span>
                        {question.year && (
                          <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2.5 py-1 rounded-full">
                            PYQ {question.year}
                          </span>
                        )}
                        {question.subject && (
                          <span className="text-[9px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-2.5 py-1 rounded-full">
                            {question.subject}
                          </span>
                        )}
                      </div>
                      <div className="text-slate-900 font-medium mb-4">
                        <MathText text={question.questionText} />
                      </div>

                      {(question.questionImage || question.questionImageUrl || question.imageUrl || question.image) && (
                        <div className="mb-4 rounded-xl overflow-hidden border border-slate-200">
                          <img
                            src={question.questionImage || question.questionImageUrl || question.imageUrl || question.image}
                            alt="Question"
                            className="w-full h-auto max-h-64 object-contain bg-slate-50"
                          />
                        </div>
                      )}

                      {/* Options for MCQ */}
                      {(questionType?.includes('mcq') || questionType?.includes('MCQ')) && question.options && (
                        <div className="grid gap-2 mb-4">
                          {question.options.map((opt, optIdx) => {
                            const optionText = typeof opt === 'string' ? opt : opt.text;
                            const isCorrectOption = Array.isArray(question.correctAnswer)
                              ? question.correctAnswer.includes(optIdx)
                              : question.correctAnswer === optIdx || (typeof opt === 'object' && opt.isCorrect);
                            const userSelectedThis = Array.isArray(userAnswer?.selectedOption)
                              ? userAnswer.selectedOption.includes(optIdx)
                              : userAnswer?.selectedOption === optIdx;

                            return (
                              <div
                                key={optIdx}
                                className={`px-4 py-3 rounded-xl text-sm font-medium ${isCorrectOption
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : userSelectedThis
                                    ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                    : 'bg-white border border-slate-200 text-slate-600'
                                  }`}
                              >
                                <span className="font-bold mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                                <MathText text={optionText} className="inline" />
                                {isCorrectOption && <CheckCircle2 className="inline ml-2 text-emerald-600" size={16} />}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Numeric Answer */}
                      {questionType === 'numeric' && (
                        <div className="mb-4 p-4 bg-white rounded-xl border border-slate-200">
                          <p className="text-sm text-slate-500 mb-1">Correct Answer:</p>
                          <p className="text-lg font-bold text-emerald-600">{question.correctAnswer}</p>
                          {userAnswer && (
                            <>
                              <p className="text-sm text-slate-500 mt-2 mb-1">Your Answer:</p>
                              <p className={`text-lg font-bold ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {userAnswer.selectedOption || 'Not answered'}
                              </p>
                            </>
                          )}
                        </div>
                      )}

                      {/* Explanation */}
                      {(question.explanation || question.solutionImage || question.solutionImageUrl || (typeof question.options?.[0] === 'object' && question.options.some(o => o.explanation))) && (
                        <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                          <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-2">
                            <Sparkles size={14} className="inline mr-1" />
                            Explanation
                          </p>
                          <div className="text-sm text-indigo-900 font-medium leading-relaxed">
                            <MathText text={question.explanation || question.options?.find(o => o.isCorrect)?.explanation || 'Solution explanation not available.'} />
                          </div>
                          {(question.solutionImage || question.solutionImageUrl) && (
                            <img
                              src={question.solutionImage || question.solutionImageUrl}
                              alt="Solution"
                              className="w-full max-h-64 object-contain rounded-xl mt-4 border border-indigo-100 bg-white"
                            />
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

        {/* Final Actions */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <Link
            to="/practice-builder"
            className="px-10 py-4 bg-white border border-slate-200 text-slate-900 font-bold rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-3"
          >
            Configure New Drill <Layout size={20} />
          </Link>
          <Link
            to="/dashboard"
            className="px-10 py-4 bg-slate-800 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-3"
          >
            Back to Center <TrendingUp size={20} />
          </Link>
        </div>

      </div>
    </div>
  );
};

const MetricBox = ({ label, value, icon }) => (
  <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm group hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors shrink-0">
        {icon}
      </div>
      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none text-right">{label}</span>
    </div>
    <h4 className="text-3xl font-black text-slate-900 leading-none">{value}</h4>
  </div>
);

export default PracticeResultPage;