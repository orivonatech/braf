import {Helmet} from 'react-helmet-async';
import { useRef,useState } from 'react';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { resolveProgramCategory } from '@/lib/programLinks';
import {enrollmentCourse,enrollmentPath,enrollmentParam} from '@/lib/enrollmentPricing';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import AuthFrame from '@/components/auth/AuthFrame';
import PasswordField from '@/components/auth/PasswordField';
import {AlertCircle} from 'lucide-react';

const educationLevels = ['Primary', 'Secondary', 'Vocational/TVET', 'University', 'Other'];
const talentCategories = ['Digital Skills', 'Website Development', 'Arts & Design', 'Sports & Athletics', 'Business & Entrepreneurship', 'Agriculture', 'STEM', 'Media'];

export default function Register() {
  const settings=useProgramSettings();
  const interestLabel=(cat:string)=>{const key=resolveProgramCategory(cat);return key==='all'?cat:settings.name(key);};
  const navigate = useNavigate();
  const [params]=useSearchParams();
  const enrolling=enrollmentCourse(params.get('enroll'));
  const [form, setForm] = useState({
    full_name: '', age: '', gender: '', education_level: '', location: '',
    talent_categories: (enrolling?[enrolling]:[]) as string[], email: '', phone: '', password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const busy=useRef(false);

  const savedAssessment = (() => {
    try { return JSON.parse(localStorage.getItem('braf_assessment') || 'null'); } catch { return null; }
  })();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.full_name.trim()) e.full_name = 'Full name is required';
    const age = Number(form.age);
    if (!form.age || !Number.isInteger(age) || age < 15 || age > 35) e.age = 'Age must be between 15 and 35';
    if (!form.education_level) e.education_level = 'Select education level';
    if (!form.location.trim()) e.location = 'Location is required';
    if (form.talent_categories.length === 0) e.talent_categories = 'Select at least one category';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    setErrors(e);
    const first=Object.keys(e)[0];
    if(first)document.getElementById('register-'+first)?.focus();
    return !first;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (busy.current || !validate()) return;
    busy.current=true;
    setLoading(true);
    setServerError('');

    try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: {
          full_name: form.full_name,
          age: form.age,
          gender: form.gender,
          education_level: form.education_level,
          location: form.location,
          talent_category: form.talent_categories.join(', '),
          phone: form.phone,
        },
      },
    });

    if (authError) {
      console.error('Sign-up error:', authError);
      setServerError(
        authError.message?.toLowerCase().includes('registered')
          ? 'An account with this email already exists. Please sign in.'
          : 'Could not create account. Please try again.'
      );
      return;
    }

    // Bind the draft to this account. Dashboard is the single persistence path.
    if (authData.user && authData.user.identities?.length !== 0 && savedAssessment && !savedAssessment.userId) {
      try {
        localStorage.setItem('braf_assessment', JSON.stringify({
          ...savedAssessment,
          id: savedAssessment.id || crypto.randomUUID(),
          userId: authData.user.id,
        }));
      } catch {
        // Signup succeeded; storage may be disabled. The user can retake the assessment.
      }
    }

    if (authData.session) {
      navigate(enrolling?enrollmentPath(enrolling):'/dashboard');
    } else {
      setServerError('');
      navigate('/login?registered=1'+(enrolling?'&'+enrollmentParam(enrolling):''));
    }
    } catch {setServerError('Unable to create an account right now. Please try again.');}
    finally {busy.current=false;setLoading(false);}
  };

  const toggleCategory = (cat: string) => {
    setForm(prev => ({
      ...prev,
      talent_categories: prev.talent_categories.includes(cat)
        ? prev.talent_categories.filter(c => c !== cat)
        : [...prev.talent_categories, cat],
    }));
  };

  const inputClass = (field: string) =>
    'auth-input'+(errors[field]?' !border-destructive':'');

  return (
    <><Helmet><title>Register | BRAF Ltd</title><meta name="robots" content="noindex,nofollow"/></Helmet>
    <AuthFrame wide title="Create your account" subtitle="Join the BRAF Talent Program">
        {savedAssessment && (
          <div className="braf-card p-3 mb-3">
            <p className="text-sm font-heading font-semibold text-foreground mb-2">Your Assessment Results</p>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>TIS: <strong className="text-accent">{Math.round(savedAssessment.tis)}</strong></span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-accent/10 text-accent font-heading">{savedAssessment.tier}</span>
            </div>
          </div>
        )}

        {serverError && <div role="alert" className="auth-error"><AlertCircle size={16} aria-hidden="true"/><span>{serverError}</span></div>}

        <form noValidate onSubmit={handleSubmit} className="space-y-3">
          {Object.keys(errors).length>0&&<p role="alert" className="text-sm text-destructive">Please correct the highlighted fields.</p>}
          <div>
            <label htmlFor="register-full_name" className="text-sm font-heading font-semibold text-foreground">Full Name *</label>
            <input id="register-full_name" required aria-invalid={!!errors.full_name} aria-describedby={errors.full_name?'register-full_name-error':undefined} autoComplete="name" className={inputClass('full_name')} value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} />
            {errors.full_name && <p id="register-full_name-error" className="text-xs text-destructive mt-1">{errors.full_name}</p>}
          </div>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
            <div>
              <label htmlFor="register-age" className="text-sm font-heading font-semibold text-foreground">Age *</label>
              <input type="number" min={15} max={35} id="register-age" required aria-invalid={!!errors.age} aria-describedby={errors.age?'register-age-error':undefined} autoComplete="off" className={inputClass('age')} value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} />
              {errors.age && <p id="register-age-error" className="text-xs text-destructive mt-1">{errors.age}</p>}
            </div>
            <div>
              <label htmlFor="register-gender" className="text-sm font-heading font-semibold text-foreground">Gender</label>
              <select id="register-gender" className={inputClass('gender')} value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}>
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="register-education_level" className="text-sm font-heading font-semibold text-foreground">Education Level *</label>
            <select id="register-education_level" required aria-invalid={!!errors.education_level} aria-describedby={errors.education_level?'register-education_level-error':undefined} className={inputClass('education_level')} value={form.education_level} onChange={e => setForm(p => ({ ...p, education_level: e.target.value }))}>
              <option value="">Select</option>
              {educationLevels.map(l => <option key={l}>{l}</option>)}
            </select>
            {errors.education_level && <p id="register-education_level-error" className="text-xs text-destructive mt-1">{errors.education_level}</p>}
          </div>

          <div>
            <label htmlFor="register-location" className="text-sm font-heading font-semibold text-foreground">Location *</label>
            <input id="register-location" required aria-invalid={!!errors.location} aria-describedby={errors.location?'register-location-error':undefined} autoComplete="address-level2" className={inputClass('location')} value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
            {errors.location && <p id="register-location-error" className="text-xs text-destructive mt-1">{errors.location}</p>}
          </div>

          <div>
            <p id="register-interests-label" className="text-sm font-heading font-semibold text-foreground">Talent Category Interest *</p>
            <div id="register-talent_categories" tabIndex={-1} role="group" aria-labelledby="register-interests-label" aria-describedby={errors.talent_categories?"register-interests-error":undefined} className="flex flex-wrap gap-2 mt-1">
              {talentCategories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  aria-pressed={form.talent_categories.includes(cat)}
                  className={`text-xs px-3 min-h-11 rounded-md border transition-colors font-body ${form.talent_categories.includes(cat) ? 'bg-accent text-accent-foreground border-accent' : 'border-border text-muted-foreground hover:border-accent'}`}
                >
                  {interestLabel(cat)}
                </button>
              ))}
            </div>
            {errors.talent_categories && <p id="register-interests-error" className="text-xs text-destructive mt-1">{errors.talent_categories}</p>}
          </div>

          <div>
            <label htmlFor="register-email" className="text-sm font-heading font-semibold text-foreground">Email *</label>
            <input type="email" id="register-email" required aria-invalid={!!errors.email} aria-describedby={errors.email?'register-email-error':undefined} autoComplete="email" className={inputClass('email')} value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            {errors.email && <p id="register-email-error" className="text-xs text-destructive mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="register-phone" className="text-sm font-heading font-semibold text-foreground">Phone</label>
            <input type="tel" id="register-phone" autoComplete="tel" className={inputClass('phone')} value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
          </div>

          <div>
            <label htmlFor="register-password" className="text-sm font-heading font-semibold text-foreground">Password *</label>
            <PasswordField id="register-password" autoComplete="new-password" value={form.password} onChange={value=>setForm(p=>({...p,password:value}))} invalid={!!errors.password} required describedBy={errors.password?"register-password-hint register-password-error":"register-password-hint"} placeholder="Create a password" /><p id="register-password-hint" className="mt-1 text-xs text-muted-foreground">At least 8 characters.</p>
            {errors.password && <p id="register-password-error" className="text-xs text-destructive mt-1">{errors.password}</p>}
          </div>

          <button type="submit" disabled={loading} className="auth-submit">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to={enrolling?"/login?"+enrollmentParam(enrolling):"/login"} className="hover:underline">Sign in</Link>
        </p>
    </AuthFrame></>
  );
}
