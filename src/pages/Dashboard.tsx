import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdmin } from '@/hooks/useAdmin';
import { supabase } from '@/integrations/supabase/client';
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, Cell } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, RefreshCw, Shield, AlertTriangle, CheckCircle2, X, AlertCircle, Users, Clock } from 'lucide-react';
import { AssessmentTool } from '@/components/landing/AssessmentSection';
import { getTier } from '@/lib/tis';
import ContentManager from '@/components/admin/ContentManager';
import UserManager from '@/components/admin/UserManager';
import DigitalSkillsWorkspace from '@/components/learning/DigitalSkillsWorkspace';
import PlatformManager from '@/components/admin/PlatformManager';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';

interface Profile {
  full_name: string;
  location: string | null;
  talent_category: string | null;
  status: string;
}

interface Assessment {
  id: string;
  potential_score: number;
  skill_score: number;
  consistency_score: number;
  market_value_score: number;
  tis_score: number;
  talent_tier: string;
  created_at: string;
}

export default function Dashboard() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const userId = user?.id;
  const navigate = useNavigate();
  const [params,setParams]=useSearchParams();
  const activeTab = ['users','content','platform','learning'].includes(params.get('tab') ?? '') ? params.get('tab') : 'overview';
  const setActiveTab = (tab:string) => setParams(previous=>{const next=new URLSearchParams(previous); if(tab==='overview')next.delete('tab');else next.set('tab',tab); if(tab!=='platform')next.delete('section'); return next;});
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pendingAssessment, setPendingAssessment] = useState(false);
  const [showSavedConfirmation, setShowSavedConfirmation] = useState(false);
  const [showFlushError, setShowFlushError] = useState(false);

  // Check for pending assessment before login
  useEffect(() => {
    if (authLoading || user) return;
    try {
      const raw = localStorage.getItem('braf_assessment');
      if (raw && JSON.parse(raw)) {
        setPendingAssessment(true);
      }
    } catch {
      setPendingAssessment(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setLoading(true);
    setProfile(null);
    setAssessments([]);
    const fetchData = async () => {
      // Flush any assessment captured pre-signup
      let justFlushed = false;
      try {
        const pending = JSON.parse(localStorage.getItem('braf_assessment') || 'null');
        if (pending?.userId === userId && pending.id) {
          const { error } = await supabase.from('assessments').insert({
            id: pending.id,
            user_id: userId,
            potential_score: pending.potential,
            skill_score: pending.skill,
            consistency_score: pending.consistency,
            market_value_score: pending.marketValue,
          });
          // A repeated insert can happen after a refresh or a lost response.
          // Only consider it successful if this exact record belongs to this user.
          const alreadySaved = error?.code === '23505'
            ? await supabase.from('assessments').select('id').eq('id', pending.id).eq('user_id', userId).maybeSingle()
            : null;
          if (cancelled) return;
          if (error && !alreadySaved?.data) {
            console.error('Flush assessment error:', error);
            setShowFlushError(true);
          } else {
            const current = JSON.parse(localStorage.getItem('braf_assessment') || 'null');
            if (current?.id === pending.id && current?.userId === userId) {
              localStorage.removeItem('braf_assessment');
            }
            setPendingAssessment(false);
            justFlushed = true;
          }
        }
      } catch {
        // ignore parse errors
      }

      const [profileRes, assessRes] = await Promise.all([
        supabase.from('profiles').select('full_name, location, talent_category, status').eq('user_id', userId).single(),
        supabase.from('assessments').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      ]);
      if (cancelled) return;
      if (profileRes.data) setProfile(profileRes.data);
      if (assessRes.data) setAssessments(assessRes.data);
      if (justFlushed) setShowSavedConfirmation(true);
      setLoading(false);
    };
    fetchData();
    return () => { cancelled = true; };
  }, [userId]);

  const handleRetake = async (scores: { potential: number; skill: number; consistency: number; marketValue: number; tis: number; tier: string }) => {
    if (!user) return;
    const { error } = await supabase.from('assessments').insert({
      user_id: user.id,
      potential_score: scores.potential,
      skill_score: scores.skill,
      consistency_score: scores.consistency,
      market_value_score: scores.marketValue,
    });
    if (error) {
      console.error('Assessment insert failed:', error);
      toast.error('Unable to save your assessment. Please try again.');
      return;
    }
    const { data } = await supabase.from('assessments').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (data) setAssessments(data);
    setShowModal(false);
  };

  if (authLoading || adminLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" /></div>;
  }

  // Gate members who are not yet approved (admins always have access).
  // Fail closed: if the profile could not be loaded, don't expose the dashboard.
  if (!isAdmin && (!profile || profile.status !== 'approved')) {
    const rejected = profile?.status === 'rejected';

    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="braf-card p-5 sm:p-6 max-w-sm w-full text-center">
          <div className={`w-11 h-11 rounded-full flex items-center justify-center mx-auto ${rejected ? 'bg-destructive/10' : 'bg-yellow-500/15'}`}>
            {rejected ? <AlertCircle className="text-destructive" /> : <Clock className="text-yellow-500" />}
          </div>
          <h1 className="font-heading font-bold text-lg text-foreground mt-3">
            {rejected ? 'Registration Not Approved' : 'Awaiting Approval'}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            {rejected
              ? 'Your registration was not approved. Please contact the BRAF team if you believe this is a mistake.'
              : `Thanks for registering${profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}! An administrator needs to approve your account before you can access your dashboard. Your dashboard will be available once approved.`}
          </p>
          <Link to="/programs" className="mt-4 block text-sm font-semibold text-primary hover:underline">Explore public programs</Link>
          <button onClick={signOut} className="btn-accent mt-4 w-full flex items-center justify-center gap-2">
            <LogOut size={16} /> Sign Out
          </button>
        </motion.div>
      </div>
    );
  }


  const latest = assessments[0];
  const tier = latest ? getTier(latest.tis_score) : null;
  const initials = profile?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  const dimData = latest ? [
    { name: 'Potential', value: latest.potential_score },
    { name: 'Skill', value: latest.skill_score },
    { name: 'Consistency', value: latest.consistency_score },
    { name: 'Market', value: latest.market_value_score },
  ] : [];
  const barColors = ['#F59E0B', '#2563EB', '#22C55E', '#8B5CF6'];

  const stage = latest ? (latest.tis_score >= 80 ? 3 : latest.tis_score >= 60 ? 2 : 1) : 1;

  const recommendations = !latest ? [] : latest.tis_score >= 80
    ? ['Advanced Leadership Program', 'Job Placement Network', 'Mentorship as Coach']
    : latest.tis_score >= 60
    ? ['Intermediate Skills Course', 'Freelance Gig Marketplace', 'Peer Mentor Match']
    : ['Beginner Foundations Course', 'Practice Challenges', 'Find a Mentor'];

  return (
    <div className="min-h-screen bg-background workspace-compact">
      {/* Top nav */}
      <nav className="sticky top-0 z-40 brand-chrome border-b border-white/15 px-3 sm:px-4 py-2">
        <div className="w-full max-w-screen-2xl mx-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Link to="/" className="font-heading font-bold text-white"><span className="text-accent">B</span>RAF Ltd</Link>
          <div className="contents">
            {isAdmin && (
              <div className="flex order-last w-full md:order-none md:w-auto min-w-0 overflow-x-auto gap-1 pb-0.5" role="group" aria-label="Administrator sections">
                <button onClick={() => setActiveTab('overview')} className={`shrink-0 min-h-10 md:min-h-9 text-xs px-3 py-1.5 rounded-md font-heading font-semibold transition-colors ${activeTab === 'overview' ? 'bg-accent text-accent-foreground' : 'text-white hover:text-accent'}`}>Overview</button>
                <button onClick={() => setActiveTab('users')} className={`shrink-0 min-h-10 md:min-h-9 text-xs px-3 py-1.5 rounded-md font-heading font-semibold transition-colors flex items-center gap-1 ${activeTab === 'users' ? 'bg-accent text-accent-foreground' : 'text-white hover:text-accent'}`}><Users size={12} /> Members</button>
                <button onClick={() => setActiveTab('content')} className={`shrink-0 min-h-10 md:min-h-9 text-xs px-3 py-1.5 rounded-md font-heading font-semibold transition-colors flex items-center gap-1 ${activeTab === 'content' ? 'bg-accent text-accent-foreground' : 'text-white hover:text-accent'}`}><Shield size={12} /> Content</button>
                <button onClick={() => setActiveTab('platform')} className={`shrink-0 min-h-10 md:min-h-9 text-xs px-3 py-1.5 rounded-md font-heading font-semibold ${activeTab === 'platform' ? 'bg-accent text-accent-foreground' : 'text-white hover:text-accent'}`}>Platform</button>
              </div>
            )}
            {!isAdmin&&<div className="flex gap-1 order-last w-full md:order-none md:w-auto" aria-label="Participant sections"><button onClick={()=>setActiveTab('overview')} className={'min-h-10 px-3 text-sm rounded-md '+(activeTab==='overview'?'bg-accent text-accent-foreground':'text-white')}>Overview</button><button onClick={()=>setActiveTab('learning')} className={'min-h-10 px-3 text-sm rounded-md '+(activeTab==='learning'?'bg-accent text-accent-foreground':'text-white')}>My learning</button></div>}
            <span className="text-xs sm:text-sm font-body text-white truncate max-w-[35vw] sm:max-w-[13rem] ml-auto md:ml-0">{isAdmin ? "Administrator" : profile?.full_name}</span>
            {tier && <span className="text-xs px-2 py-0.5 rounded-full font-heading" style={{ backgroundColor: `${tier.color}30`, color: "#F8FAFC" }}>{tier.label}</span>}
            <button onClick={signOut} aria-label="Sign out" title="Sign out" className="inline-flex items-center justify-center min-w-10 min-h-10 text-white hover:text-accent transition-colors"><LogOut size={18} /></button>
          </div>
        </div>
      </nav>

      <div className="w-full max-w-screen-2xl mx-auto px-3 sm:px-4 py-4 space-y-3">
        <AnimatePresence>
          {pendingAssessment && !user && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Alert className="relative border-yellow-500/30 bg-yellow-500/10 text-foreground">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <AlertTitle className="text-yellow-600 dark:text-yellow-400">Pending Assessment</AlertTitle>
                <AlertDescription className="text-muted-foreground">
                  You have an assessment ready to save. Log in to keep it on your dashboard.
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
          {showSavedConfirmation && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Alert className="relative border-green-500/30 bg-green-500/10 text-foreground">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <AlertTitle className="text-green-600 dark:text-green-400">Assessment Saved</AlertTitle>
                <AlertDescription className="text-muted-foreground">
                  Your assessment has been saved successfully and is now visible on your dashboard.
                </AlertDescription>
                <button
                  onClick={() => setShowSavedConfirmation(false)}
                  className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Dismiss"
                >
                  <X size={16} />
                </button>
              </Alert>
            </motion.div>
          )}
          {showFlushError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Alert className="relative border-red-500/30 bg-red-500/10 text-foreground">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <AlertTitle className="text-red-600 dark:text-red-400">Save Failed</AlertTitle>
                <AlertDescription className="text-muted-foreground">
                  We couldn't save your pending assessment. It is still stored locally — try refreshing the page or re-taking the assessment.
                </AlertDescription>
                <button
                  onClick={() => setShowFlushError(false)}
                  className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Dismiss"
                >
                  <X size={16} />
                </button>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'learning' && !isAdmin ? (
          <div className="space-y-3"><Link to="/labs" className="inline-flex min-h-11 items-center px-3 rounded-md border bg-card font-semibold text-sm text-primary hover:bg-muted">Explore virtual learning laboratories</Link><DigitalSkillsWorkspace /></div>
        ) : activeTab === 'platform' && isAdmin ? (
          <PlatformManager />
        ) : activeTab === 'content' && isAdmin ? (
          <ContentManager />
        ) : activeTab === 'users' && isAdmin ? (
          <UserManager />
        ) : (
        <div className="grid lg:grid-cols-[220px_minmax(0,1fr)] gap-3 sm:gap-4">
          {/* Sidebar */}
          <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="braf-card p-4 h-fit min-w-0">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center font-heading font-bold text-accent text-2xl">{initials}</div>
              <h2 className="mt-3 font-heading font-bold text-foreground">{profile?.full_name}</h2>
              {tier && <span className="mt-1 shrink-0 min-h-10 md:min-h-9 text-xs px-3 py-1.5 rounded-md font-heading" style={{ backgroundColor: `${tier.color}20`, color: tier.color }}>{tier.label}</span>}
              {profile?.location && <p className="text-xs text-muted-foreground mt-2">{profile.location}</p>}
              {profile?.talent_category && <p className="text-xs text-muted-foreground">{profile.talent_category}</p>}
              <button onClick={() => setShowModal(true)} className="btn-accent text-sm mt-4 w-full flex items-center justify-center gap-2">
                <RefreshCw size={14} /> Re-take Assessment
              </button>
            </div>
          </motion.aside>

          {/* Main content */}
          <div className="space-y-3 min-w-0">
            {!latest ? (
              <div className="braf-card p-4 sm:p-5 text-center">
                <p className="text-muted-foreground font-body">No assessment taken yet.</p>
                <button onClick={() => setShowModal(true)} className="btn-accent mt-4">Take Your First Assessment</button>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-3">
                  {/* TIS Score */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="braf-card p-3 sm:p-4 min-w-0 flex flex-col items-center">
                    <div className="w-32 h-32 relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" data={[{ value: latest.tis_score, fill: tier!.color }]} startAngle={90} endAngle={-270}>
                          <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'hsl(var(--border))' }} />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-heading font-bold text-foreground">{Math.round(latest.tis_score)}</span>
                        <span className="text-xs text-muted-foreground">TIS Score</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Last assessed: {new Date(latest.created_at).toLocaleDateString()}</p>
                  </motion.div>

                  {/* Dimension Breakdown */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="braf-card p-3 sm:p-4 min-w-0">
                    <h3 className="font-heading font-semibold text-foreground mb-3">Dimension Breakdown</h3>
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={dimData}>
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {dimData.map((_, i) => <Cell key={i} fill={barColors[i]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </motion.div>
                </div>

                {/* Roadmap */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="braf-card p-3 sm:p-4 min-w-0">
                  <h3 className="font-heading font-semibold text-foreground mb-3">Progress Roadmap</h3>
                  <div className="flex items-center gap-4">
                    {['Onboarded', 'In Training', 'Deployed'].map((s, i) => (
                      <div key={s} className="flex-1 flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-heading font-bold ${i + 1 <= stage ? 'bg-accent text-accent-foreground' : 'bg-border text-muted-foreground'}`}>
                          {i + 1}
                        </div>
                        <span className="text-xs text-muted-foreground mt-2">{s}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Recommendations */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="braf-card p-3 sm:p-4 min-w-0">
                  <h3 className="font-heading font-semibold text-foreground mb-3">Recommendations</h3>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {recommendations.map(r => (
                      <div key={r} className="bg-background rounded-lg p-3 text-center border border-border">
                        <p className="text-sm font-heading font-semibold text-accent">{r}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Assessment History */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="braf-card p-3 sm:p-4 min-w-0 overflow-x-auto">
                  <h3 className="font-heading font-semibold text-foreground mb-3">Assessment History</h3>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="pb-2 font-heading">Date</th>
                        <th className="pb-2 font-heading">TIS Score</th>
                        <th className="pb-2 font-heading">Tier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assessments.map(a => {
                        const t = getTier(a.tis_score);
                        return (
                          <tr key={a.id} className="border-b border-border/50">
                            <td className="py-2 font-body">{new Date(a.created_at).toLocaleDateString()}</td>
                            <td className="py-2 font-heading font-bold">{Math.round(a.tis_score)}</td>
                            <td className="py-2"><span className="text-xs px-2 py-0.5 rounded-full font-heading" style={{ backgroundColor: `${t.color}20`, color: t.color }}>{t.label}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </motion.div>
              </>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Re-take modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-xl p-3 sm:p-4 max-w-xl w-full max-h-[90dvh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-heading font-bold text-lg text-foreground">Re-take Assessment</h2>
              <button onClick={() => setShowModal(false)} aria-label="Close assessment" className="inline-flex items-center justify-center min-h-10 min-w-10 text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <AssessmentTool showSaveCTA={true} onSave={handleRetake} />
          </motion.div>
        </div>
      )}
    </div>
  );
}
