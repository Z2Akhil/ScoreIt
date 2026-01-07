import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  Trophy,
  Target,
  Clock,
  Star,
  ChevronRight,
  Zap,
  BookOpen,
  PieChart,
  TrendingUp,
  History,
  Layout,
  Award,
  Sparkles,
  ArrowUpRight,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState([]);
  const [practiceHistory, setPracticeHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [performanceData, setPerformanceData] = useState([]);
  const [stats, setStats] = useState({
    accuracy: 0,
    avgPace: '0m/q',
    testsCompleted: 0,
    streak: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch dashboard analytics from new endpoint
      const [analyticsRes, testRes, practiceRes] = await Promise.all([
        api.get('/analytics/dashboard').catch(() => ({ data: null })),
        api.get('/submissions/my-results'),
        api.get('/practice/history')
      ]);

      setTestResults(testRes.data || []);
      setPracticeHistory(practiceRes.data || []);

      // Use new analytics data if available
      if (analyticsRes.data?.success) {
        const { stats: apiStats, performanceData: apiPerfData } = analyticsRes.data;
        setStats({
          accuracy: apiStats.accuracy || '0%',
          avgPace: apiStats.avgPace || '0s',
          testsCompleted: apiStats.testsCompleted || 0,
          streak: apiStats.streak || 0
        });
        setPerformanceData(apiPerfData || []);
      } else {
        // Fallback to old calculation method
        const allResults = [...testRes.data, ...practiceRes.data];
        if (allResults.length > 0) {
          const totalCorrect = allResults.reduce((acc, r) => acc + (r.answers?.filter(a => a.isCorrect).length || 0), 0);
          const totalAttempted = allResults.reduce((acc, r) => acc + (r.answers?.length || 0), 0);
          const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

          setStats({
            accuracy: `${accuracy}%`,
            avgPace: '1.5m/q',
            testsCompleted: allResults.length,
            streak: Math.min(allResults.length, 7)
          });

          // Generate fallback performance data
          setPerformanceData([
            { name: 'Mon', score: 65 },
            { name: 'Tue', score: 72 },
            { name: 'Wed', score: 68 },
            { name: 'Thu', score: 80 },
            { name: 'Fri', score: 85 },
            { name: 'Sat', score: 92 },
            { name: 'Sun', score: accuracy || 88 },
          ]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Combine recent tests and practice for activity log
  const recentActivity = [
    ...testResults.slice(0, 3).map(t => ({
      id: t._id,
      title: t.test?.title || 'Unknown Test',
      subject: t.test?.subjects?.join(', ') || 'Mixed',
      date: new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: `${t.score}/${t.totalMarks || t.test?.totalMarks || 100}`,
      status: t.status,
      type: 'Teacher Test',
      icon: <Zap size={18} />
    })),
    ...practiceHistory.slice(0, 2).map(p => ({
      id: p._id,
      title: `${p.config?.subjects?.join(', ') || 'General'} Practice`,
      subject: p.config?.examType || 'Mixed',
      date: new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: p.status === 'completed' ? `${p.answers?.filter(a => a.isCorrect).length || 0}/${p.questions?.length || 0} Qs` : 'Pending',
      status: p.status,
      type: 'Practice',
      icon: <BookOpen size={18} />
    }))
  ].slice(0, 5);

  return (
    <div className="min-h-screen pt-28 pb-12 px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">

        {/* Top Header & Identity */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-16">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest mb-4 border border-indigo-100">
              <Layout size={12} fill="currentColor" /> Student Command Center
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-none mb-4">
              Welcome back, <span className="text-indigo-600">{user?.name?.split(' ')[0] || 'Student'}.</span>
            </h1>
            <p className="text-slate-500 font-medium text-lg leading-relaxed">
              {loading ? 'Loading your performance data...' : (
                testResults.length + practiceHistory.length > 0
                  ? `You've completed ${stats.testsCompleted} assessments with ${stats.accuracy} accuracy.`
                  : 'Start your learning journey by taking a test or creating a practice session.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
                <Trophy size={28} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Weekly Rank</p>
                <p className="text-xl font-black text-slate-900 leading-none">#12 <span className="text-xs text-slate-400 font-bold ml-1">of 540</span></p>
              </div>
            </div>
            <div className="hidden sm:flex bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-xl items-center gap-4">
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
                <Award size={28} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">Total Points</p>
                <p className="text-xl font-black text-white leading-none">12,450 XP</p>
              </div>
            </div>
          </div>
        </div>

        {/* Essential Actions Matrix */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <ActionCard
            to="/test-entry"
            title="Live Assessment"
            desc="Join a teacher's test using a unique HEX code."
            icon={<Zap size={32} />}
            color="indigo"
            dark
          />
          <ActionCard
            to="/practice-builder"
            title="Custom Practice"
            desc="Build AI drills for specific chapters & difficulty."
            icon={<BookOpen size={32} />}
            color="emerald"
          />
          <ActionCard
            to="/profile"
            title="Achievement Hub"
            desc="Review badges, certificates, and deep analytics."
            icon={<Target size={32} />}
            color="amber"
          />
        </div>

        {/* Analytics Section */}
        <div className="grid lg:grid-cols-3 gap-12 mb-16">

          <div className="lg:col-span-2 space-y-12">
            {/* Main Chart */}
            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 opacity-30 group-hover:scale-110 transition-transform duration-1000"></div>

              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6 mb-12">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                    <TrendingUp className="text-indigo-600" size={24} />
                    Growth Pattern
                  </h3>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Consistency Analysis • Last 7 Days</p>
                </div>
                <div className="flex gap-2">
                  <button className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-lg">Daily</button>
                  <button className="px-5 py-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-600 font-bold text-xs transition-colors">Cumulative</button>
                </div>
              </div>

              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 800 }}
                      dy={15}
                    />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ fontWeight: 900, color: '#4f46e5' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#6366f1"
                      strokeWidth={6}
                      fillOpacity={1}
                      fill="url(#colorScore)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Secondary Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <MiniStatsBox icon={<Star className="text-amber-500" />} label="Accuracy" value={loading ? '...' : stats.accuracy} />
              <MiniStatsBox icon={<Clock className="text-indigo-500" />} label="Avg Pace" value={loading ? '...' : stats.avgPace} />
              <MiniStatsBox icon={<PieChart className="text-sky-500" />} label="Tests Done" value={loading ? '...' : stats.testsCompleted} />
              <MiniStatsBox icon={<Zap className="text-rose-500" />} label="Streak" value={loading ? '...' : `${stats.streak} Days`} />
            </div>
          </div>

          {/* Activity Column */}
          <div className="space-y-8">
            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm min-h-full">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-3">
                  <History className="text-slate-400" size={24} />
                  Log Activity
                </h3>
              </div>

              <div className="space-y-8">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="animate-spin text-indigo-600" size={32} />
                  </div>
                ) : recentActivity.length === 0 ? (
                  <div className="text-center py-12">
                    <History className="text-slate-200 mx-auto mb-4" size={48} />
                    <p className="text-slate-400 font-medium">No activity yet. Start a test or practice!</p>
                  </div>
                ) : (
                  recentActivity.map((test) => (
                    <Link to={test.type === 'Teacher Test' ? `/submission/${test.id}/review` : `/practice-result/${test.id}`} key={test.id} className="group block">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors shrink-0">
                          {test.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{test.type}</p>
                              <h4 className="font-extrabold text-slate-900 leading-tight mt-1 group-hover:text-indigo-600 transition-colors line-clamp-1">{test.title}</h4>
                            </div>
                            <div className="text-right shrink-0">
                              {test.score !== 'Pending' ? (
                                <span className="text-sm font-black text-slate-900 group-hover:text-indigo-600">{test.score}</span>
                              ) : (
                                <span className="text-[10px] font-black text-amber-500 bg-amber-50 px-2.5 py-1 rounded-full uppercase tracking-widest">Ongoing</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-3 text-[11px] font-bold text-slate-400">
                            <span>{test.subject}</span>
                            <span>{test.date}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              <Link
                to="/profile"
                className="w-full mt-12 py-5 bg-slate-900 text-white font-bold rounded-[2rem] shadow-xl hover:shadow-indigo-100 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 group"
              >
                Full Performance Profile
                <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

const ActionCard = ({ to, title, desc, icon, color, dark = false }) => {
  const colorClasses = {
    indigo: 'text-indigo-600 bg-indigo-50',
    emerald: 'text-emerald-600 bg-emerald-50',
    amber: 'text-amber-600 bg-amber-50',
  };

  return (
    <Link
      to={to}
      className={`group relative overflow-hidden rounded-[3rem] p-10 transition-all hover:-translate-y-2 hover:shadow-2xl ${dark ? 'bg-slate-900 text-white' : 'bg-white border border-slate-100 text-slate-900'
        }`}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover:opacity-20 transition-opacity ${color === 'indigo' ? 'bg-indigo-500' : color === 'emerald' ? 'bg-emerald-500' : 'bg-amber-500'
        }`}></div>

      <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mb-8 transition-transform group-hover:scale-110 duration-500 ${dark ? 'bg-white/10 text-white' : colorClasses[color]
        }`}>
        {icon}
      </div>
      <h3 className="text-2xl font-black tracking-tight mb-3">{title}</h3>
      <p className={`font-medium mb-8 leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
        {desc}
      </p>
      <div className={`flex items-center gap-2 font-black text-xs uppercase tracking-widest transition-transform group-hover:translate-x-2 ${dark ? 'text-white' : color === 'indigo' ? 'text-indigo-600' : color === 'emerald' ? 'text-emerald-600' : 'text-amber-600'
        }`}>
        Access Now <ChevronRight size={16} />
      </div>
    </Link>
  );
};

const MiniStatsBox = ({ icon, label, value }) => (
  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-indigo-50 transition-colors">
      {icon}
    </div>
    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-3">{label}</p>
    <h4 className="text-2xl font-black text-slate-900 leading-none">{value}</h4>
  </div>
);

export default DashboardPage;

const StatCard = ({ icon, label, value, trend }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center mb-4">
      {icon}
    </div>
    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none mb-2">{label}</p>
    <div className="flex items-end justify-between">
      <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
      <span className={`text-xs font-bold ${trend.startsWith('+') ? 'text-emerald-600' : trend.startsWith('-') ? 'text-rose-600' : 'text-slate-500'}`}>
        {trend}
      </span>
    </div>
  </div>
);