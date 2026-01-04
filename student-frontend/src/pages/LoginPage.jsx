import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, LogIn, ArrowLeft, ShieldCheck, Github, Sparkles, ChevronRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(redirectPath);
    }
  }, [user, navigate, redirectPath]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectPath);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 relative overflow-hidden">
      {/* Dynamic Background Surface */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-indigo-50/50 rounded-full blur-[120px] -mt-[500px]"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-50/50 rounded-full blur-[120px] -mr-[250px] -mb-[250px]"></div>

      <div className="max-w-[480px] w-full relative z-10">
        {/* Identity Section */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-8 animate-in slide-in-from-top-4 duration-700">
            <Sparkles size={14} className="text-amber-500" />
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Next-Gen Learning Platform</span>
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">
            Return to <span className="text-indigo-600">Greatness.</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg">Continue your journey towards JEE excellence.</p>
        </div>

        {/* Auth Matrix */}
        <div className="bg-white rounded-[3.5rem] shadow-[0_30px_80px_rgba(0,0,0,0.04)] border border-slate-100 p-10 md:p-14 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-600 to-purple-600"></div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Email</label>
              <div className="relative group/input">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-0 group-focus-within/input:opacity-10 transition duration-500"></div>
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="relative w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-600 focus:bg-white transition-all duration-300 font-bold text-slate-900 placeholder:text-slate-300 shadow-inner group-focus-within/input:shadow-none"
                  placeholder="john.doe@university.edu"
                  required
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Security Key</label>
                <Link to="/forgot-password" size="sm" className="text-[10px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest">
                  Reset Key
                </Link>
              </div>
              <div className="relative group/input">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-0 group-focus-within/input:opacity-10 transition duration-500"></div>
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="relative w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-600 focus:bg-white transition-all duration-300 font-bold text-slate-900 placeholder:text-slate-300 shadow-inner group-focus-within/input:shadow-none"
                  placeholder="••••••••••••"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3 ml-1 group/check cursor-pointer" onClick={() => setRememberMe(!rememberMe)}>
              <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${rememberMe ? 'bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-100' : 'border-slate-200 bg-white'
                }`}>
                {rememberMe && <ShieldCheck size={12} className="text-white" />}
              </div>
              <span className="text-xs font-bold text-slate-500 group-hover/check:text-slate-800 transition-colors">Keep me authenticated on this workstation</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-900 text-white flex items-center justify-center gap-4 py-6 rounded-[2rem] font-black text-xl shadow-2xl hover:shadow-indigo-100 hover:-translate-y-1 transition-all group mt-6 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:transform-none"
            >
              {isSubmitting ? 'Establishing Session...' : 'Establish Session'}
              <ChevronRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </form>

          <div className="mt-12 flex items-center gap-6">
            <div className="h-px flex-1 bg-slate-100"></div>
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Integrations</span>
            <div className="h-px flex-1 bg-slate-100"></div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-3 py-4 border-2 border-slate-100 rounded-2xl hover:bg-slate-50 hover:border-slate-200 transition-all font-black text-xs uppercase tracking-widest text-slate-600 group">
              <svg className="w-5 h-5 grayscale group-hover:grayscale-0 transition-all" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
              Google
            </button>
            <button className="flex items-center justify-center gap-3 py-4 border-2 border-slate-100 rounded-2xl hover:bg-slate-50 hover:border-slate-200 transition-all font-black text-xs uppercase tracking-widest text-slate-600 group">
              <Github size={20} className="group-hover:scale-110 transition-transform" />
              GitHub
            </button>
          </div>
        </div>

        {/* Footer Prompt */}
        <div className="mt-12 text-center space-y-4">
          <p className="text-slate-400 font-bold">
            New to ScoreIt?{' '}
            <Link to="/register" className="text-indigo-600 font-black hover:text-indigo-800 underline underline-offset-4 decoration-indigo-200 hover:decoration-indigo-600 transition-all">
              Create Account
            </Link>
          </p>
          <Link to="/" className="inline-flex items-center justify-center gap-2 text-slate-400 hover:text-slate-600 font-black text-[10px] uppercase tracking-widest transition-colors group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to website
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
