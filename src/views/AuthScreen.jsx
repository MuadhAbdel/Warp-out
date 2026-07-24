import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '../components/Button.jsx';
import { signInWithPassword, signUpWithPassword } from '../services/warpApi.js';

export const AuthScreen = () => {
  const [mode, setMode] = useState('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice('');
    setIsLoading(true);

    const action = mode === 'sign-in' ? signInWithPassword : signUpWithPassword;
    const { error } = await action({ email, password });

    setIsLoading(false);

    if (error) {
      setNotice(error.message);
      return;
    }

    if (mode === 'sign-up') {
      setNotice('Account created. Check your email to confirm, then sign in.');
      setMode('sign-in');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-warp-bg px-4">
      <div className="w-full max-w-sm rounded-lg border border-warp-border bg-warp-panel p-6">
        <div className="text-2xl font-black italic tracking-tight text-white">WARP<span className="text-warp-primary">-OUT</span></div>
        <p className="mt-1 text-xs text-warp-muted">Connected freight command system</p>

        <div className="mt-6 flex rounded-lg border border-warp-border bg-warp-bg p-1">
          {['sign-in', 'sign-up'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => { setMode(option); setNotice(''); }}
              className={`flex-1 rounded-md py-2 text-sm font-bold transition ${mode === option ? 'bg-warp-primary text-white' : 'text-warp-muted'}`}
            >
              {option === 'sign-in' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-warp-muted">Email</span>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-warp-border bg-warp-bg px-3 py-3">
              <Mail size={16} className="text-warp-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full bg-transparent text-white outline-none"
                placeholder="you@company.com"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-warp-muted">Password</span>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-warp-border bg-warp-bg px-3 py-3">
              <Lock size={16} className="text-warp-muted" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-transparent text-white outline-none"
                placeholder="At least 6 characters"
              />
            </div>
          </label>

          {notice && (
            <div className="rounded-lg border border-warp-border bg-warp-bg px-3 py-2 text-sm text-warp-muted">{notice}</div>
          )}

          <Button type="submit" fullWidth isLoading={isLoading} icon={<ShieldCheck size={16} />}>
            {mode === 'sign-in' ? 'Sign In' : 'Create Account'}
          </Button>
        </form>
      </div>
    </div>
  );
};
