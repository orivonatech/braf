import {useRef} from 'react';
import {authRedirect} from '@/lib/siteOrigin';
import {signInMessage,emailRequestMessage} from '@/lib/authMessages';
import {Helmet} from 'react-helmet-async';
import {enrollmentCourse,enrollmentPath,enrollmentParam} from '@/lib/enrollmentPricing';
import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import AuthFrame from '@/components/auth/AuthFrame';
import PasswordField from '@/components/auth/PasswordField';
import {Mail,AlertCircle} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const enrolling=enrollmentCourse(searchParams.get('enroll'));
  const justRegistered = searchParams.get('registered') === '1';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice,setNotice]=useState(searchParams.get('reset')==='1'?'Password changed. Sign in with your new password.':'');
  const [sending,setSending]=useState(false);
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
      navigate(enrolling?enrollmentPath(enrolling):'/dashboard');
    }catch{setError('Unable to sign in right now. Please check your connection and try again.');}
    finally{busy.current=false;setLoading(false);}
  };
  async function requestPasswordReset(){
    if(busy.current)return;
    if(!email.trim()||!emailField.current?.checkValidity()){setError('Enter your registered email address first.');emailField.current?.focus();return;}
    if(Date.now()-lastEmail.current<60000){setError('Please wait one minute before requesting another email.');return;}
    busy.current=true;setSending(true);setError('');setNotice('');
    try{
      const address=email.trim();
      const result=await supabase.auth.resetPasswordForEmail(address,{redirectTo:authRedirect('/reset-password')});
      const message=result.error?emailRequestMessage(result.error):null;
      if(message){setError(message);return;}
      lastEmail.current=Date.now();
      setNotice('If this email is registered, check your inbox and spam folder for a password reset link.');
    }catch{setError('Unable to request an email right now. Please try again later or contact BRAF.');}
    finally{busy.current=false;setSending(false);}
  }

  return (
    <><Helmet><title>Sign in | BRAF Ltd</title><meta name="robots" content="noindex,nofollow"/></Helmet>
    <AuthFrame title="Welcome back" subtitle="Sign in to your account">
        {justRegistered && !error && (
          <div className="auth-notice">
            Account created! Sign in with your email and password.
          </div>
        )}
        {notice&&<div role="status" className="auth-notice">{notice}</div>}
        {error && <div role="alert" className="auth-error"><AlertCircle size={16} aria-hidden="true"/><span>{error}</span></div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="login-email" className="text-sm font-heading font-semibold text-foreground">Email</label>
            <div className="auth-input-wrap"><Mail size={17} className="auth-input-icon" aria-hidden="true"/><input ref={emailField} id="login-email" autoComplete="email" type="email" className="auth-input auth-input-icon-space" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          </div>
          <div>
            <label htmlFor="login-password" className="text-sm font-heading font-semibold text-foreground">Password</label>
            <PasswordField id="login-password" autoComplete="current-password" value={password} onChange={setPassword} placeholder="Enter your password" required />
          </div>
          <div className="flex justify-end"><button type="button" disabled={loading||sending} onClick={requestPasswordReset} className="text-primary text-sm font-semibold min-h-11 hover:underline disabled:opacity-50">{sending?'Requesting…':'Forgot password?'}</button></div>
          <button type="submit" disabled={loading||sending} className="auth-submit">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to={enrolling?"/register?"+enrollmentParam(enrolling):"/register"} className="hover:underline">Create account</Link>
        </p>
    </AuthFrame></>
  );
}
