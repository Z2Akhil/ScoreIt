import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Zap,
  Lock,
  Globe
} from 'lucide-react';
import api from '../services/api';

const TestEntryPage = () => {
  const [testCode, setTestCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!testCode.trim()) {
      setError('System Requirement: Please enter valid access key.');
      return;
    }

    const code = testCode.trim().toUpperCase();

    if (!/^[A-Z0-9]{6,12}$/.test(code)) {
      setError('Invalid Key Format (6-12 Characters Required)');
      return;
    }

    setLoading(true);

    try {
      // Validate test code with backend
      const { data } = await api.get(`/tests/code/${code}`);

      if (data && data.test) {
        setSuccess(true);
        setTimeout(() => {
          navigate(`/test-attempt/${code}`);
        }, 1200);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Verification Failed: Key not found or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-12 px-6 flex flex-col items-center bg-slate-50 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-indigo-50/50 rounded-full blur-3xl -mt-[400px]"></div>

      <div className="max-w-[600px] w-full relative z-10">

        {/* Navigation Breadcrumb */}
        <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Command Center
        </Link>

        {/* Content Card */}
        <div className="bg-white rounded-[3.5rem] shadow-[0_20px_70px_rgba(0,0,0,0.03)] border border-slate-100 p-8 md:p-16 text-center relative overflow-hidden group">
          {/* Subtle Accent */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

          {/* Header */}
          <div className="relative z-10">
            <div className="w-24 h-24 bg-slate-900 rounded-[2rem] flex items-center justify-center mx-auto mb-10 text-white shadow-2xl relative">
              <KeyRound size={40} className={loading ? 'animate-pulse' : ''} />
              {success && (
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center border-4 border-white animate-in zoom-in duration-300">
                  <ShieldCheck size={16} />
                </div>
              )}
            </div>

            <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Portal Entry</h1>
            <p className="text-slate-500 font-medium mb-12 max-w-[340px] mx-auto text-lg leading-relaxed">
              Enter the institutional HEX code to unlock your <b>allocated assessment</b>.
            </p>

            {/* Input Section */}
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="relative group max-w-[380px] mx-auto">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] blur opacity-0 group-focus-within:opacity-20 transition duration-500"></div>
                <input
                  type="text"
                  value={testCode}
                  onChange={(e) => {
                    setTestCode(e.target.value.toUpperCase());
                    setError('');
                    setSuccess(false);
                  }}
                  className={`relative w-full text-center text-4xl font-black tracking-[0.2em] py-8 px-6 bg-slate-50 border-2 rounded-[2.5rem] outline-none transition-all duration-300 font-mono 
                        ${error ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-slate-100 focus:border-indigo-600 focus:bg-white focus:shadow-2xl shadow-indigo-100'} 
                        ${success ? 'border-emerald-200 bg-emerald-50 text-emerald-600' : ''}`}
                  placeholder="------"
                  maxLength={12}
                />

                {/* Status Indicator */}
                {loading && (
                  <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></div>
                  </div>
                )}
              </div>

              {/* Feedback Loop */}
              <div className="min-h-[28px]">
                {error && (
                  <div className="flex items-center justify-center gap-2 text-rose-500 font-black text-xs uppercase tracking-widest animate-in slide-in-from-top-2 duration-300">
                    <AlertCircle size={14} />
                    {error}
                  </div>
                )}
                {success && (
                  <div className="flex items-center justify-center gap-2 text-emerald-600 font-black text-xs uppercase tracking-widest animate-pulse">
                    <Sparkles size={14} />
                    Handshake Successful... Entering
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || success}
                className={`w-full max-w-[380px] py-6 px-10 rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 transition-all duration-300 shadow-xl disabled:opacity-50 group mt-4 ${success ? 'bg-emerald-500 text-white shadow-emerald-100' : 'bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1'
                  }`}
              >
                {loading ? 'Verifying Link...' : success ? 'Access Granted' : 'Authorize & Start'}
                {!loading && !success && <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />}
                {loading && <Loader2 className="animate-spin" size={24} />}
              </button>
            </form>

            {/* Trust Badges */}
            <div className="mt-20 pt-10 border-t border-slate-50 flex flex-wrap items-center justify-center gap-8">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                <Lock size={12} /> Encrypted
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                <Globe size={12} /> Global Sync
              </div>
              <button className="flex items-center gap-2 text-[10px] font-black text-indigo-400 hover:text-indigo-600 uppercase tracking-[0.2em] transition-colors">
                <HelpCircle size={12} /> Support
              </button>
            </div>
          </div>
        </div>

        {/* Prompt for alternate path */}
        <div className="mt-12 text-center">
          <p className="text-slate-400 font-bold text-sm mb-4">No code from your teacher?</p>
          <Link
            to="/practice-builder"
            className="inline-flex items-center gap-3 px-8 py-4 bg-white border border-slate-200 rounded-2xl text-slate-900 font-bold hover:shadow-xl hover:border-indigo-200 transition-all group"
          >
            Create Personalized AI Practice Session
            <Zap size={18} className="text-indigo-500 group-hover:scale-125 transition-transform" />
          </Link>
        </div>

      </div>
    </div>
  );
};

export default TestEntryPage;