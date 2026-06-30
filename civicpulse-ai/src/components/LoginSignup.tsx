import React, { useState } from 'react';
import { LogIn, User, Shield, Briefcase, Sparkles, Key, Check } from 'lucide-react';
import { UserProfile } from '../types';
import { INITIAL_USERS } from '../data';

interface LoginSignupProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export default function LoginSignup({ onLoginSuccess }: LoginSignupProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCustomAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    // Simulate custom auth or hook to actual Firebase
    setTimeout(() => {
      setIsLoading(false);
      if (isRegistering && !name) {
        setErrorMessage('Full name is required for registration.');
        return;
      }
      if (!email || !password) {
        setErrorMessage('Email and password are required.');
        return;
      }

      // Check if it matches initial users
      const matched = INITIAL_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (matched) {
        onLoginSuccess(matched);
      } else {
        // Create new citizen user
        const newUser: UserProfile = {
          uid: 'user_' + Math.random().toString(36).substr(2, 9),
          name: isRegistering ? name : email.split('@')[0],
          email: email,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
          role: 'Citizen',
          points: 10,
          badges: ['New Joiner'],
          createdAt: new Date().toISOString()
        };
        onLoginSuccess(newUser);
      }
    }, 800);
  };

  const selectSandboxRole = (uid: string) => {
    const user = INITIAL_USERS.find(u => u.uid === uid);
    if (user) {
      onLoginSuccess(user);
    }
  };

  return (
    <div id="login-container" className="min-h-[85vh] flex flex-col lg:flex-row items-center justify-center gap-12 px-4 py-8 max-w-6xl mx-auto font-sans">
      {/* Visual Left Panel */}
      <div className="lg:w-1/2 flex flex-col justify-center space-y-6 text-slate-800">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold self-start font-display">
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered Hyperlocal Civic Action
        </div>
        <h1 className="text-4xl lg:text-5xl font-display font-bold tracking-tight leading-tight text-slate-950">
          CivicPulse <span className="text-emerald-600">AI</span>
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          Empowering neighborhoods through direct issue reporting, AI-driven department routing, and complete accountability. Log in to start keeping your community safe and beautifully maintained.
        </p>

        {/* Highlight Items */}
        <div className="space-y-4 pt-2">
          <div className="flex items-start gap-3">
            <div className="mt-1 p-1 bg-emerald-50 rounded-md text-emerald-600">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Magical Auto-Routing</h3>
              <p className="text-sm text-slate-500">Gemini AI analyzes uploads and voices to immediately dispatch reports to correct agencies.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="mt-1 p-1 bg-emerald-50 rounded-md text-emerald-600">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Interactive Map Tracking</h3>
              <p className="text-sm text-slate-500">Visualize issue hubs, status markers, heatmaps, and local progress in real-time.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Panel */}
      <div className="lg:w-1/2 w-full max-w-md bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden flex flex-col">
        {/* Sandbox quick entry */}
        <div className="bg-slate-50 border-b border-slate-100 p-5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-3">
            🎯 Demo Role Sandbox (Instant Access)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              id="sandbox-btn-sarah"
              onClick={() => selectSandboxRole('citizen_sarah')}
              className="flex flex-col items-center justify-between p-3 rounded-xl border border-slate-200 bg-white hover:border-emerald-500 hover:bg-emerald-50/20 transition-all text-center group cursor-pointer"
            >
              <img src={INITIAL_USERS[0].avatar} alt="" className="w-8 h-8 rounded-full border border-emerald-200 mb-1" />
              <div className="text-[11px] font-bold text-slate-800 line-clamp-1">Sarah (Citizen)</div>
              <div className="text-[9px] text-emerald-600 font-medium">450 pts</div>
            </button>
            <button
              id="sandbox-btn-roads"
              onClick={() => selectSandboxRole('dept_roads')}
              className="flex flex-col items-center justify-between p-3 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50/20 transition-all text-center group cursor-pointer"
            >
              <img src={INITIAL_USERS[3].avatar} alt="" className="w-8 h-8 rounded-full border border-blue-200 mb-1" />
              <div className="text-[11px] font-bold text-slate-800 line-clamp-1">Marcus (Roads)</div>
              <div className="text-[9px] text-blue-600 font-medium">Department</div>
            </button>
            <button
              id="sandbox-btn-admin"
              onClick={() => selectSandboxRole('admin_evelyn')}
              className="flex flex-col items-center justify-between p-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-500 hover:bg-indigo-50/20 transition-all text-center group cursor-pointer"
            >
              <img src={INITIAL_USERS[5].avatar} alt="" className="w-8 h-8 rounded-full border border-indigo-200 mb-1" />
              <div className="text-[11px] font-bold text-slate-800 line-clamp-1">Evelyn (Admin)</div>
              <div className="text-[9px] text-indigo-600 font-medium">Director</div>
            </button>
          </div>
        </div>

        {/* Regular Auth Form */}
        <div className="p-6 flex-1 flex flex-col justify-center">
          <h2 className="text-xl font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <LogIn className="w-5 h-5 text-emerald-600" />
            {isRegistering ? 'Create Citizen Account' : 'Sign In with Email'}
          </h2>

          <form onSubmit={handleCustomAuth} className="space-y-4">
            {isRegistering && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    id="auth-name-input"
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 transition-colors bg-slate-50/50"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 text-sm font-semibold">@</span>
                <input
                  id="auth-email-input"
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 transition-colors bg-slate-50/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  id="auth-password-input"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 transition-colors bg-slate-50/50"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600">
                {errorMessage}
              </div>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-600/15"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {isRegistering ? 'Register Account' : 'Sign In'}
                </>
              )}
            </button>
          </form>

          {/* Switch link */}
          <p className="text-center text-xs text-slate-500 mt-4">
            {isRegistering ? 'Already have an account?' : "Don't have an account yet?"}{' '}
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setErrorMessage('');
              }}
              className="text-emerald-600 hover:underline font-semibold cursor-pointer"
            >
              {isRegistering ? 'Sign In' : 'Create Account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
