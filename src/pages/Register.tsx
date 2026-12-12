import {authRedirect} from '@/lib/siteOrigin';
import {Helmet} from 'react-helmet-async';
import { useState } from 'react';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { resolveProgramCategory } from '@/lib/programLinks';
import {digitalEnrollmentPath,digitalEnrollmentParam} from '@/lib/enrollmentPricing';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';

const educationLevels = ['Primary', 'Secondary', 'Vocational/TVET', 'University', 'Other'];
const talentCategories = ['Digital Skills', 'Website Development', 'Arts & Design', 'Sports & Athletics', 'Business & Entrepreneurship', 'Agriculture', 'STEM', 'Media'];

export default function Register() {
  const settings=useProgramSettings();
  const interestLabel=(cat:string)=>{const key=resolveProgramCategory(cat);return key==='all'?cat:settings.name(key);};
  const navigate = useNavigate();
  const [params]=useSearchParams();
  const enrolling=params.get('enroll')==='digital-skills';
  const [form, setForm] = useState({
    full_name: '', age: '', gender: '', education_level: '', location: '',
    talent_categories: (enrolling?['Digital Skills']:[]) as string[], email: '', phone: '', password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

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
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError('');

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        emailRedirectTo: authRedirect(enrolling?'/enroll/digital-skills':'/dashboard'),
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
      setLoading(false);
      return;
    }

    // Bind the draft to this account. Dashboard is the single persistence path,
    // including when email confirmation is required.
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

    setLoading(false);

    if (authData.session) {
      navigate(enrolling?digitalEnrollmentPath:'/dashboard');
    } else {
      setServerError('');
      navigate('/login?registered=1'+(enrolling?'&'+digitalEnrollmentParam:''));
    }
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
    `w-full px-4 py-2.5 rounded-lg border font-body text-sm bg-card text-foreground outline-none transition-colors focus:ring-2 focus:ring-accent ${errors[field] ? 'border-destructive' : 'border-border'}`;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-6 sm:py-8 workspace-compact"><Helmet><title>Register | BRAF Ltd</title><meta name="robots" content="noindex,nofollow"/></Helmet>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl">
        <div className="text-center mb-4">
          <Link to="/" className="font-heading text-2xl font-bold text-foreground"><span className="text-accent">B</span>RAF Ltd</Link>
          <h1 className="font-heading text-xl sm:text-2xl font-bold text-foreground mt-3">Join the BRAF Talent Program</h1>
        </div>

        {savedAssessment && (
          <div className="braf-card p-3 mb-3">
            <p className="text-sm font-heading font-semibold text-foreground mb-2">Your Assessment Results</p>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>TIS: <strong className="text-accent">{Math.round(savedAssessment.tis)}</strong></span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-accent/10 text-accent font-heading">{savedAssessment.tier}</span>
            </div>
          </div>
        )}

        {serverError && <div role="alert" className="bg-destructive/10 text-destructive text-sm rounded-lg p-3 mb-4">{serverError}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="register-full_name" className="text-sm font-heading font-semibold text-foreground">Full Name *</label>
            <input id="register-full_name" autoComplete="name" className={inputClass('full_name')} value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} />
            {errors.full_name && <p className="text-xs text-destructive mt-1">{errors.full_name}</p>}
          </div>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
            <div>
              <label htmlFor="register-age" className="text-sm font-heading font-semibold text-foreground">Age *</label>
              <input type="number" min={15} max={35} id="register-age" autoComplete="off" className={inputClass('age')} value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} />
              {errors.age && <p className="text-xs text-destructive mt-1">{errors.age}</p>}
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
            <select id="register-education_level" className={inputClass('education_level')} value={form.education_level} onChange={e => setForm(p => ({ ...p, education_level: e.target.value }))}>
              <option value="">Select</option>
              {educationLevels.map(l => <option key={l}>{l}</option>)}
            </select>
            {errors.education_level && <p className="text-xs text-destructive mt-1">{errors.education_level}</p>}
          </div>

          <div>
            <label htmlFor="register-location" className="text-sm font-heading font-semibold text-foreground">Location *</label>
            <input id="register-location" autoComplete="address-level2" className={inputClass('location')} value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
            {errors.location && <p className="text-xs text-destructive mt-1">{errors.location}</p>}
          </div>

          <div>
            <label className="text-sm font-heading font-semibold text-foreground">Talent Category Interest *</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {talentCategories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors font-body ${form.talent_categories.includes(cat) ? 'bg-accent text-accent-foreground border-accent' : 'border-border text-muted-foreground hover:border-accent'}`}
                >
                  {interestLabel(cat)}
                </button>
              ))}
            </div>
            {errors.talent_categories && <p className="text-xs text-destructive mt-1">{errors.talent_categories}</p>}
          </div>

          <div>
            <label htmlFor="register-email" className="text-sm font-heading font-semibold text-foreground">Email *</label>
            <input type="email" id="register-email" autoComplete="email" className={inputClass('email')} value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="register-phone" className="text-sm font-heading font-semibold text-foreground">Phone</label>
            <input id="register-phone" autoComplete="tel" className={inputClass('phone')} value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
          </div>

          <div>
            <label htmlFor="register-password" className="text-sm font-heading font-semibold text-foreground">Password *</label>
            <input type="password" id="register-password" autoComplete="new-password" className={inputClass('password')} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
            {errors.password && <p className="text-xs text-destructive mt-1">{errors.password}</p>}
          </div>

          <button type="submit" disabled={loading} className="w-full btn-accent py-3 disabled:opacity-50">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-4 font-body">
          Already have an account? <Link to={enrolling?"/login?"+digitalEnrollmentParam:"/login"} className="text-secondary hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
