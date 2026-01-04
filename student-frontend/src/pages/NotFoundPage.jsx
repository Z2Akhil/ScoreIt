import React from 'react';
import { Link } from 'react-router-dom';
import { Home, PenTool, Search, MessageSquare, Compass, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-100/50 rounded-full blur-[120px] -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-100/50 rounded-full blur-[120px] -z-10 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-3xl w-full text-center">
        {/* Animated Icon */}
        <div className="relative inline-block mb-12">
          <div className="absolute inset-0 bg-indigo-200 rounded-full blur-2xl opacity-50 animate-pulse"></div>
          <div className="relative w-32 h-32 bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center text-indigo-600 rotate-12 animate-float">
            <Compass size={64} strokeWidth={1.5} />
          </div>
        </div>

        <h1 className="text-8xl md:text-9xl font-black text-slate-900 tracking-tighter mb-4 opacity-10 absolute left-1/2 -translate-x-1/2 top-40 select-none -z-10">404</h1>

        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">Lost in Space?</h2>
        <p className="text-slate-500 text-lg md:text-xl font-medium mb-12 max-w-xl mx-auto leading-relaxed">
          The page you're searching for seems to have drifted into another dimension.
          Let's get you back to familiar coordinates.
        </p>

        {/* Action Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto mb-16">
          <Link to="/dashboard" className="card-premium p-6 flex items-center gap-4 hover:border-indigo-600 transition-colors group">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Home size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-slate-900 leading-none">Dashboard</p>
              <p className="text-xs text-slate-400 mt-1 font-bold">Home Base</p>
            </div>
          </Link>
          <Link to="/test-entry" className="card-premium p-6 flex items-center gap-4 hover:border-blue-600 transition-colors group">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <PenTool size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-slate-900 leading-none">Enter Test</p>
              <p className="text-xs text-slate-400 mt-1 font-bold">Join Session</p>
            </div>
          </Link>
        </div>

        <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold transition-all group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Homepage
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;