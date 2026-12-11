import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export type SiteFields = Pick<Tables<'site_settings'>, 'hero_title' | 'hero_description' | 'contact_location' | 'contact_email' | 'contact_phone'>;
export const defaultSiteSettings: SiteFields = {
  hero_title: 'Discover and Develop Youth Talent Early',
  hero_description: 'BRAF Ltd identifies, measures, and transforms raw potential into real-world skills and income opportunities.',
  contact_location: 'Kigali, Rwanda',
  contact_email: 'info@brafltd.rw',
  contact_phone: '+250 787 390 252',
};
export const SITE_FIELDS = 'hero_title,hero_description,contact_location,contact_email,contact_phone' as const;
export const siteQueryKey = ['braf-site-settings'] as const;
export function useSiteSettings() {
  return useQuery({
    queryKey: siteQueryKey,
    queryFn: async (): Promise<SiteFields> => {
      const { data, error } = await supabase.from('site_settings').select(SITE_FIELDS).eq('id',1).single();
      if (error || !data) throw new Error('Unable to load website settings');
      return data;
    },
    staleTime: 60000,
    retry: false,
  });
}
