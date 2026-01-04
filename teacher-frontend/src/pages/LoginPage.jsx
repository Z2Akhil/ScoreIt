import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    User,
    Mail,
    Lock,
    LogIn,
    ShieldCheck,
    Sparkles,
    ChevronRight,
    Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await login(formData.email, formData.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Authentication failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden flex items-center justify-center p-6">
            {/* Cinematic Background */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-100/40 rounded-full blur-[120px] animate-pulse-slow"></div>
                <div className="absolute bottom-1/4 left-1/4 w-[600px] h-[600px] bg-purple-100/30 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
            </div>

            <div className="max-w-md w-full">
                {/* Brand Header */}
                <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-[0.25em] mb-6 border border-indigo-100">
                        <ShieldCheck size={14} fill="currentColor" />
                        Educator Access Portal
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-3">
                        Score<span className="text-indigo-600">It</span> <span className="text-slate-400">Pro</span>
                    </h1>
                    <p className="text-slate-500 font-medium">
                        Secure authentication for pedagogy professionals
                    </p>
                </div>

                {/* Login Form */}
                <div className="card-premium p-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email Address */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                Educator Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full pl-14 pr-5 py-5 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] outline-none focus:border-indigo-600 focus:bg-white font-bold text-slate-900 transition-all placeholder:text-slate-300 placeholder:font-medium"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full pl-14 pr-5 py-5 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] outline-none focus:border-indigo-600 focus:bg-white font-bold text-slate-900 transition-all placeholder:text-slate-300 placeholder:font-medium"
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl">
                                <p className="text-sm font-bold text-rose-600">{error}</p>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-slate-900 text-white flex items-center justify-center gap-4 py-6 rounded-[2rem] font-black text-lg shadow-2xl hover:shadow-indigo-100 hover:-translate-y-1 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Authenticating...
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    Access Command Center
                                    <ChevronRight size={20} className="group-hover:translate-x-2 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Register Link */}
                    <p className="text-center mt-8 pt-8 border-t border-slate-50 text-slate-500 font-medium">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors">
                            Create Account
                        </Link>
                    </p>

                    {/* Security Badge */}
                    <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                        <Zap size={14} className="text-emerald-500" />
                        Encrypted & Secure
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
