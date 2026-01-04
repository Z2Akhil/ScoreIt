import React from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Github, Twitter, Linkedin, Heart, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)]">
                <Rocket className="text-white" size={20} fill="currentColor" />
              </div>
              <span className="text-2xl font-black text-white tracking-tighter">Score<span className="text-indigo-500">It</span></span>
            </Link>
            <p className="text-slate-400 font-medium leading-relaxed mb-8">
              Empowering students with AI-driven precision and deep analytics to master competitive exams.
            </p>
            <div className="flex items-center gap-4">
              <SocialLink href="#" icon={<Github size={20} />} />
              <SocialLink href="#" icon={<Twitter size={20} />} />
              <SocialLink href="#" icon={<Linkedin size={20} />} />
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-white font-bold mb-6">Platform</h4>
            <ul className="space-y-4">
              <FooterLink to="/dashboard">Student Dashboard</FooterLink>
              <FooterLink to="/test-entry">Live Test Entry</FooterLink>
              <FooterLink to="/practice-builder">AI Practice Engine</FooterLink>
              <FooterLink to="/profile">Achievement Hub</FooterLink>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-bold mb-6">Support</h4>
            <ul className="space-y-4">
              <FooterLink href="#">Help Center</FooterLink>
              <FooterLink href="#">Documentation</FooterLink>
              <FooterLink href="#">API Access</FooterLink>
              <FooterLink href="#">Student Community</FooterLink>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-6">Get in Touch</h4>
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
              <p className="text-slate-400 text-sm font-medium mb-4">Subscribe to our newsletter for exam tips & updates.</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="student@example.com"
                  className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-600 flex-1"
                />
                <button className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors">
                  Join
                </button>
              </div>
            </div>
          </div>

        </div>

        <div className="pt-10 border-t border-slate-800/50 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-slate-500 text-sm font-medium">
            © 2025 ScoreIt AI Platform. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            Made with <Heart className="text-rose-500" size={16} fill="currentColor" /> for students everywhere
          </div>
        </div>
      </div>
    </footer>
  );
};

const SocialLink = ({ href, icon }) => (
  <a href={href} className="w-10 h-10 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-600 hover:bg-indigo-600/10 transition-all">
    {icon}
  </a>
);

const FooterLink = ({ to, href, children }) => {
  const className = "text-slate-400 hover:text-indigo-500 font-medium transition-colors block";
  if (to) return <li><Link to={to} className={className}>{children}</Link></li>;
  return <li><a href={href} className={className}>{children}</a></li>;
};

export default Footer;
