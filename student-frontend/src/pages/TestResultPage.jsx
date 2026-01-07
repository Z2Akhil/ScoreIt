import React, { useState, useEffect } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import {
  Award,
  Clock,
  Target,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
  Sparkles,
  ChevronRight,
  Zap,
  BookOpen,
  History,
  Loader2
} from 'lucide-react';
import api from '../services/api';

const COLORS = ['#10b981', '#f43f5e', '#94a3b8'];

const TestResultPage = () => {
  const { testCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const submissionId = location.state?.submissionId;

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!submissionId) {
      setError('No submission found. Returning to dashboard.');
      setTimeout(() => navigate('/dashboard'), 3000);
      return;
    }

    const fetchResult = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/submissions/${submissionId}`);
        setResult(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch test results.');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [submissionId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="animate-spin text-indigo-600 mx-auto mb-4" size={48} />
          <p className="text-slate-600 font-bold">Calculating performance metrics...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 text-center shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center text-rose-500 mx-auto mb-8">
            <AlertCircle size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-4">Result Processing Error</h2>
          <p className="text-slate-500 font-medium mb-10">{error || 'Unable to retrieve result data.'}</p>
          <button onClick={() => navigate('/dashboard')} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold">
            Exit to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const correct = result.answers.filter(a => a.isCorrect).length;
  const incorrect = result.answers.filter(a => !a.isCorrect && a.selectedOption !== undefined).length;
  const skipped = result.test.totalQuestions || result.answers.length - (correct + incorrect); // Approximation if not stored

  const pieData = [
    { name: 'Correct', value: correct },
    { name: 'Incorrect', value: incorrect },
    { name: 'Unattempted', value: skipped > 0 ? skipped : 0 },
  ];

  const percentage = (result.score / result.test.totalMarks) * 100;
  const accuracy = (correct / (correct + incorrect)) * 100 || 0;

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">

        {/* Navigation */}
        <div className="flex items-center justify-between mb-10">
          <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold transition-colors group">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>
          <div className="flex gap-4">
            <button className="flex items-center gap-2 px-6 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-sm hover:shadow-md transition-all">
              <History size={16} /> History
            </button>
            <button className="flex items-center gap-2 px-6 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
              Download PDF
            </button>
          </div>
        </div>

        {/* Hero Score Section */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-8 md:p-12 mb-12 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50 rounded-full -mr-32 -mt-32 opacity-50 group-hover:scale-110 transition-transform duration-1000"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
                <Award size={14} /> Assessment Complete
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">{result.test.title}</h1>
              <p className="text-slate-500 font-medium mb-8 flex items-center gap-2 justify-center md:justify-start">
                Test Code: <span className="font-bold text-slate-900 uppercase">{testCode}</span>
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-8">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Performance</p>
                  <p className="text-4xl font-black text-indigo-600 leading-none">{percentage.toFixed(1)}%</p>
                </div>
                <div className="w-px h-12 bg-slate-100 hidden sm:block"></div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Attempt Date</p>
                  <p className="text-2xl font-black text-slate-900 leading-none">{new Date(result.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="w-56 h-56 rounded-[3rem] bg-indigo-600 flex flex-col items-center justify-center text-white shadow-2xl relative overflow-hidden rotate-3 hover:rotate-0 transition-transform duration-500 group-hover:shadow-indigo-200">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-700 to-blue-500 opacity-50"></div>
                <div className="relative z-10 text-center">
                  <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Total Score</p>
                  <h2 className="text-6xl font-black tracking-tighter">{result.score}</h2>
                  <div className="w-12 h-1 bg-white/30 mx-auto my-3 rounded-full"></div>
                  <p className="text-xl font-bold opacity-80">{result.test.totalMarks}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <MetricBox label="Accuracy" value={`${accuracy.toFixed(1)}%`} icon={<Target className="text-emerald-500" />} />
          <MetricBox label="Score %" value={`${percentage.toFixed(1)}%`} icon={<Zap className="text-indigo-500" />} />
          <MetricBox label="Correct" value={correct} icon={<CheckCircle2 className="text-indigo-500" />} />
          <MetricBox label="Wrong" value={incorrect} icon={<XCircle className="text-rose-500" />} />
        </div>

        {/* Analytics Breakdown */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Attempt Breakdown */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm lg:col-span-1">
            <h3 className="text-lg font-bold text-slate-900 mb-8">Attempt Analysis</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-4">
              <LegendItem label="Correct" color="bg-emerald-500" value={correct} />
              <LegendItem label="Wrong" color="bg-rose-500" value={incorrect} />
              <LegendItem label="Skipped" color="bg-slate-400" value={skipped} />
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm lg:col-span-2 flex items-center justify-center text-center">
            <div>
              <BookOpen size={48} className="text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-black text-slate-900 mb-2">Detailed Review Available</h3>
              <p className="text-slate-500 mb-8">Check every question, your selected answer, and the correct solution.</p>
              <Link to={`/submission/${submissionId}/review`} className="btn-primary px-8 py-3">View Detailed Solutions</Link>
            </div>
          </div>
        </div>

        {/* AI Analysis Section */}
        {result.aiAnalysis && (
          <div className="bg-slate-900 rounded-[3rem] p-10 md:p-14 mb-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,#4f46e520,transparent)]"></div>
            <div className="relative z-10 grid md:grid-cols-2 gap-16">
              <div>
                <div className="inline-flex items-center gap-2 bg-indigo-500 text-indigo-100 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-8">
                  <Sparkles size={14} fill="currentColor" /> AI Deep Analysis
                </div>
                <h3 className="text-3xl font-black text-white tracking-tight mb-8">Performance Insights</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                      <TrendingUp size={16} className="text-indigo-400" />
                    </div>
                    <p className="text-slate-300 font-medium leading-relaxed">{result.aiAnalysis.analysis}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-10">
                <h4 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
                  <Zap className="text-amber-400" size={20} fill="currentColor" />
                  Recommendations
                </h4>
                <div className="space-y-4">
                  {result.aiAnalysis.recommendations?.map((sugg, idx) => (
                    <div key={idx} className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl p-6 transition-all group flex items-start gap-4">
                      <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-xs shrink-0 group-hover:scale-110 transition-transform">
                        {idx + 1}
                      </span>
                      <p className="text-slate-200 text-sm font-bold leading-relaxed">{sugg}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Final CTA Area */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <Link
            to="/dashboard"
            className="px-10 py-5 bg-white border border-slate-200 text-slate-900 font-bold rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-3"
          >
            Dashboard <ChevronRight size={20} />
          </Link>
          <Link
            to="/practice-builder"
            className="px-10 py-5 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-indigo-200 hover:-translate-y-1 transition-all flex items-center gap-3"
          >
            Improve Skills <Zap size={20} fill="currentColor" />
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

const LegendItem = ({ label, color, value }) => (
  <div className="text-center">
    <div className="flex items-center justify-center gap-2 mb-1">
      <div className={`w-2 h-2 rounded-full ${color}`}></div>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <p className="font-bold text-slate-900">{value}</p>
  </div>
);

export default TestResultPage;