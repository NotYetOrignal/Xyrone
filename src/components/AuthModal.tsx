import React, { useState } from 'react';
import { X, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateEmail } from '../utils/authUtils';
import { useShop } from '../context/ShopContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authModalMode, loginWithGoogle, loginWithEmail, login } = useAuth();
  const { triggerToast } = useShop();

  const [mode, setMode] = useState<'login' | 'register'>(authModalMode);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !validateEmail(email.trim())) {
      triggerToast('Please provide a valid email address', 'warning');
      return;
    }
    if (password.length < 6) {
      triggerToast('Password must be at least 6 characters', 'warning');
      return;
    }

    setIsLoading(true);
    const res = await loginWithEmail(email.trim(), name.trim() || undefined, password, mode === 'register');
    setIsLoading(false);

    if (res.success) {
      triggerToast(`Welcome to Xyrone, ${name.trim() || email.split('@')[0]}!`);
    } else {
      triggerToast(res.error || 'Authentication error', 'warning');
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const res = await loginWithGoogle();
    setIsLoading(false);

    if (res.success) {
      triggerToast('Signed in successfully with your Google Account!');
    } else if (res.error && res.error !== 'Sign-in cancelled') {
      triggerToast(res.error, 'warning');
    }
  };

  const handleQuickAdminLogin = () => {
    login('notyet2721@gmail.com', 'Master Perfumer', 'google');
    triggerToast('Authorized Master Perfumer session initiated');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-md bg-[#141416] border border-amber-500/30 rounded-2xl shadow-2xl p-6 sm:p-8 my-auto animate-in zoom-in-95 duration-200">
        
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <span className="font-serif text-2xl font-bold tracking-[0.2em] text-white uppercase block">
            Xyrone
          </span>
          <h2 className="font-serif text-xl font-bold text-white mt-2">
            {mode === 'login' ? 'Welcome to Your Private Account' : 'Join the Xyrone Haute Circle'}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Access order tracking, instant Pakistani COD checkout, and private receipts.
          </p>
        </div>

        {/* Google One-Click Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-500 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-3 transition-colors shadow-sm mb-4"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="h-px bg-zinc-800 flex-1" />
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Or with email</span>
          <div className="h-px bg-zinc-800 flex-1" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Tariq Mehmood"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
              />
              <Mail className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
              />
              <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 text-xs font-bold uppercase tracking-wider rounded-lg shadow-md transition-all flex items-center justify-center gap-2 mt-2"
          >
            <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Switch mode */}
        <div className="mt-4 pt-3 border-t border-zinc-800 text-center text-xs text-zinc-400">
          {mode === 'login' ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-amber-400 hover:text-amber-300 font-semibold underline ml-1"
              >
                Register here
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-amber-400 hover:text-amber-300 font-semibold underline ml-1"
              >
                Sign In
              </button>
            </p>
          )}
        </div>

        {/* Quick Demo Switcher for Master Admin */}
        <div className="mt-4 p-2.5 bg-zinc-950 rounded-lg border border-zinc-800 text-center">
          <button
            type="button"
            onClick={handleQuickAdminLogin}
            className="text-[11px] text-amber-300 hover:text-amber-200 underline font-mono"
          >
            Sign in as notyet2721@gmail.com (Master Account)
          </button>
        </div>

      </div>
    </div>
  );
};
