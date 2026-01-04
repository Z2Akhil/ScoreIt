import React from 'react';
import { Link } from 'react-router-dom';
import {
  Rocket,
  Target,
  Zap,
  BarChart3,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Shield,
  Layout,
  Globe,
  Star,
  Users
} from 'lucide-react';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden font-sans">

      {/* Cinematic Hero */}
      <section className="relative pt-32 pb-24 lg:pt-52 lg:pb-40 overflow-hidden">
        {/* Generative Background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1500px] h-[1500px] -z-10">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-100/40 rounded-full blur-[140px] animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] bg-purple-100/40 rounded-full blur-[140px] animate-pulse-slow" style={{ animationDelay: '3s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
          <div className="text-center">
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] text-indigo-700 text-[11px] font-black uppercase tracking-[0.2em] mb-10 animate-in slide-in-from-top-6 duration-700">
              <Sparkles size={14} className="text-amber-500 fill-amber-500" />
              Experience the Future of Prep
            </div>

            <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.9] mb-10 animate-in fade-in zoom-in-95 duration-1000">
              Smarter <span className="text-indigo-600">Practice.</span> <br />
              Higher <span className="text-slate-900/40">Scores.</span>
            </h1>

            <p className="max-w-2xl mx-auto text-xl text-slate-500 font-medium mb-14 leading-relaxed animate-in fade-in duration-1000 delay-300">
              Tailored for Class 6-12, JEE, and NEET. The world's first AI-integrated
              preparation engine built on a logic of <b>deep conceptual mastery</b>.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in slide-in-from-bottom-8 duration-700 delay-500">
              <Link
                to="/register"
                className="w-full sm:w-auto px-10 py-6 bg-slate-900 text-white rounded-[2rem] font-black text-lg shadow-2xl hover:shadow-indigo-200 hover:-translate-y-1.5 transition-all flex items-center justify-center gap-3 group"
              >
                Get Started Free
                <ChevronRight size={20} className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-10 py-6 bg-white border border-slate-200 text-slate-800 rounded-[2rem] font-black text-lg hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-3 group"
              >
                Student Portal
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform opacity-50" />
              </Link>
            </div>

            {/* Performance Ledger */}
            <div className="mt-28 grid grid-cols-2 md:grid-cols-4 gap-12 max-w-5xl mx-auto py-12 px-8 bg-white/40 backdrop-blur-xl border border-white/40 rounded-[3rem] shadow-sm animate-in fade-in duration-1000 delay-700">
              <StatItem icon={<Globe size={20} />} val="50K+" label="Active Learners" />
              <StatItem icon={<Star size={20} />} val="4.9/5" label="Student Rating" />
              <StatItem icon={<Users size={20} />} val="250+" label="Top Institutes" />
              <StatItem icon={<Shield size={20} />} val="99.9%" label="Precision Index" />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Architecture */}
      <section className="py-32 bg-white relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row justify-between items-end gap-10 mb-24">
            <div className="max-w-2xl">
              <h2 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.3em] mb-4">Core Ecosystem</h2>
              <h3 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-none">
                Engineered for <br /><span className="text-slate-900/40">Pure Results.</span>
              </h3>
            </div>
            <p className="max-w-sm text-slate-500 font-medium text-lg leading-relaxed">
              We've automated the heavy lifting. Focus on your concepts, let us handle the strategy.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <FeatureCard
              icon={<Target className="text-indigo-600" size={32} />}
              title="PYQ Logic Engine"
              desc="Practice with authentic previous year questions. AI generates variants to test true understanding, not just memory."
              color="indigo"
            />
            <FeatureCard
              icon={<BarChart3 className="text-purple-600" size={32} />}
              title="Neuro-Analytics"
              desc="Chapter-level heatmaps. Identify microscopic weak areas before they become macroscopic exam failures."
              color="purple"
            />
            <FeatureCard
              icon={<ShieldCheck className="text-emerald-600" size={32} />}
              title="Secure Assessment"
              desc="Secure hex-code based entry for teacher-led tests. Proctored, timed, and precisely calibrated for JEE/NEET."
              color="emerald"
            />
          </div>
        </div>
      </section>

      {/* Dark Narrative CTA */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto bg-slate-900 rounded-[4rem] overflow-hidden relative p-12 md:p-24 shadow-[0_50px_100px_rgba(0,0,0,0.15)] group">
          <div className="absolute top-0 right-0 w-[500px] h-full bg-indigo-500/10 blur-[100px] -mr-[250px] group-hover:bg-indigo-500/20 transition-all duration-1000"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 text-center lg:text-left">
              <h2 className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-6">Enrollment Open</h2>
              <h3 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-[1] mb-10">
                Your Competitive <br /><span className="text-white/30">Advantage.</span>
              </h3>
              <p className="max-w-md text-slate-400 font-medium text-xl mb-12 mx-auto lg:mx-0">
                Join the 1% who prioritize smart preparation over hard repetition.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-4 px-10 py-6 bg-white text-slate-900 rounded-[2rem] font-black text-xl hover:shadow-2xl hover:shadow-white/10 hover:-translate-y-1 transition-all group/btn"
              >
                Claim My Spot
                <ArrowRight size={24} className="group-hover/btn:translate-x-2 transition-transform" />
              </Link>
            </div>

            <div className="flex-1 w-full max-w-lg hidden lg:block">
              <div className="aspect-square bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3.5rem] p-12 relative overflow-hidden">
                <div className="space-y-8">
                  <div className="flex items-center gap-4 animate-in slide-in-from-left-8 duration-1000">
                    <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400"><Zap fill="currentColor" /></div>
                    <div className="h-4 bg-white/10 rounded-full w-full"></div>
                  </div>
                  <div className="flex items-center gap-4 animate-in slide-in-from-left-8 duration-1000 delay-200">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-2xl flex items-center justify-center text-purple-400"><Layout fill="currentColor" /></div>
                    <div className="h-4 bg-white/10 rounded-full w-2/3"></div>
                  </div>
                  <div className="flex items-center gap-4 animate-in slide-in-from-left-8 duration-1000 delay-400">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400"><Target fill="currentColor" /></div>
                    <div className="h-4 bg-white/10 rounded-full w-3/4"></div>
                  </div>
                </div>

                {/* Floating Glow */}
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-500/30 blur-[60px] rounded-full animate-float"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const StatItem = ({ icon, val, label }) => (
  <div className="text-center group cursor-default">
    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
      {icon}
    </div>
    <div className="text-3xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{val}</div>
    <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{label}</div>
  </div>
);

const FeatureCard = ({ icon, title, desc, color }) => (
  <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group">
    <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center mb-10 transition-all duration-500 group-hover:scale-110 ${color === 'indigo' ? 'bg-indigo-50 text-indigo-600' :
      color === 'purple' ? 'bg-purple-50 text-purple-600' :
        'bg-emerald-50 text-emerald-600'
      }`}>
      {icon}
    </div>
    <h3 className="text-2xl font-black text-slate-900 mb-5 tracking-tight">{title}</h3>
    <p className="text-slate-500 font-medium leading-relaxed text-lg">
      {desc}
    </p>
  </div>
);

export default HomePage;