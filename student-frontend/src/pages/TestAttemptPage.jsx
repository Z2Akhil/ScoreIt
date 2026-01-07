import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Timer as TimerIcon,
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
  ChevronDown,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import MathText from '../components/MathText';

const TestAttemptPage = () => {
  const { testCode } = useParams();
  const navigate = useNavigate();

  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submissionId, setSubmissionId] = useState(null);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/tests/code/${testCode}`);
        setTest(data.test);
        setQuestions(data.questions);
        setTimeLeft(data.test.duration * 60);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch test details.');
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [testCode]);

  useEffect(() => {
    if (testStarted && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [testStarted, timeLeft]);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleStartTest = async () => {
    try {
      setLoading(true);
      const { data } = await api.post('/submissions/start', { testId: test._id });
      setSubmissionId(data._id);
      setTestStarted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start test session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOption]) => ({
        questionId,
        selectedOption
      }));

      await api.post(`/submissions/submit/${submissionId}`, { answers: formattedAnswers });
      navigate(`/test-result/${testCode}`, { state: { submissionId } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit test. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  const getStatusStyle = (idx) => {
    const qId = questions[idx]?._id;
    if (currentQuestionIndex === idx) return 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 ring-4 ring-indigo-50 scale-110';
    if (answers[qId] !== undefined) return 'bg-emerald-500 text-white shadow-md shadow-emerald-100';
    return 'bg-slate-100 text-slate-400 hover:bg-slate-200';
  };

  if (loading && !testStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="animate-spin text-indigo-600 mx-auto mb-4" size={48} />
          <p className="text-slate-600 font-bold">Synchronizing with assessment servers...</p>
        </div>
      </div>
    );
  }

  if (error && !testStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 text-center shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center text-rose-500 mx-auto mb-8">
            <AlertCircle size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-4">Portal Connection Error</h2>
          <p className="text-slate-500 font-medium mb-10">{error}</p>
          <button onClick={() => navigate('/test-entry')} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold">
            Return to Test Entry
          </button>
        </div>
      </div>
    );
  }

  if (!testStarted && test) {
    return (
      <div className="min-h-screen pt-28 pb-20 px-6 lg:px-8 flex items-center justify-center bg-slate-50">
        <div className="max-w-4xl w-full bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 opacity-50"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                <Zap size={32} fill="currentColor" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{test.title}</h1>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Assessment Session • {testCode}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Duration</p>
                <p className="text-2xl font-black text-slate-900">{test.duration} Min</p>
              </div>
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Questions</p>
                <p className="text-2xl font-black text-slate-900">{questions.length}</p>
              </div>
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Marks</p>
                <p className="text-2xl font-black text-slate-900">{test.totalMarks}</p>
              </div>
            </div>

            <div className="space-y-4 mb-12 bg-amber-50/50 p-8 rounded-[2rem] border border-amber-100/50">
              <h3 className="font-bold text-amber-900 flex items-center gap-2 mb-4">
                <Info size={18} /> Essential Instructions
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-amber-800 text-sm font-medium">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-amber-500 mt-0.5 shrink-0" />
                  <p>This is a timed test. Timer starts when you begin.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-amber-500 mt-0.5 shrink-0" />
                  <p>Negative marking applies as per test configuration.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-amber-500 mt-0.5 shrink-0" />
                  <p>Do not refresh or close the tab during session.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-amber-500 mt-0.5 shrink-0" />
                  <p>Final results will be available after submission.</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartTest}
              className="w-full bg-slate-900 text-white py-6 rounded-3xl text-xl font-black shadow-2xl hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Zap size={20} fill="currentColor" />}
              {loading ? 'Initializing Session...' : 'Begin Assessment Now'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!testStarted) return null;

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-12 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">

        {/* Left: Main Question Area */}
        <div className="flex-1 space-y-6">
          {/* Header / Timer */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-6 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                <Layout size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 leading-none">{test.title}</h2>
                <div className="flex items-center gap-2 mt-2">
                  {autoSaved ? (
                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                      <Save size={10} /> Auto-saved
                    </span>
                  ) : (
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Questions Active</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-slate-900 px-6 py-3 rounded-2xl shadow-xl">
              <TimerIcon className="text-indigo-400" size={20} />
              <span className={`text-2xl font-mono font-bold ${timeLeft < 300 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 md:p-12 min-h-[500px] flex flex-col">
            <div className="flex justify-between items-center mb-10">
              <span className="bg-slate-100 text-slate-500 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <div className="flex items-center gap-3 flex-wrap justify-end">
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">
                  {currentQuestion.difficulty || 'Normal'}
                </span>
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">
                  {(currentQuestion.type || currentQuestion.questionType)?.replace('-', ' ')?.replace('_', ' ') || 'MCQ'}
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
                <button className="text-slate-400 hover:text-rose-500 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1 transition-colors ml-2">
                  <Flag size={14} /> Report Issue
                </button>
              </div>
            </div>

            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900 leading-relaxed mb-6">
                <MathText text={currentQuestion.questionText} />
              </h3>

              {/* Question Image */}
              {(currentQuestion.questionImage || currentQuestion.questionImageUrl || currentQuestion.imageUrl || currentQuestion.image) && (
                <div className="mb-8 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                  <img
                    src={currentQuestion.questionImage || currentQuestion.questionImageUrl || currentQuestion.imageUrl || currentQuestion.image}
                    alt="Question illustration"
                    className="w-full h-auto max-h-96 object-contain"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                </div>
              )}

              {/* Options */}
              <div className="space-y-3">
                {/* Handle both type formats: 'mcq-single'/'mcq-multiple' and 'mcq_single'/'mcq_multiple' */}
                {(() => {
                  const qType = currentQuestion.type || currentQuestion.questionType || '';
                  const isMCQ = qType.includes('mcq');
                  const isMultiple = qType.includes('multiple');
                  const isNumeric = qType === 'numeric';

                  if (isMCQ && currentQuestion.options) {
                    return currentQuestion.options.map((option, idx) => {
                      const isSelected = isMultiple
                        ? answers[currentQuestion._id]?.includes(idx)
                        : answers[currentQuestion._id] === idx;

                      return (
                        <label
                          key={idx}
                          className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer group ${isSelected
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                            : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                          <div className={`w-6 h-6 rounded-${isMultiple ? 'lg' : 'full'} border-2 flex items-center justify-center transition-all ${isSelected
                            ? 'border-indigo-600 bg-indigo-600'
                            : 'border-slate-300 group-hover:border-indigo-400'
                            }`}>
                            {isSelected && (
                              isMultiple ? <CheckCircle2 size={14} className="text-white" /> : <div className="w-2 h-2 bg-white rounded-full"></div>
                            )}
                          </div>
                          <input
                            type={isMultiple ? "checkbox" : "radio"}
                            name={`q-${currentQuestion._id}`}
                            checked={isSelected}
                            onChange={(e) => {
                              if (isMultiple) {
                                const current = answers[currentQuestion._id] || [];
                                if (e.target.checked) handleAnswerChange(currentQuestion._id, [...current, idx]);
                                else handleAnswerChange(currentQuestion._id, current.filter((i) => i !== idx));
                              } else {
                                handleAnswerChange(currentQuestion._id, idx);
                              }
                            }}
                            className="hidden"
                          />
                          <span className={`text-lg font-bold ${isSelected ? 'text-indigo-900' : 'text-slate-600'}`}>
                            <MathText text={option.text || option} />
                          </span>
                        </label>
                      );
                    });
                  }

                  if (isNumeric) {
                    return (
                      <div className="max-w-xs relative group pt-4">
                        <input
                          type="number"
                          step="any"
                          value={answers[currentQuestion._id] || ''}
                          onChange={(e) => handleAnswerChange(currentQuestion._id, e.target.value)}
                          className="w-full px-8 py-6 text-3xl font-black text-center border-2 border-slate-100 rounded-[2rem] bg-slate-50 focus:bg-white focus:border-indigo-600 focus:shadow-xl outline-none transition-all"
                          placeholder="0.00"
                        />
                      </div>
                    );
                  }

                  return null;
                })()}
              </div>
            </div>

            {/* Navigation Controls */}
            <div className="pt-12 mt-12 border-t border-slate-50 flex items-center justify-between">
              <button
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-slate-400 font-bold hover:text-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-0"
              >
                <ChevronLeft size={20} /> Previous
              </button>

              <div className="flex gap-4">
                <button className="px-8 py-3 rounded-xl border border-slate-200 text-slate-500 font-bold hover:bg-slate-50 transition-colors">
                  Mark for Review
                </button>
                {currentQuestionIndex === questions.length - 1 ? (
                  <button
                    onClick={() => setShowSubmitConfirm(true)}
                    className="px-10 py-3 bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-200 hover:bg-rose-700 transition-all active:scale-95"
                  >
                    Finalize Submission
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                    className="flex items-center gap-2 px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    Save & Next <ChevronRight size={20} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sidebar / Palette */}
        <div className="lg:w-80 space-y-6">
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8 sticky top-32">
            <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center justify-between">
              Navigation Palette
              <Layout size={18} className="text-slate-400" />
            </h3>

            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-3">
              {questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`w-full aspect-square rounded-xl text-xs font-black transition-all transform active:scale-90 ${getStatusStyle(idx)}`}
                >
                  {(idx + 1).toString().padStart(2, '0')}
                </button>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-slate-50 space-y-4">
              <LegendItem color="bg-emerald-500" label="Answered" />
              <LegendItem color="bg-slate-100" label="Pending" />
              <LegendItem color="bg-indigo-600" label="Current" />
            </div>

            <button
              onClick={() => setShowSubmitConfirm(true)}
              className="w-full mt-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 group"
            >
              <ShieldCheck size={18} className="text-indigo-400 group-hover:scale-110 transition-transform" />
              End Session
            </button>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center text-rose-500 mb-8">
              <AlertCircle size={48} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-4">Finalize Test?</h3>
            <p className="text-slate-500 font-medium leading-relaxed mb-10">
              You have attempted <b>{Object.keys(answers).length}</b> of <b>{questions.length}</b> questions.
              Submitting now will end your session and calculate your results.
            </p>
            <div className="flex flex-col gap-3">
              <button
                disabled={loading}
                onClick={handleSubmit}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Yes, Submit My Answers'}
              </button>
              <button
                disabled={loading}
                onClick={() => setShowSubmitConfirm(false)}
                className="w-full py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors disabled:opacity-50"
              >
                No, Continue Solving
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-3">
    <div className={`w-3 h-3 rounded-full ${color}`}></div>
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
  </div>
);

export default TestAttemptPage;