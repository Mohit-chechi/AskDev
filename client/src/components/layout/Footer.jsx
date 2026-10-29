import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Github, Sparkles, Command, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full bg-white border-t border-slate-200/80 mt-16 transition-colors">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-100">
          {/* Brand & Mission Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 focus:outline-none group select-none">
              <div className="relative">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:shadow-indigo-500/35 transition-shadow">
                  <Terminal className="w-4 h-4 text-white stroke-[2.2]" />
                </div>
                <span
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white"
                  title="Platform Online"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-bold text-slate-900 tracking-tight">
                  Dev<span className="text-primary">Query</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-700 font-mono text-[9px] font-bold uppercase tracking-wider">
                  hub
                </span>
              </div>
            </Link>

            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              Editorial-grade developer knowledge & technical discussion engine. Built for high-velocity engineering teams inspired by Linear, Vercel, and modern dev hubs.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-mono text-[11px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>All systems normal</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="font-mono text-xs text-slate-400">v1.2.0-rc</span>
            </div>
          </div>

          {/* Product & Feed Links */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs font-semibold text-slate-900 uppercase tracking-wider">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  All Discussions
                </Link>
              </li>
              <li>
                <Link to="/ask" className="hover:text-primary transition-colors">
                  Start a Discussion
                </Link>
              </li>
              <li>
                <Link to="/tags" className="hover:text-primary transition-colors">
                  Tags & Taxonomies
                </Link>
              </li>
              <li>
                <Link to="/notifications" className="hover:text-primary transition-colors">
                  Notifications
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-primary transition-colors">
                  Developer Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Guidelines */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs font-semibold text-slate-900 uppercase tracking-wider">
              Community
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <span className="text-slate-600 font-medium">The Art of Discussing</span>
              </li>
              <li>
                <span className="text-slate-600 font-medium">Reputation System</span>
              </li>
              <li>
                <span className="text-slate-600 font-medium">Verified Solutions</span>
              </li>
              <li>
                <span className="text-slate-600 font-medium">Markdown Standards</span>
              </li>
              <li>
                <span className="text-slate-600 font-medium">Code Moderation</span>
              </li>
            </ul>
          </div>

          {/* Developer Tools */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs font-semibold text-slate-900 uppercase tracking-wider">
              Developer
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link
                  to="/style-guide"
                  className="hover:text-primary transition-colors inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span>UI Style Guide</span>
                </Link>
              </li>
              <li>
                <a
                  href="/api/questions"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  REST API Docs
                </a>
              </li>
              <li>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Command className="w-3 h-3" />
                  <span>Press <kbd className="px-1 py-0.5 rounded bg-slate-100 border text-[10px] font-mono">/</kbd> to search</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits & Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="flex items-center gap-1.5">
            <span>© 2026 DevQuery Hub. Designed with precision for developers worldwide.</span>
          </p>

          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1 text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>XSS-Neutral Engine</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="font-mono text-slate-500">MongoDB + Express + React + Node</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
