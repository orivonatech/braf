import {useRef,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {Helmet} from 'react-helmet-async';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/useAuth';
export default function ResetPassword(){
 const {recovering,user,loading}=useAuth(),navigate=useNavigate();
 const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false),[changed,setChanged]=useState(false);
 const lock=useRef(false);
 async function submit(e:React.FormEvent){
  e.preventDefault();if(lock.current||!recovering||!user)return;
  if(password.length<8){setError('Use at least 8 characters.');return;}
  if(password!==confirm){setError('Passwords do not match.');return;}
  lock.current=true;setSaving(true);setError('');
  try{
   const {error}=await supabase.auth.updateUser({password});
   if(error){setError('Unable to change password. Choose a different password or request a new reset link.');return;}
   setChanged(true);setPassword('');setConfirm('');
   const {error:logoutError}=await supabase.auth.signOut({scope:'local'});
   if(!logoutError)navigate('/login?reset=1',{replace:true});
  }catch{setError('Unable to complete the request. Please try again.');}
  finally{lock.current=false;setSaving(false);}
 }
 const field='w-full border rounded-lg bg-card p-3 text-sm';
 return <main className="min-h-screen flex items-center justify-center px-4 py-6"><Helmet><title>Reset password | BRAF Ltd</title><meta name="robots" content="noindex,nofollow"/></Helmet><section className="w-full max-w-sm space-y-4"><Link to="/" className="font-heading text-xl font-bold">BRAF Ltd</Link><h1 className="font-heading text-xl font-bold">Reset your password</h1>{changed?<p role="status">Password changed. <Link to="/login" className="underline">Return to sign in</Link>.</p>:loading?<p role="status">Checking reset link…</p>:!recovering||!user?<p role="alert">This reset link is missing, expired or has already been used. <Link className="underline" to="/login">Return to sign in and request another link.</Link></p>:<form onSubmit={submit} className="space-y-3"><label className="block text-sm font-semibold">New password<input type="password" autoComplete="new-password" minLength={8} required className={field} value={password} onChange={e=>setPassword(e.target.value)}/></label><label className="block text-sm font-semibold">Confirm new password<input type="password" autoComplete="new-password" minLength={8} required className={field} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}<button disabled={saving} className="btn-accent w-full" type="submit">{saving?'Saving…':'Change password'}</button></form>}</section></main>;
}
