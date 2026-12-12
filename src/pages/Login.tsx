import {useRef} from 'react';
import {authRedirect} from '@/lib/siteOrigin';
import {signInMessage,emailRequestMessage} from '@/lib/authMessages';
import {Helmet} from 'react-helmet-async';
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
  const [notice,setNotice]=useState(searchParams.get('reset')==='1'?'Password changed. Sign in with your new password.':'');
  const [sending,setSending]=useState<'confirmation'|'recovery'|null>(null);
  const busy=useRef(false);
  const emailField=useRef<HTMLInputElement>(null);
  const lastEmail=useRef(0);

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if(busy.current)return;
    busy.current=true;setLoading(true);setError('');setNotice('');
    try{
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error){setError(signInMessage(error));return;}
      navigate(enrolling?digitalEnrollmentPath:'/dashboard');
    }catch{setError('Unable to sign in right now. Please check your connection and try again.');}
    finally{busy.current=false;setLoading(false);}
  };
  async function requestEmail(kind:'confirmation'|'recovery'){
    if(busy.current)return;
    if(!email.trim()||!emailField.current?.checkValidity()){setError('Enter your registered email address first.');emailField.current?.focus();return;}
    if(Date.now()-lastEmail.current<60000){setError('Please wait one minute before requesting another email.');return;}
    busy.current=true;setSending(kind);setError('');setNotice('');
    try{
      const address=email.trim();
      const result=kind==='confirmation'?await supabase.auth.resend({type:'signup',email:address,options:{emailRedirectTo:authRedirect(enrolling?'/enroll/digital-skills':'/dashboard')}}):await supabase.auth.resetPasswordForEmail(address,{redirectTo:authRedirect('/reset-password')});
      const message=result.error?emailRequestMessage(result.error):null;
      if(message){setError(message);return;}
      lastEmail.current=Date.now();
      setNotice(kind==='confirmation'?'If confirmation is needed, check your email for a confirmation link, including your spam folder.':'If this email is registered, check your inbox and spam folder for a password reset link.');
    }catch{setError('Unable to request an email right now. Please try again later or contact BRAF.');}
    finally{busy.current=false;setSending(null);}
  }

  const inputClass = 'w-full px-4 py-2.5 rounded-lg border border-border font-body text-sm bg-card text-foreground outline-none focus:ring-2 focus:ring-accent';

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-6 workspace-compact"><Helmet><title>Sign in | BRAF Ltd</title><meta name="robots" content="noindex,nofollow"/></Helmet>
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
        {notice&&<div role="status" className="bg-accent/10 rounded-lg p-3 mb-4 text-sm">{notice}</div>}
        {error && <div role="alert" className="bg-destructive/10 text-destructive text-sm rounded-lg p-3 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="login-email" className="text-sm font-heading font-semibold text-foreground">Email</label>
            <input ref={emailField} id="login-email" autoComplete="email" type="email" className={inputClass} value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="login-password" className="text-sm font-heading font-semibold text-foreground">Password</label>
            <input id="login-password" autoComplete="current-password" type="password" className={inputClass} value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading||!!sending} className="w-full btn-accent py-3 disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-3 flex flex-col gap-1 text-sm">
          <button type="button" disabled={loading||!!sending} onClick={()=>requestEmail('confirmation')} className="text-primary underline min-h-10 disabled:opacity-50">{sending==='confirmation'?'Requesting…':'Resend confirmation email'}</button>
          <button type="button" disabled={loading||!!sending} onClick={()=>requestEmail('recovery')} className="text-primary underline min-h-10 disabled:opacity-50">{sending==='recovery'?'Requesting…':'Forgot password?'}</button>
          <p className="text-xs text-muted-foreground text-center">Email confirmation verifies your address. Administrator approval is a separate step.</p>
        </div>
        <p className="text-center text-sm text-muted-foreground mt-4 font-body">
          Don't have an account? <Link to={enrolling?"/register?"+digitalEnrollmentParam:"/register"} className="text-secondary hover:underline">Sign up</Link>
        </p>
      </motion.div>
    </div>
  );
}
