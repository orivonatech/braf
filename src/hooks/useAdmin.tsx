import {useQuery} from '@tanstack/react-query';
import {useAuth} from '@/hooks/useAuth';
import {supabase} from '@/integrations/supabase/client';
export function useAdmin(){
 const {user}=useAuth(),userId=user?.id??null;
 const role=useQuery({queryKey:['braf-admin-role',userId],enabled:!!userId,staleTime:30_000,gcTime:0,retry:false,queryFn:async({signal})=>{
 const {data,error}=await supabase.from('user_roles').select('role').eq('user_id',userId!).eq('role','admin').abortSignal(signal).maybeSingle();
 if(error)throw error;
 return !!data;
 }});
 return {isAdmin:!!userId&&role.isSuccess&&!role.isError&&role.data===true,loading:!!userId&&role.isPending};
}
