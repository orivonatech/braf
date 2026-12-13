import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {courseAvailable} from '@/lib/enrollmentPricing';
import {modulesKey} from './useTrainingModules';
export function useCourseAvailability(category:string){
 const query=useQuery({queryKey:[...modulesKey,'availability',category],enabled:category==='Website Development',queryFn:async()=>{const {data,error}=await supabase.from('training_module_catalog').select('category').eq('category',category);if(error)throw error;return data??[];},retry:false,staleTime:0});
 return {available:courseAvailable(category,query.data),loading:category==='Website Development'&&query.isLoading,error:query.isError,refetch:query.refetch};
}
