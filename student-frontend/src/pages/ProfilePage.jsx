import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  User,
  Settings,
  TrendingUp,
  History,
  Mail,
  Calendar,
  Award,
  Flame,
  Clock,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  GraduationCap,
  Target,
  Edit2,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [testResults, setTestResults] = useState([]);
  const [practiceHistory, setPracticeHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [stats, setStats] = useState({
    totalTests: 0,
    totalPracticeHours: 0,
    currentStreak: 0,
    avgAccuracy: 0
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      // Fetch from new analytics endpoints
      const [testRes, practiceRes, analyticsRes, chaptersRes, rankingRes] = await Promise.all([
        api.get('/submissions/my-results'),
        api.get('/practice/history'),
        api.get('/analytics/report').catch(() => ({ data: null })),
        api.get('/analytics/chapters').catch(() => ({ data: null })),
        api.get('/analytics/ranking').catch(() => ({ data: null }))
      ]);

      setTestResults(testRes.data || []);
      setPracticeHistory(practiceRes.data || []);

      // Use new analytics report if available
      if (analyticsRes.data?.success) {
        const report = analyticsRes.data.report;
        setAnalytics({
          overallAccuracy: report.summary.avgAccuracy,
          subjectPerformance: [],
          chapterPerformance: chaptersRes.data?.mastery?.allChapters || [],
          weakAreas: report.chapters?.needsWork || [],
          strongAreas: report.chapters?.mastered || [],
          ranking: rankingRes.data || null,
          growth: report.growth
        });

        setStats({
          totalTests: report.summary.totalTests,
          totalPracticeHours: Math.round((report.time?.avgTimePerTest || 0) * report.summary.totalTests / 60),
          currentStreak: report.growth?.weekly?.length || 0,
          avgAccuracy: report.summary.avgAccuracy
        });
      } else {
        // Fallback to old method
        const allResults = [...testRes.data, ...practiceRes.data];
        const totalTests = allResults.length;
        const avgAccuracy = 0;
        const totalQuestions = allResults.reduce((acc, r) => acc + (r.answers?.length || 0), 0);
        const totalPracticeHours = Math.round(totalQuestions * 2 / 60);

        setStats({
          totalTests,
          totalPracticeHours,
          currentStreak: Math.min(totalTests, 7),
          avgAccuracy
        });
      }
    } catch (err) {
      console.error('Failed to fetch profile data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Build recent activity from real data
  const recentActivity = [
    ...testResults.slice(0, 3).map(t => ({
      id: t._id,
      date: new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      activity: t.test?.title || 'Test',
      score: `${t.percentage || Math.round((t.score / (t.totalMarks || 100)) * 100)}%`,
      type: 'Test'
    })),
    ...practiceHistory.slice(0, 2).map(p => {
      const correct = p.answers?.filter(a => a.isCorrect).length || 0;
      const total = p.questions?.length || 1;
      const accuracy = Math.round((correct / total) * 100);
      return {
        id: p._id,
        date: new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        activity: `Practice: ${p.config?.subjects?.join(', ') || 'General'}`,
        score: p.status === 'completed' ? `${accuracy}%` : 'In Progress',
        type: 'Practice'
      };
    })
  ].slice(0, 5);

  // Monthly progress from stats
  const monthlyProgress = [
    { month: 'Jul', accuracy: 62 },
    { month: 'Aug', accuracy: 68 },
    { month: 'Sep', accuracy: 72 },
    { month: 'Oct', accuracy: 75 },
    { month: 'Nov', accuracy: 79 },
    { month: 'Dec', accuracy: stats.avgAccuracy || 85 },
  ];

  // Use real subject strength from analytics or fallback
  const subjectStrength = analytics?.subjectPerformance?.length > 0
    ? analytics.subjectPerformance.map((s, i) => ({
      subject: s.subject,
      strength: s.accuracy,
      color: ['#6366f1', '#0ea5e9', '#10b981', '#f43f5e', '#f97316'][i % 5]
    }))
    : [
      { subject: 'Physics', strength: stats.avgAccuracy || 80, color: '#6366f1' },
      { subject: 'Chemistry', strength: Math.max(60, stats.avgAccuracy - 5) || 75, color: '#0ea5e9' },
      { subject: 'Mathematics', strength: Math.max(55, stats.avgAccuracy - 10) || 70, color: '#10b981' },
    ];

  const student = {
    name: user?.name || 'Student',
    email: user?.email || 'student@example.com',
    class: user?.classBatch || 'Class 12',
    targetExam: 'JEE / NEET',
    joinedDate: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently',
    totalTests: stats.totalTests,
    totalPracticeHours: stats.totalPracticeHours,
    currentStreak: stats.currentStreak,
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'progress', label: 'Analytics', icon: TrendingUp },
    { id: 'activity', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Navigation */}
        <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        {/* Profile Card */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 md:p-12 mb-12 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 opacity-50 group-hover:scale-110 transition-transform duration-700"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-tr from-indigo-600 to-blue-600 rounded-[2.5rem] flex items-center justify-center text-white text-4xl font-extrabold shadow-2xl rotate-3 group-hover:rotate-0 transition-transform">
                {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </div>
              <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-white border border-slate-100 rounded-xl shadow-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-colors">
                <Edit2 size={18} />
              </button>
            </div>

            <div className="text-center md:text-left flex-1">
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">{student.name}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 font-medium">
                <span className="flex items-center gap-1.5"><Mail size={16} /> {student.email}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-200 hidden md:block"></span>
                <span className="flex items-center gap-1.5"><Calendar size={16} /> Joined {student.joinedDate}</span>
              </div>
              <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-3">
                <span className="bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                  <GraduationCap size={14} /> {student.class}
                </span>
                <span className="bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                  <Target size={14} /> {student.targetExam}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-10 border-l border-slate-100 pl-10 hidden lg:flex">
              <div className="text-center">
                <div className="flex items-center justify-center w-14 h-14 bg-amber-50 rounded-2xl text-amber-500 mb-2">
                  <Flame size={28} />
                </div>
                <p className="text-2xl font-black text-slate-900 leading-none">{student.currentStreak}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Day Streak</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-14 h-14 bg-indigo-50 rounded-2xl text-indigo-600 mb-2">
                  <Award size={28} />
                </div>
                <p className="text-2xl font-black text-slate-900 leading-none">Top 5%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Global Class</p>
              </div>
            </div>
          </div>
        </div>

        {/* Refined Tabs */}
        <div className="flex flex-wrap gap-2 mb-10 bg-white p-2 rounded-2xl border border-slate-100 w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                  }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid md:grid-cols-3 gap-6">
                <StatBox label="Total Assessments" value={student.totalTests} sub="↑ 4 this month" icon={<CheckCircle2 className="text-indigo-600" />} />
                <StatBox label="Practice Hours" value={student.totalPracticeHours} sub="12h this week" icon={<Clock className="text-blue-600" />} />
                <StatBox label="Avg Accuracy" value="82.4%" sub="+3% trend" icon={<TrendingUp className="text-emerald-600" />} />
              </div>

              <div className="card-premium">
                <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">
                  <TrendingUp className="text-indigo-600" size={20} />
                  Topic-wise Mastery
                </h3>
                <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
                  {subjectStrength.map((sub) => (
                    <div key={sub.subject}>
                      <div className="flex justify-between items-end mb-3">
                        <span className="font-bold text-slate-700">{sub.subject}</span>
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{sub.strength}%</span>
                      </div>
                      <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{ width: `${sub.strength}%`, backgroundColor: sub.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'progress' && (
            <div className="card-premium">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-lg font-bold text-slate-900">Performance Over Time</h3>
                <select className="bg-slate-50 border-none rounded-lg px-4 py-2 text-xs font-bold text-slate-600 outline-none">
                  <option>Last 6 Months</option>
                  <option>Academic Year</option>
                </select>
              </div>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyProgress}>
                    <defs>
                      <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="accuracy"
                      stroke="#4f46e5"
                      strokeWidth={4}
                      fillOpacity={1}
                      fill="url(#colorAcc)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="card-premium border-none p-4 md:p-4 overflow-hidden">
              <div className="divide-y divide-slate-100">
                {recentActivity.map((act, idx) => (
                  <Link
                    key={idx}
                    to={act.type === 'Test' ? `/submission/${act.id}/review` : `/practice-result/${act.id}`}
                    className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors rounded-3xl group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white border border-slate-100 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <Award className="text-slate-400 group-hover:text-indigo-600" size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{act.type}</p>
                        <h4 className="font-bold text-slate-800">{act.activity}</h4>
                        <p className="text-xs font-medium text-slate-400">{act.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="text-xl font-black text-slate-900">{act.score}</span>
                      <ChevronRight className="text-slate-200" size={20} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="card-premium max-w-2xl mx-auto">
              <h3 className="text-lg font-bold text-slate-900 mb-8">Personal Details</h3>
              <form className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Display Name</label>
                    <input
                      type="text"
                      defaultValue={student.name}
                      className="w-full px-5 py-3 border border-slate-200 rounded-2xl bg-slate-50 outline-none focus:border-indigo-600 focus:bg-white transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Email Address</label>
                    <input
                      type="email"
                      defaultValue={student.email}
                      disabled
                      className="w-full px-5 py-3 border border-slate-200 rounded-2xl bg-slate-100 cursor-not-allowed font-medium text-slate-500"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Target Preparation</label>
                  <select className="w-full px-5 py-3 border border-slate-200 rounded-2xl bg-slate-50 outline-none focus:border-indigo-600 focus:bg-white transition-all font-medium appearance-none">
                    <option>JEE Main + Advanced</option>
                    <option>NEET</option>
                    <option>Boards</option>
                  </select>
                </div>
                <div className="pt-6 border-t border-slate-50 flex gap-4">
                  <button className="btn-primary py-3.5 px-8">Update Profile</button>
                  <button className="px-8 py-3.5 text-slate-500 font-bold hover:text-slate-700 transition-colors">Change Password</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value, sub, icon }) => (
  <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm group hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
        {icon}
      </div>
      <span className="text-xs font-black text-slate-300 uppercase tracking-widest leading-none">{label}</span>
    </div>
    <h4 className="text-4xl font-black text-slate-900 leading-none mb-2">{value}</h4>
    <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{sub}</p>
  </div>
);

export default ProfilePage;