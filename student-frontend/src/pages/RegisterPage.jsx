import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Mail,
  Lock,
  ShieldCheck,
  ArrowLeft,
  GraduationCap,
  Target,
  Sparkles,
  ChevronRight,
  Shield,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    classLevel: '',
    targetExam: '',
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Min 6 characters';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords mismatched';
    }
    if (!formData.classLevel) newErrors.classLevel = 'Class level is required';
    if (!formData.targetExam) newErrors.targetExam = 'Target exam is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setApiError('');
      setIsSubmitting(true);
      try {
        await register({
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
          classBatch: `${formData.classLevel} - ${formData.targetExam}`
        });
        navigate('/dashboard');
      } catch (err) {
        setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-20 relative overflow-hidden">
      {/* Dynamic Background Surface */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-50/50 rounded-full blur-[120px] -mr-[400px] -mt-[400px]"></div>
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-purple-50/50 rounded-full blur-[120px] -ml-[400px] -mb-[400px]"></div>

      <div className="max-w-[640px] w-full relative z-10">
        {/* Identity Headery */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-8 animate-in slide-in-from-top-4 duration-700">
            <Sparkles size={14} className="text-amber-500" />
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Join the Elite 1%</span>
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">
            Begin your <span className="text-indigo-600">Ascension.</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg">Secure your future with AI-powered competitive edge.</p>
        </div>

        {/* Form Matrix */}
        <div className="bg-white rounded-[4rem] shadow-[0_30px_100px_rgba(0,0,0,0.04)] border border-slate-100 p-10 md:p-16 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

          {apiError && (
            <div className="mb-8 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-bold">{apiError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="grid md:grid-cols-2 gap-10">
              {/* Full Identity */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Name</label>
                <div className="relative group/input">
                  <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`w-full pl-14 pr-6 py-5 bg-slate-50 border-2 rounded-[1.5rem] outline-none transition-all duration-300 font-bold text-slate-900 ${errors.fullName ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-100 focus:border-indigo-600 focus:bg-white focus:shadow-xl shadow-indigo-100/20'
                      }`}
                    placeholder="E.g. Alan Turing"
                    required
                  />
                </div>
              </div>

              {/* Digital Identity */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
                <div className="relative group/input">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-14 pr-6 py-5 bg-slate-50 border-2 rounded-[1.5rem] outline-none transition-all duration-300 font-bold text-slate-900 ${errors.email ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-100 focus:border-indigo-600 focus:bg-white focus:shadow-xl shadow-indigo-100/20'
                      }`}
                    placeholder="name@nexus.com"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-10">
              {/* Security Key */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Access Pin</label>
                <div className="relative group/input">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full pl-14 pr-6 py-5 bg-slate-50 border-2 rounded-[1.5rem] outline-none transition-all duration-300 font-bold text-slate-900 ${errors.password ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-100 focus:border-indigo-600 focus:bg-white focus:shadow-xl shadow-indigo-100/20'
                      }`}
                    placeholder="••••••••••••"
                    required
                  />
                </div>
              </div>

              {/* Validation */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Pin</label>
                <div className="relative group/input">
                  <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full pl-14 pr-6 py-5 bg-slate-50 border-2 rounded-[1.5rem] outline-none transition-all duration-300 font-bold text-slate-900 ${errors.confirmPassword ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-100 focus:border-indigo-600 focus:bg-white focus:shadow-xl shadow-indigo-100/20'
                      }`}
                    placeholder="••••••••••••"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-10">
              {/* Classification */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Stature</label>
                <div className="relative">
                  <GraduationCap className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                  <select
                    name="classLevel"
                    value={formData.classLevel}
                    onChange={handleChange}
                    className={`w-full pl-14 pr-10 py-5 bg-slate-50 border-2 rounded-[1.5rem] outline-none appearance-none font-bold text-slate-900 transition-all ${errors.classLevel ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-100 focus:border-indigo-600 focus:bg-white'}`}
                  >
                    <option value="">Select Level</option>
                    <option value="11">Class XI Academic</option>
                    <option value="12">Class XII Finals</option>
                    <option value="dropper">Post-XII / Dropper</option>
                  </select>
                  <ChevronRight size={16} className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-slate-300 pointer-events-none" />
                </div>
              </div>

              {/* Objective */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Strategic Objective</label>
                <div className="relative">
                  <Target className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                  <select
                    name="targetExam"
                    value={formData.targetExam}
                    onChange={handleChange}
                    className={`w-full pl-14 pr-10 py-5 bg-slate-50 border-2 rounded-[1.5rem] outline-none appearance-none font-bold text-slate-900 transition-all ${errors.targetExam ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-100 focus:border-indigo-600 focus:bg-white'}`}
                  >
                    <option value="">Select Objective</option>
                    <option value="jee">JEE Main + Advanced</option>
                    <option value="neet">NEET Medical Track</option>
                    <option value="boards">Boards + Foundation</option>
                  </select>
                  <ChevronRight size={16} className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-slate-300 pointer-events-none" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-900 text-white flex items-center justify-center gap-4 py-7 rounded-[2.5rem] font-black text-xl shadow-2xl hover:shadow-indigo-100 hover:-translate-y-1 transition-all group mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Initializing Account...' : 'Initialize Account Ascension'}
              <ChevronRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </form>

          <div className="mt-14 pt-10 border-t border-slate-50 flex items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
              <Shield size={14} className="text-emerald-500" /> Data Guarded
            </div>
            <p className="text-right text-slate-400 font-bold text-xs">
              Signed in already?{' '}
              <Link to="/login" className="text-indigo-600 font-black hover:text-indigo-800 transition-colors">
                Return to Login
              </Link>
            </p>
          </div>
        </div>

        {/* Global Exit */}
        <Link to="/" className="mt-12 flex items-center justify-center gap-3 text-slate-400 hover:text-slate-600 font-black text-[10px] uppercase tracking-widest transition-colors group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Exit to Main Discovery
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;
