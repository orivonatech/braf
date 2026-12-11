import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'users' | 'platform'>('overview');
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
    if (!user) return;
    let cancelled = false;
    setLoading(true);
    setProfile(null);
    setAssessments([]);
    const fetchData = async () => {
      // Flush any assessment captured pre-signup
      let justFlushed = false;
      try {
        const pending = JSON.parse(localStorage.getItem('braf_assessment') || 'null');
        if (pending?.userId === user.id && pending.id) {
          const { error } = await supabase.from('assessments').insert({
            id: pending.id,
            user_id: user.id,
            potential_score: pending.potential,
            skill_score: pending.skill,
            consistency_score: pending.consistency,
            market_value_score: pending.marketValue,
          });
          // A repeated insert can happen after a refresh or a lost response.
          // Only consider it successful if this exact record belongs to this user.
          const alreadySaved = error?.code === '23505'
            ? await supabase.from('assessments').select('id').eq('id', pending.id).eq('user_id', user.id).maybeSingle()
            : null;
          if (cancelled) return;
          if (error && !alreadySaved?.data) {
            console.error('Flush assessment error:', error);
            setShowFlushError(true);
          } else {
            const current = JSON.parse(localStorage.getItem('braf_assessment') || 'null');
            if (current?.id === pending.id && current?.userId === user.id) {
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
        supabase.from('profiles').select('full_name, location, talent_category, status').eq('user_id', user.id).single(),
        supabase.from('assessments').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      ]);
      if (cancelled) return;
      if (profileRes.data) setProfile(profileRes.data);
      if (assessRes.data) setAssessments(assessRes.data);
      if (justFlushed) setShowSavedConfirmation(true);
      setLoading(false);
    };
    fetchData();
    return () => { cancelled = true; };
  }, [user]);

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
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="braf-card p-8 max-w-md w-full text-center">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${rejected ? 'bg-destructive/10' : 'bg-yellow-500/15'}`}>
            {rejected ? <AlertCircle className="text-destructive" /> : <Clock className="text-yellow-500" />}
          </div>
          <h1 className="font-heading font-bold text-xl text-foreground mt-4">
            {rejected ? 'Registration Not Approved' : 'Awaiting Approval'}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            {rejected
              ? 'Your registration was not approved. Please contact the BRAF team if you believe this is a mistake.'
              : `Thanks for registering${profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}! An administrator needs to approve your account before you can access your dashboard. You'll be able to sign in once approved.`}
          </p>
          <button onClick={signOut} className="btn-accent mt-6 w-full flex items-center justify-center gap-2">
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
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <nav className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3">
          <span className="font-heading font-bold text-foreground"><span className="text-accent">B</span>RAF Ltd</span>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <div className="flex flex-wrap gap-1">
                <button onClick={() => setActiveTab('overview')} className={`text-xs px-3 py-1 rounded-full font-heading font-semibold transition-colors ${activeTab === 'overview' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Overview</button>
                <button onClick={() => setActiveTab('users')} className={`text-xs px-3 py-1 rounded-full font-heading font-semibold transition-colors flex items-center gap-1 ${activeTab === 'users' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'}`}><Users size={12} /> Members</button>
                <button onClick={() => setActiveTab('content')} className={`text-xs px-3 py-1 rounded-full font-heading font-semibold transition-colors flex items-center gap-1 ${activeTab === 'content' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'}`}><Shield size={12} /> Content</button>
                <button onClick={() => setActiveTab('platform')} className={`text-xs px-3 py-1 rounded-full font-heading font-semibold ${activeTab === 'platform' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Platform</button>
              </div>
            )}
            <span className="text-sm font-body text-foreground">{profile?.full_name}</span>
            {tier && <span className="text-xs px-2 py-0.5 rounded-full font-heading" style={{ backgroundColor: `${tier.color}20`, color: tier.color }}>{tier.label}</span>}
            <button onClick={signOut} className="text-muted-foreground hover:text-foreground transition-colors"><LogOut size={18} /></button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 space-y-4">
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

        {activeTab === 'platform' && isAdmin ? (
          <PlatformManager />
        ) : activeTab === 'content' && isAdmin ? (
          <ContentManager />
        ) : activeTab === 'users' && isAdmin ? (
          <UserManager />
        ) : (
        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          {/* Sidebar */}
          <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="braf-card p-6 h-fit">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center font-heading font-bold text-accent text-2xl">{initials}</div>
              <h2 className="mt-3 font-heading font-bold text-foreground">{profile?.full_name}</h2>
              {tier && <span className="mt-1 text-xs px-3 py-1 rounded-full font-heading" style={{ backgroundColor: `${tier.color}20`, color: tier.color }}>{tier.label}</span>}
              {profile?.location && <p className="text-xs text-muted-foreground mt-2">{profile.location}</p>}
              {profile?.talent_category && <p className="text-xs text-muted-foreground">{profile.talent_category}</p>}
              <button onClick={() => setShowModal(true)} className="btn-accent text-sm mt-4 w-full flex items-center justify-center gap-2">
                <RefreshCw size={14} /> Re-take Assessment
              </button>
            </div>
          </motion.aside>

          {/* Main content */}
          <div className="space-y-6">
            {!latest ? (
              <div className="braf-card p-8 text-center">
                <p className="text-muted-foreground font-body">No assessment taken yet.</p>
                <button onClick={() => setShowModal(true)} className="btn-accent mt-4">Take Your First Assessment</button>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-6">
                  {/* TIS Score */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="braf-card p-6 flex flex-col items-center">
                    <div className="w-40 h-40 relative">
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
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="braf-card p-6">
                    <h3 className="font-heading font-semibold text-foreground mb-4">Dimension Breakdown</h3>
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
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="braf-card p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Progress Roadmap</h3>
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
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="braf-card p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Recommendations</h3>
                  <div className="grid sm:grid-cols-3 gap-4">
                    {recommendations.map(r => (
                      <div key={r} className="bg-background rounded-xl p-4 text-center border border-border">
                        <p className="text-sm font-heading font-semibold text-accent">{r}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Assessment History */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="braf-card p-6 overflow-x-auto">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Assessment History</h3>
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
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-heading font-bold text-lg text-foreground">Re-take Assessment</h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <AssessmentTool showSaveCTA={true} onSave={handleRetake} />
          </motion.div>
        </div>
      )}
    </div>
  );
}
