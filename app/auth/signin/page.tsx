"use client";

import { useState } from "react";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'signin' | 'forgot' | 'signup'>('signin');
  const [rememberMe, setRememberMe] = useState(false);

  const toggleMode = (newMode: 'signin' | 'forgot' | 'signup') => {
    setMode(newMode);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!email.trim()) {
      setError("Email address is required");
      setIsLoading(false);
      return;
    }

    if (mode !== 'forgot' && !password.trim()) {
      setError("Password is required");
      setIsLoading(false);
      return;
    }

    if (mode === 'signup' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Valid email address is required");
      setIsLoading(false);
      return;
    }

    try {
      if (mode === 'signin') {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIsLoading(false);
        toggleMode('signin');
      } else if (mode === 'forgot') {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIsLoading(false);
        alert("Password reset link sent to your email!");
      } else if (mode === 'signup') {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIsLoading(false);
        alert("Account created successfully! Please sign in.");
        toggleMode('signin');
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-800 to-purple-600 flex items-center justify-center p-4">
      <svg className="absolute -top-4 -right-4 w-64 h-64 opacity-30" viewBox="0 0 100 100">
        <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </svg>
      <div className="bg-gradient from-white via-gray-50 to-gray-100 rounded-3xl shadow-2xl w-full max-w-md p-8 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-64 h-64 from-indigo-500/10 rounded-full blur-md opacity-70" />
          <div className="absolute bottom-0 left-0 w-48 h-48 from-purple-500/10 rounded-full blur-md opacity-70" />
        </div>
        <div className="flex flex-col items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-indigo-600 mb-1">
              Welcome back!
            </h1>
            <p className="text-slate-400 text-sm">
              Sign in to your account and start building something amazing
            </p>
          </div>

          <div className="flex border-b border-slate-200 mb-6">
            <button
              onClick={() => toggleMode('signin')}
              className={`
                ${mode === 'signin' 
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'hover:bg-blue-100 hover:text-blue-700 transition-colors'
                }
                px-4 py-2 rounded-lg text-sm font-medium
                ${mode === 'signin' ? 'shadow-blue-500/20' : ''}
                border-b-2 ${mode === 'signin' ? 'border-blue-600' : 'border-transparent'}
              `}
            >
              Sign In
            </button>
            <button
              onClick={() => toggleMode('signup')}
              className={`
                ${mode === 'signup'
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'hover:bg-green-100 hover:text-green-700 transition-colors'
                }
                px-4 py-2 rounded-lg text-sm font-medium
                ${mode === 'signup' ? 'shadow-green-500/20' : ''}
                border-b-2 ${mode === 'signup' ? 'border-green-600' : 'border-transparent'}
              `}
            >
              Sign Up
            </button>
            <button
              onClick={() => toggleMode('forgot')}
              className={`
                ${mode === 'forgot'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'hover:bg-blue-100 hover:text-blue-700 transition-colors'
                }
                px-4 py-2 rounded-lg text-sm font-medium
                ${mode === 'forgot' ? 'shadow-blue-500/20' : ''}
                border-b-2 ${mode === 'forgot' ? 'border-blue-600' : 'border-transparent'}
              `}
            >
              Forgot Password
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className={`w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:ring-2 focus:ring-blue-500 focus-visible:outline-none transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} placeholder-gray-400 focus:bg-blue-50`}
                placeholder="you@example.com"
                required
                aria-label="Email address"
              />
              {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
            </div>

            {mode !== 'forgot' && (
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className={`w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:ring-2 focus:ring-blue-500 focus-visible:outline-none transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} placeholder-gray-400 focus:bg-blue-50`}
                  placeholder="••••••••"
                  required
                  aria-label="Password"
                />
              </div>
            )}

            <button
              type="submit"
              onClick={handleSubmit}
              disabled={isLoading}
              className={`w-full py-3 px-6 rounded-xl text-white font-semibold transition-all transform hover:scale-105 ${
                isLoading
                  ? "bg-slate-400 cursor-not-allowed opacity-70"
                  : mode === 'signin'
                    ? "bg-blue-600 hover:bg-blue-600/90 shadow-lg"
                    : mode === 'signup'
                      ? "bg-green-600 hover:bg-green-600/90 shadow-lg"
                      : "bg-blue-600 hover:bg-blue-600/90 shadow-lg"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-white rounded-full"></span>
                  <span className="ml-2">Processing...</span>
                </span>
              ) : (
                "Sign " + (mode === 'signup' ? "Up" : mode === 'forgot' ? "Reset" : "In")
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 border rounded-lg focus:ring-blue-500 focus-visible:ring-2"
              />
              <span className="text-sm text-slate-600">Remember me</span>
            </div>

          {mode === 'signup' && (
            <p className="text-sm text-slate-500">
              Already have an account? <a
                onClick={() => toggleMode('signin')}
                className="text-blue-600 hover underline"
              >
                Sign in
              </a>
            </p>
          )}

          {mode === 'signin' && (
            <p className="text-sm text-slate-500">
              Don't have an account? <a
                onClick={() => toggleMode('signup')}
                className="text-blue-600 hover underline"
              >
                Sign up
              </a>
            </p>
          )}

          {mode === 'forgot' && (
            <p className="text-sm text-slate-500">
              Back to sign in? <a
                onClick={() => toggleMode('signin')}
                className="text-blue-600 hover underline"
              >
                Sign in
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}