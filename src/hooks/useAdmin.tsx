import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export function useAdmin() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [result, setResult] = useState<{ userId: string | null; isAdmin: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!userId) return;
    const check = async () => {
      try {
        const { data, error } = await supabase.from('user_roles').select('role')
          .eq('user_id', userId).eq('role', 'admin').maybeSingle();
        if (!cancelled) setResult({ userId, isAdmin: !error && !!data });
      } catch {
        if (!cancelled) setResult({ userId, isAdmin: false });
      }
    };
    void check();
    return () => { cancelled = true; };
  }, [userId]);

  return {
    isAdmin: !!userId && result?.userId === userId && result.isAdmin,
    loading: !!userId && result?.userId !== userId,
  };
}
