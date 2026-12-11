import {digitalEnrollmentPath,digitalEnrollmentParam} from '@/lib/enrollmentPricing';
import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const enrolling=searchParams.get('enroll')==='digital-skills';
  const justRegistered = searchParams.get('registered') === '1';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error('Sign-in error:', error);
      setError('Invalid email or password.');
      setLoading(false);
      return;
    }
    navigate(enrolling?digitalEnrollmentPath:'/dashboard');
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-lg border border-border font-body text-sm bg-card text-foreground outline-none focus:ring-2 focus:ring-accent';

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-6 workspace-compact">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-5">
          <Link to="/" className="font-heading text-2xl font-bold text-foreground"><span className="text-accent">B</span>RAF Ltd</Link>
          <h1 className="font-heading text-xl font-bold text-foreground mt-3">Welcome Back</h1>
        </div>

        {justRegistered && !error && (
          <div className="bg-accent/10 text-foreground text-sm rounded-lg p-3 mb-4">
            Account created! Check your email to confirm your address, then sign in.
          </div>
        )}
        {error && <div role="alert" className="bg-destructive/10 text-destructive text-sm rounded-lg p-3 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="login-email" className="text-sm font-heading font-semibold text-foreground">Email</label>
            <input id="login-email" autoComplete="email" type="email" className={inputClass} value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="login-password" className="text-sm font-heading font-semibold text-foreground">Password</label>
            <input id="login-password" autoComplete="current-password" type="password" className={inputClass} value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading} className="w-full btn-accent py-3 disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-4 font-body">
          Don't have an account? <Link to={enrolling?"/register?"+digitalEnrollmentParam:"/register"} className="text-secondary hover:underline">Sign up</Link>
        </p>
      </motion.div>
    </div>
  );
}
