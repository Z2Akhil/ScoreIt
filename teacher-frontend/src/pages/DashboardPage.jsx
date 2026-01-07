import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    PlusCircle,
    BarChart3,
    Users,
    Clock,
    CheckCircle2,
    TrendingUp,
    Sparkles,
    ArrowRight,
    FileText,
    Calendar,
    Zap,
    LogOut,
    Trash2,
    Loader2,
    Upload,
    LayoutGrid
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [tests, setTests] = useState([]);
    const [stats, setStats] = useState({
        totalTests: 0,
        activeTests: 0,
        totalStudents: 0,
        avgScore: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const { data } = await api.get('/tests/teacher');
                setTests(data);

                // Calculate basic stats locally for now or fetch from backend if available
                setStats({
                    totalTests: data.length,
                    activeTests: data.filter(t => t.expiryDate && new Date(t.expiryDate) > new Date()).length,
                    totalStudents: 0, // Need submission stats for this
                    avgScore: 0
                });
            } catch (err) {
                setError('Failed to fetch dashboard data. Please refresh.');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleDeleteTest = async (testId) => {
        if (window.confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
            try {
                await api.delete(`/tests/${testId}`);
                setTests(tests.filter(t => t._id !== testId));
            } catch (err) {
                alert('Failed to delete test. Please try again.');
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pt-12 pb-20 px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-black uppercase tracking-[0.25em] mb-4 border border-purple-100">
                            <Sparkles size={14} fill="currentColor" />
                            Command Center
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-2">
                            Welcome Back, {user?.name || 'Educator'}
                        </h1>
                        <p className="text-slate-500 font-medium text-lg">
                            Manage your assessments and track student performance
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm hover:bg-rose-50 hover:text-rose-600 transition-all"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                    <StatCard label="Total Tests" value={stats.totalTests} icon={<FileText className="text-indigo-600" />} />
                    <StatCard label="Active Now" value={stats.activeTests} icon={<Zap className="text-amber-500" />} trend="+3" />
                    <StatCard label="Students" value={stats.totalStudents} icon={<Users className="text-blue-600" />} />
                    <StatCard label="Avg Score" value={`${stats.avgScore}%`} icon={<TrendingUp className="text-emerald-600" />} trend="+5.2%" />
                </div>

                {/* Action Cards */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                    <Link to="/create-test" className="card-premium group text-left relative overflow-hidden bg-slate-900 border-none text-white p-10 hover:-translate-y-2">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-500/20 transition-all duration-700"></div>
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 transition-transform duration-500">
                                <PlusCircle size={32} className="text-indigo-400" />
                            </div>
                            <h3 className="text-3xl font-black mb-4 flex items-center gap-3">
                                Create New Test <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                            </h3>
                            <p className="text-slate-400 text-lg font-medium">
                                Design assessments with AI-powered question generation
                            </p>
                        </div>
                    </Link>

                    <Link to="/import-pyq" className="card-premium group text-left p-10 border-slate-200 shadow-xl hover:-translate-y-2">
                        <div className="flex flex-col h-full">
                            <div className="w-16 h-16 bg-green-50 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-green-600 group-hover:text-white transition-all duration-500">
                                <Upload size={32} className="text-green-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-4 flex items-center gap-3">
                                Import PDF <ArrowRight className="text-slate-400 group-hover:translate-x-2 transition-transform" />
                            </h3>
                            <p className="text-slate-500 text-lg font-medium">
                                Extract questions and diagrams from PYQ PDFs via AI
                            </p>
                        </div>
                    </Link>

                    <Link to="/bulk-upload" className="card-premium group text-left p-10 border-slate-200 shadow-xl hover:-translate-y-2">
                        <div className="flex flex-col h-full">
                            <div className="w-16 h-16 bg-indigo-50 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
                                <LayoutGrid size={32} className="text-indigo-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-4 flex items-center gap-3">
                                Bulk Upload <ArrowRight className="text-slate-400 group-hover:translate-x-2 transition-transform" />
                            </h3>
                            <p className="text-slate-500 text-lg font-medium">
                                Upload JSON and review questions before saving
                            </p>
                        </div>
                    </Link>

                    <div className="card-premium group text-left p-10 border-slate-200 shadow-xl hover:-translate-y-2">
                        <div className="flex flex-col h-full">
                            <div className="w-16 h-16 bg-blue-50 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                <BarChart3 size={32} className="text-blue-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-4 flex items-center gap-3">
                                Analytics Hub <ArrowRight className="text-slate-400 group-hover:translate-x-2 transition-transform" />
                            </h3>
                            <p className="text-slate-500 text-lg font-medium">
                                Deep insights into student performance and trends
                            </p>
                        </div>
                    </div>
                </div>

                {/* Recent Tests */}
                <div className="card-premium p-10">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black text-slate-900">Your Assessments</h3>
                        <Link to="/create-test" className="text-indigo-600 font-bold text-sm hover:text-indigo-700 transition-colors flex items-center gap-1">
                            <PlusCircle size={16} /> New Test
                        </Link>
                    </div>

                    {loading ? (
                        <div className="py-20 flex flex-col items-center justify-center text-slate-400">
                            <Loader2 size={40} className="animate-spin mb-4" />
                            <p className="font-bold uppercase tracking-widest text-xs">Retrieving assessment data...</p>
                        </div>
                    ) : tests.length === 0 ? (
                        <div className="py-20 flex flex-col items-center justify-center text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-[2rem]">
                            <FileText size={48} className="mb-4 opacity-20" />
                            <p className="font-bold text-lg text-slate-600 mb-2">No tests created yet</p>
                            <p className="max-w-xs font-medium mb-8">Start by creating your first assessment with AI assistance.</p>
                            <Link to="/create-test" className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:shadow-lg transition-all">Create First Test</Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tests.map((test) => {
                                const isActive = test.expiryDate && new Date(test.expiryDate) > new Date();
                                return (
                                    <div
                                        key={test._id}
                                        className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group"
                                    >
                                        <div className="flex items-center gap-6 flex-1">
                                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-slate-200 group-hover:border-indigo-600 transition-colors">
                                                <FileText className="text-slate-400 group-hover:text-indigo-600" size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-slate-900 mb-1">{test.title}</h4>
                                                <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                                                    <span className="text-indigo-600 font-black uppercase">CODE: {test.hexCode}</span>
                                                    <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText size={12} /> {test.questionCount || 0} Que
                                                    </span>
                                                    <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar size={12} /> Exp: {test.expiryDate ? new Date(test.expiryDate).toLocaleDateString() : 'N/A'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${isActive
                                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                                : 'bg-rose-50 text-rose-600 border border-rose-200'
                                                }`}>
                                                {isActive ? 'Active' : 'Expired'}
                                            </span>
                                            <button
                                                onClick={() => handleDeleteTest(test._id)}
                                                className="p-3 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                                title="Delete Test"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                            <Link to={`/test/${test._id}`} className="p-3 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                                                <ArrowRight size={20} />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ label, value, icon, trend }) => (
    <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm group hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors shrink-0">
                {icon}
            </div>
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none text-right">{label}</span>
        </div>
        <h4 className="text-3xl font-black text-slate-900 leading-none mb-2">{value}</h4>
        {trend && <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{trend}</p>}
    </div>
);

export default DashboardPage;
