import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { articleRange,categoryValues,titleSearchPattern } from '@/lib/articleCatalog';
export function useArticleCatalog(category:string,search:string,sort:'newest'|'oldest',page:number){
  return useQuery({
    queryKey:['braf-article-catalog',category,search,sort,page],
    queryFn:async()=>{
      const [from,to]=articleRange(page);
      let request=supabase.from('program_content').select('id,title,description,program_category,file_url,file_type,thumbnail_url,tags,publish_date,additional_images',{count:'exact'}).eq('published',true);
      const categories=categoryValues(category);
      if(categories.length)request=request.in('program_category',categories);
      if(search.trim())request=request.ilike('title',titleSearchPattern(search));
      const {data,error,count}=await request.order('publish_date',{ascending:sort==='oldest',nullsFirst:false}).order('id',{ascending:sort==='oldest'}).range(from,to);
      if(error)throw error;
      return {items:data??[],count:count??0};
    },
    staleTime:0,
    retry:false,
  });
}
