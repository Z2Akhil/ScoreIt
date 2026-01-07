import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Timer,
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layout,
  Info,
  ShieldCheck,
  Zap,
  Save,
  Pause,
  Play,
  Lightbulb,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Sparkles
} from 'lucide-react';
import api from '../services/api';
import MathText from '../components/MathText';

const PracticeAttemptPage = () => {
  const { practiceId } = useParams();
  const navigate = useNavigate();

  const [test, setTest] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showSolutions, setShowSolutions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTest();
  }, [practiceId]);

  const fetchTest = async () => {
    try {
      setLoading(true);
      const searchParams = new URLSearchParams(window.location.search);
      const mode = searchParams.get('mode');

      if (mode === 'pyq-set') {
        const res = await api.get(`/pyq-sets/${practiceId}`);
        const set = res.data.data;
        // Normalize to match PracticeTest structure
        setTest({
          ...set,
          config: {
            subjects: [set.examType.toUpperCase()],
            examType: set.examType
          },
          questions: set.questions,
          duration: set.durationMinutes
        });
        setTimeLeft((set.durationMinutes || 180) * 60);
      } else {
        const res = await api.get(`/practice/${practiceId}`);
        setTest(res.data);
        setTimeLeft((res.data.duration || 60) * 60);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load test');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (test && test.duration > 0 && !isPaused && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, isPaused, test]);

  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        answers: Object.entries(answers).map(([qId, val]) => ({
          questionId: qId,
          selectedOption: val
        }))
      };
      await api.post(`/practice/${practiceId}/submit`, payload);
      navigate(`/practice-result/${practiceId}`);
    } catch (err) {
      alert('Failed to submit: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Architecting Simulator...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[2rem] p-10 shadow-xl border border-slate-100 text-center">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-slate-900 mb-2">System Error</h2>
          <p className="text-slate-500 mb-8">{error}</p>
          <Link to="/practice-builder" className="btn-primary w-full inline-block py-4">Return to Builder</Link>
        </div>
      </div>
    );
  }

  const currentQuestion = test.questions[currentQuestionIndex] || test.questions[0];

  const getStatusStyle = (idx) => {
    const qId = test.questions[idx]?._id;
    if (currentQuestionIndex === idx) return 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50 scale-110';
    if (answers[qId] !== undefined) return 'bg-emerald-500 text-white shadow-md shadow-emerald-50';
    return 'bg-slate-100 text-slate-400 hover:bg-slate-200';
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-12 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">

        {/* Left: Main Content */}
        <div className="flex-1 space-y-6">
          {/* Top Info Bar */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-6 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <Link to="/practice-builder" className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-colors">
                <ArrowLeft size={18} />
              </Link>
              <div>
                <h2 className="text-lg font-bold text-slate-900 leading-none">
                  {test.config.subjects.join(', ')} Practice
                </h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest px-2 py-0.5 bg-indigo-50 rounded-full">
                    {test.config.examType}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {test.questions.length} Questions
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {test.duration > 0 && (
                <div className="flex items-center gap-4 bg-slate-900 px-6 py-3 rounded-2xl shadow-xl">
                  {isPaused ? <Pause className="text-amber-400" size={18} /> : <Timer className="text-indigo-400" size={18} />}
                  <span className={`text-xl font-mono font-bold ${isPaused ? 'text-amber-400' : 'text-white'}`}>
                    {formatTime(timeLeft)}
                  </span>
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  >
                    {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
                  </button>
                </div>
              )}
              <button
                onClick={() => setShowSolutions(!showSolutions)}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm transition-all ${showSolutions ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                {showSolutions ? <EyeOff size={18} /> : <Eye size={18} />}
                {showSolutions ? 'Hide' : 'Show'} Solution
              </button>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 md:p-12 min-h-[500px] flex flex-col relative overflow-hidden">
            {isPaused && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-md z-30 flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-amber-50 rounded-[2rem] flex items-center justify-center text-amber-500 mb-6 border border-amber-100">
                  <Pause size={48} fill="currentColor" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Practice Session Paused</h3>
                <p className="text-slate-500 font-medium mb-8 text-center px-12">Take a breather. Your progress is saved and the timer is stopped.</p>
                <button
                  onClick={() => setIsPaused(false)}
                  className="btn-primary py-4 px-12 text-lg"
                >
                  Resume Solving
                </button>
              </div>
            )}

            <div className="flex justify-between items-center mb-10">
              <span className="bg-slate-100 text-slate-500 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                Question {currentQuestionIndex + 1} of {test.questions.length}
              </span>
              <div className="flex items-center gap-3 flex-wrap justify-end">
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">
                  {currentQuestion.difficulty || 'Normal'}
                </span>
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">
                  {currentQuestion.questionType?.replace('_', ' ') || 'MCQ'}
                </span>
                {currentQuestion.year && (
                  <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full">
                    PYQ {currentQuestion.year}
                  </span>
                )}
                {currentQuestion.subject && (
                  <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-3 py-1 rounded-full">
                    {currentQuestion.subject}
                  </span>
                )}
                <button className="text-slate-400 hover:text-indigo-600 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1 transition-colors ml-2">
                  <Lightbulb size={14} /> Concept
                </button>
              </div>
            </div>

            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900 leading-relaxed mb-6">
                <MathText text={currentQuestion.questionText} />
              </h3>

              {(currentQuestion.questionImage || currentQuestion.questionImageUrl || currentQuestion.imageUrl || currentQuestion.image) && (
                <div className="mb-8 rounded-2xl overflow-hidden border border-slate-200">
                  <img
                    src={currentQuestion.questionImage || currentQuestion.questionImageUrl || currentQuestion.imageUrl || currentQuestion.image}
                    alt="Question"
                    className="w-full h-auto max-h-96 object-contain bg-slate-50"
                  />
                </div>
              )}

              <div className="space-y-3">
                {(!currentQuestion.questionType || currentQuestion.questionType === 'mcq_single') && currentQuestion.options?.map((option, idx) => {
                  const isCorrect = option.isCorrect;
                  const isSelected = answers[currentQuestion._id] === idx;
                  return (
                    <label
                      key={idx}
                      className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer group ${showSolutions
                        ? isCorrect ? 'border-emerald-500 bg-emerald-50/50' : isSelected ? 'border-rose-200 bg-rose-50/30' : 'border-slate-100'
                        : isSelected ? 'border-indigo-600 bg-indigo-50/50 shadow-sm' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 group-hover:border-indigo-400'
                        }`}>
                        {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                      <span className={`text-lg font-bold flex-1 ${isSelected ? 'text-indigo-900' : 'text-slate-600'}`}>
                        <MathText text={option.text || option || `Option ${String.fromCharCode(65 + idx)}`} />
                      </span>
                      {showSolutions && isCorrect && <CheckCircle2 className="text-emerald-500" size={20} />}
                      {showSolutions && isSelected && !isCorrect && <AlertCircle className="text-rose-400" size={20} />}
                      <input
                        type="radio"
                        name={`q-${currentQuestion._id}`}
                        checked={isSelected}
                        onChange={() => handleAnswerChange(currentQuestion._id, idx)}
                        disabled={showSolutions}
                        className="hidden"
                      />
                    </label>
                  );
                })}

                {currentQuestion.questionType === 'mcq_multiple' && currentQuestion.options?.map((option, idx) => {
                  const isCorrect = option.isCorrect;
                  const isSelected = (answers[currentQuestion._id] || []).includes(idx);
                  return (
                    <label
                      key={idx}
                      className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer group ${showSolutions
                        ? isCorrect ? 'border-emerald-500 bg-emerald-50/50' : isSelected ? 'border-rose-200 bg-rose-50/30' : 'border-slate-100'
                        : isSelected ? 'border-indigo-600 bg-indigo-50/50 shadow-sm' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 group-hover:border-indigo-400'
                        }`}>
                        {isSelected && <CheckCircle2 size={14} className="text-white" />}
                      </div>
                      <span className={`text-lg font-bold flex-1 ${isSelected ? 'text-indigo-900' : 'text-slate-600'}`}>
                        <MathText text={option.text || option || `Option ${String.fromCharCode(65 + idx)}`} />
                      </span>
                      {showSolutions && isCorrect && <CheckCircle2 className="text-emerald-500" size={20} />}
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          const current = answers[currentQuestion._id] || [];
                          if (e.target.checked) handleAnswerChange(currentQuestion._id, [...current, idx]);
                          else handleAnswerChange(currentQuestion._id, current.filter((i) => i !== idx));
                        }}
                        disabled={showSolutions}
                        className="hidden"
                      />
                    </label>
                  );
                })}

                {currentQuestion.questionType === 'numeric' && (
                  <div className="max-w-md space-y-4 pt-4">
                    <input
                      type="number"
                      step="any"
                      value={answers[currentQuestion._id] || ''}
                      onChange={(e) => handleAnswerChange(currentQuestion._id, e.target.value)}
                      disabled={showSolutions}
                      className="w-full px-8 py-6 text-3xl font-black text-center border-2 border-slate-100 rounded-[2rem] bg-slate-50 focus:bg-white focus:border-indigo-600 focus:shadow-xl outline-none transition-all"
                      placeholder="0.00"
                    />
                    {showSolutions && (
                      <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-[2rem] flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shrink-0">
                          <CheckCircle2 size={24} />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1">Correct Answer</p>
                          <p className="text-xl font-black text-slate-800">{currentQuestion.correctAnswer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {showSolutions && (currentQuestion.explanation || currentQuestion.solutionImage || currentQuestion.solutionImageUrl) && (
                <div className="mt-12 p-8 bg-indigo-50/50 rounded-[2.5rem] border border-indigo-100/50 animate-in fade-in duration-500">
                  <h4 className="flex items-center gap-2 font-black text-indigo-900 mb-4">
                    <Sparkles size={18} fill="currentColor" /> Detailed Explanation
                  </h4>
                  <div className="text-indigo-800 font-medium leading-relaxed">
                    <MathText text={currentQuestion.explanation} />
                  </div>
                  {currentQuestion.solutionImage || currentQuestion.solutionImageUrl ? (
                    <img
                      src={currentQuestion.solutionImage || currentQuestion.solutionImageUrl}
                      alt="Solution"
                      className="w-full max-h-64 object-contain rounded-2xl mt-4 border border-indigo-100 bg-white"
                    />
                  ) : null}
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="pt-12 mt-12 border-t border-slate-50 flex items-center justify-between">
              <button
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-slate-400 font-bold hover:text-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-0"
              >
                <ChevronLeft size={20} /> Previous
              </button>

              <div className="flex gap-4">
                <button
                  onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                  className="flex items-center gap-2 px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                >
                  Save & Next Question <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:w-80 space-y-6">
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8 sticky top-32">
            <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center justify-between">
              Topic Navigation
              <Layout size={18} className="text-slate-400" />
            </h3>

            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-3">
              {test.questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`w-full aspect-square rounded-xl text-xs font-black transition-all transform active:scale-90 ${getStatusStyle(idx)}`}
                >
                  {(idx + 1).toString().padStart(2, '0')}
                </button>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-slate-50">
              <div className="flex justify-between items-end mb-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Efficiency</p>
                <p className="text-sm font-black text-indigo-600">
                  {Math.round((Object.keys(answers).length / test.questions.length) * 100) || 0}%
                </p>
              </div>
              <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                <div
                  className="h-full bg-indigo-600 transition-all duration-1000"
                  style={{ width: `${(Object.keys(answers).length / test.questions.length) * 100}%` }}
                />
              </div>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full mt-10 py-5 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl active:scale-95"
            >
              Complete Practice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeAttemptPage;