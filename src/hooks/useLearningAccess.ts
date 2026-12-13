import {isTalentCategory,resolveProgramCategory} from '@/lib/programLinks';
import {useQuery} from '@tanstack/react-query';
import {useAuth} from '@/hooks/useAuth';
import {useAdmin} from '@/hooks/useAdmin';
import {supabase} from '@/integrations/supabase/client';
export const enrollmentKey=['braf-learning-access'] as const;
export function useLearningAccess(category:string){
 const talent=isTalentCategory(resolveProgramCategory(category));
 const {user,loading:authLoading}=useAuth();
 const {isAdmin,loading:adminLoading}=useAdmin();
 const query=useQuery({queryKey:[...enrollmentKey,user?.id,category],enabled:!talent&&!!user?.id&&!adminLoading&&!isAdmin,queryFn:async()=>{
  const [profile,enrollment]=await Promise.all([
   supabase.from('profiles').select('status').eq('user_id',user!.id).maybeSingle(),
   supabase.from('training_enrollments').select('status,fee_rwf,payment_instructions,payment_verified_at').eq('user_id',user!.id).eq('category',category).maybeSingle()
  ]);
  if(profile.error||enrollment.error)throw profile.error??enrollment.error;
  return {profile:profile.data?.status??'pending',enrollment:enrollment.data?.status??null,terms:enrollment.data??null};
 },staleTime:0,gcTime:0,retry:false,refetchOnMount:'always',refetchOnWindowFocus:true,refetchInterval:60000});
 const loading=authLoading||adminLoading||!talent&&!!user&&!isAdmin&&(query.isLoading||!query.isFetchedAfterMount&&query.isFetching);
 const error=!!user&&!isAdmin&&query.isError;
 const allowed=!talent&&!!user&&!loading&&!error&&(isAdmin||(query.data?.enrollment==='approved'&&(query.data?.profile==='approved'||(query.data?.profile==='pending'&&query.data?.terms?.fee_rwf===0))));
 return {user,isAdmin,loading,error,allowed,profile:query.data?.profile,enrollment:query.data?.enrollment,terms:query.data?.terms,refetch:query.refetch};
}
