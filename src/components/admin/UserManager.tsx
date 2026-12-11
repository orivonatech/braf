import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { Check, X, Clock, UserCheck, RotateCcw, Loader2 } from 'lucide-react';

interface ProfileRow {
  id: string;
  user_id: string;
  full_name: string;
  location: string | null;
  talent_category: string | null;
  phone: string | null;
  status: string;
  created_at: string;
  approved_at: string | null;
}

export default function UserManager() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, user_id, full_name, location, talent_category, phone, status, created_at, approved_at')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Load profiles error:', error);
      setError('Could not load members.');
    } else {
      setProfiles((data as ProfileRow[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (row: ProfileRow, status: 'approved' | 'rejected' | 'pending') => {
    setBusyId(row.id);
    setError('');
    const { error } = await supabase
      .from('profiles')
      .update({
        status,
        approved_at: status === 'approved' ? new Date().toISOString() : null,
        approved_by: status === 'approved' ? user?.id ?? null : null,
      })
      .eq('id', row.id);
    if (error) {
      console.error('Update status error:', error);
      setError('Could not update this member. Try again.');
    } else {
      setProfiles(prev => prev.map(p => (p.id === row.id ? { ...p, status } : p)));
    }
    setBusyId(null);
  };

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-accent" /></div>;
  }

  const pending = profiles.filter(p => p.status === 'pending');
  const approved = profiles.filter(p => p.status === 'approved');
  const rejected = profiles.filter(p => p.status === 'rejected');

  const Row = ({ p, actions }: { p: ProfileRow; actions: React.ReactNode }) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-background border border-border rounded-lg px-3 py-2">
      <div className="min-w-0">
        <p className="font-heading font-semibold text-foreground truncate">{p.full_name || 'Unnamed'}</p>
        <p className="text-xs text-muted-foreground break-words">
          {[p.talent_category, p.location, p.phone].filter(Boolean).join(' · ') || '—'}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Joined {new Date(p.created_at).toLocaleDateString()}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
    </div>
  );

  const ActionBtn = ({ onClick, disabled, className, children }: { onClick: () => void; disabled: boolean; className: string; children: React.ReactNode }) => (
    <button onClick={onClick} disabled={disabled} className={`text-xs px-3 min-h-10 sm:min-h-9 rounded-md font-heading font-semibold flex items-center gap-1 disabled:opacity-50 transition-colors ${className}`}>
      {disabled ? <Loader2 size={12} className="animate-spin" /> : children}
    </button>
  );

  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-heading font-bold text-lg text-foreground">Member Management</h2>
        <p className="text-sm text-muted-foreground">Approve pending registrations and manage approved members.</p>
      </div>

      {error && <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3">{error}</div>}

      {/* Pending */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="braf-card p-3 sm:p-4">
        <h3 className="font-heading font-semibold text-foreground mb-2 flex items-center gap-2">
          <Clock size={16} className="text-yellow-500" /> Pending Approval
          <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-600 dark:text-yellow-400">{pending.length}</span>
        </h3>
        {pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending registrations.</p>
        ) : (
          <div className="space-y-2">
            {pending.map(p => (
              <Row key={p.id} p={p} actions={
                <>
                  <ActionBtn onClick={() => setStatus(p, 'approved')} disabled={busyId === p.id} className="bg-green-500/15 text-green-600 dark:text-green-400 hover:bg-green-500/25">
                    <Check size={12} /> Approve
                  </ActionBtn>
                  <ActionBtn onClick={() => setStatus(p, 'rejected')} disabled={busyId === p.id} className="bg-destructive/10 text-destructive hover:bg-destructive/20">
                    <X size={12} /> Reject
                  </ActionBtn>
                </>
              } />
            ))}
          </div>
        )}
      </motion.section>

      {/* Approved */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="braf-card p-3 sm:p-4">
        <h3 className="font-heading font-semibold text-foreground mb-2 flex items-center gap-2">
          <UserCheck size={16} className="text-green-500" /> Approved Members
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-600 dark:text-green-400">{approved.length}</span>
        </h3>
        {approved.length === 0 ? (
          <p className="text-sm text-muted-foreground">No approved members yet.</p>
        ) : (
          <div className="space-y-2">
            {approved.map(p => (
              <Row key={p.id} p={p} actions={
                <ActionBtn onClick={() => setStatus(p, 'pending')} disabled={busyId === p.id} className="bg-muted text-muted-foreground hover:text-foreground">
                  <RotateCcw size={12} /> Revoke
                </ActionBtn>
              } />
            ))}
          </div>
        )}
      </motion.section>

      {/* Rejected */}
      {rejected.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="braf-card p-3 sm:p-4">
          <h3 className="font-heading font-semibold text-foreground mb-2 flex items-center gap-2">
            <X size={16} className="text-destructive" /> Rejected
            <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">{rejected.length}</span>
          </h3>
          <div className="space-y-2">
            {rejected.map(p => (
              <Row key={p.id} p={p} actions={
                <ActionBtn onClick={() => setStatus(p, 'approved')} disabled={busyId === p.id} className="bg-green-500/15 text-green-600 dark:text-green-400 hover:bg-green-500/25">
                  <Check size={12} /> Approve
                </ActionBtn>
              } />
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
