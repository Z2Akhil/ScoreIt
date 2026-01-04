import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PenTool,
  BookOpen,
  User,
  Menu,
  X,
  Rocket,
  Bell,
  Search,
  ChevronDown,
  Zap,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/test-entry', label: 'Live Test', icon: Zap },
    { to: '/practice-builder', label: 'Practice', icon: BookOpen },
    { to: '/pyq-sets', label: 'Previous Papers', icon: FileText },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
      ? 'bg-white/70 backdrop-blur-xl border-b border-white/20 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.02)]'
      : 'bg-transparent py-6'
      }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center gap-8">

          {/* Brand Identity */}
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0 group"
          >
            <div className="w-11 h-11 bg-slate-900 rounded-2xl flex items-center justify-center shadow-2xl group-hover:rotate-[10deg] transition-all duration-500 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Rocket className="w-6 h-6 text-white relative z-10" fill="currentColor" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tighter group-hover:text-indigo-600 transition-colors">
              Score<span className="text-indigo-600 group-hover:text-slate-900">It</span>
            </span>
          </Link>

          {/* Desktop Navigation Linkery */}
          <nav className="hidden lg:flex items-center bg-slate-100/50 p-1.5 rounded-[1.5rem] border border-slate-200/40">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`relative flex items-center gap-2.5 px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-500 overflow-hidden group ${isActive(to)
                  ? 'text-white shadow-xl shadow-indigo-100'
                  : 'text-slate-500 hover:text-slate-900'
                  }`}
              >
                {isActive(to) && (
                  <div className="absolute inset-0 bg-slate-900 transition-all"></div>
                )}
                <Icon size={16} className="relative z-10 transition-transform group-hover:scale-110" />
                <span className="relative z-10">{label}</span>
              </Link>
            ))}
          </nav>

          {/* Interaction Zone */}
          <div className="flex items-center gap-4 shrink-0">
            {user && (
              <Link to="/profile" className="flex items-center gap-3 bg-white pl-1.5 pr-4 py-1.5 rounded-full border border-slate-100 hover:shadow-xl transition-all group">
                <div className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 font-black text-xs overflow-hidden group-hover:border-indigo-600 transition-colors">
                  <User size={18} />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Account</p>
                  <p className="text-xs font-bold text-slate-900 leading-none flex items-center gap-1">
                    {user.name || 'Student'} <ChevronDown size={10} className="group-hover:translate-y-0.5 transition-transform" />
                  </p>
                </div>
              </Link>
            )}

            {/* Mobile Interface Trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-3 bg-white border border-slate-100 rounded-2xl text-slate-900 hover:shadow-xl transition-all"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Dynamic Mobile Surface */}
        <div
          className={`lg:hidden absolute top-[110%] left-6 right-6 bg-white/95 backdrop-blur-2xl rounded-[2.5rem] border border-white/40 shadow-2xl transition-all duration-500 overflow-hidden ${isMobileMenuOpen ? 'max-h-[500px] opacity-100 py-8 px-6 translate-y-0' : 'max-h-0 opacity-0 -translate-y-4 shadow-none pointer-events-none'
            }`}
        >
          <div className="grid gap-3">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center justify-between px-6 py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest transition-all duration-300 ${isActive(to)
                  ? 'bg-slate-900 text-white shadow-2xl shadow-slate-200'
                  : 'bg-slate-50 text-slate-500 hover:bg-white border border-transparent hover:border-slate-100'
                  }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="flex items-center gap-4">
                  <Icon size={20} />
                  {label}
                </div>
                {isActive(to) && <ChevronDown size={20} className="-rotate-90 text-indigo-400" />}
              </Link>
            ))}
          </div>

          <div className="mt-8 pt-8 border-t border-slate-100 flex items-center justify-end">
            <button className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500 bg-rose-50 px-5 py-2.5 rounded-xl">Logout Session</button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;