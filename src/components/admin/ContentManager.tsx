import { useState, useEffect, useRef } from 'react';
import {optimizeArticlePhoto} from '@/lib/optimizeArticlePhoto';
import ArticleEditor from '@/components/admin/ArticleEditor';
import { supabase } from '@/integrations/supabase/client';
import {useQueryClient} from '@tanstack/react-query';
import {categoryValues} from '@/lib/articleCatalog';
import { useAuth } from '@/hooks/useAuth';
import { Pencil, Upload, ChevronUp, ChevronDown, Trash2, Eye, EyeOff, Plus, X, Film, Image, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import { CONTENT_CATEGORIES, resolveContentCategory, STEM_PROJECT_CATEGORY, ACHIEVEMENTS_CATEGORY, HOLIDAY_CAMP_CATEGORY } from '@/lib/programLinks';
import { useProgramSettings } from '@/hooks/useProgramSettings';
const FILE_TYPES = ['video', 'image', 'gif', 'sticker'] as const;

type ProgramCategory = typeof CONTENT_CATEGORIES[number];
type FileType = typeof FILE_TYPES[number];

interface ContentItem {
  id: string;
  title: string;
  description: string | null;
  program_category: string;
  file_url: string;
  additional_images: string[];
  file_type: string;
  thumbnail_url: string | null;
  tags: string[] | null;
  publish_date: string | null;
  published: boolean | null;
  created_at: string;
}

const fileTypeIcons: Record<FileType, React.ElementType> = {
  video: Film,
  image: Image,
  gif: Sparkles,
  sticker: Sparkles,
};

function LocalPhoto({file}:{file:File}){const [url,setUrl]=useState('');useEffect(()=>{const next=URL.createObjectURL(file);setUrl(next);return()=>URL.revokeObjectURL(next);},[file]);return url?<img src={url} alt={file.name} className="w-16 h-12 rounded object-contain"/>:null;}

export default function ContentManager() {
  const { user } = useAuth();
  const queryClient=useQueryClient();
  const settings=useProgramSettings();
  const contentName=(category:string)=>category===STEM_PROJECT_CATEGORY?'STEM projects':category===ACHIEVEMENTS_CATEGORY||category===HOLIDAY_CAMP_CATEGORY?category:settings.name(category);
  const [editing,setEditing]=useState<ContentItem|null>(null);
  const saveLock=useRef(false);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [page,setPage]=useState(0),[total,setTotal]=useState(0),[listError,setListError]=useState(false),[revision,setRevision]=useState(0);
  const pageSize=12;
  const [uploading, setUploading] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProgramCategory>('Digital Skills');
  const [fileType, setFileType] = useState<FileType>('image');
  const [tags, setTags] = useState('');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 16));
  const submitMode=useRef(false);
  const [recovery,setRecovery]=useState(false);
  const draftKey=user?.id?'braf-article-draft-'+user.id:'';
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [savedImages,setSavedImages]=useState<string[]>([]);
  const [newImages,setNewImages]=useState<File[]>([]);
  const [progress,setProgress]=useState('');
  const uploadedImages=useRef(new Map<File,string>());
  const galleryLimit=19;
  useEffect(()=>{if(!draftKey)return;try{setRecovery(!!localStorage.getItem(draftKey));}catch{setRecovery(false);}},[draftKey]);
  useEffect(()=>{if(!showForm||!draftKey)return;try{localStorage.setItem(draftKey,JSON.stringify({title,description,category,fileType,tags,publishDate,editingId:editing?.id,savedImages}));}catch{/* storage unavailable */}},[showForm,draftKey,title,description,category,fileType,tags,publishDate,editing,savedImages]);
  useEffect(()=>{if(!showForm)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[showForm]);
  const restore=async()=>{try{const d=JSON.parse(localStorage.getItem(draftKey)??'null');if(!d)return;const item=d.editingId?(await supabase.from('program_content').select('*').eq('id',d.editingId).maybeSingle()).data:null;if(d.editingId&&!item){toast.error('The original article is unavailable.');return;}setEditing(item??null);setTitle(d.title??'');setDescription(d.description??'');setCategory(resolveContentCategory(d.category)==='all'?'Digital Skills':resolveContentCategory(d.category) as ProgramCategory);setFileType(FILE_TYPES.includes(d.fileType)?d.fileType:'image');setTags(d.tags??'');setPublishDate(d.publishDate??new Date().toISOString().slice(0,16));setSavedImages(Array.isArray(d.savedImages)?d.savedImages:[]);setShowForm(true);setRecovery(false);toast.info('Text recovered. Please select any new photographs again.');}catch{toast.error('Unable to recover draft.');}};
  const move=<T,>(items:T[],index:number,offset:number)=>{const next=[...items],target=index+offset;if(target<0||target>=next.length)return items;[next[index],next[target]]=[next[target],next[index]];return next;};
  const addImages=(files:File[])=>{
    const allowed=['image/jpeg','image/png','image/webp','image/gif','image/avif'];
    if(files.some(f=>!allowed.includes(f.type)||f.size>100*1024*1024)){toast.error('Choose JPG, PNG, WebP, GIF or AVIF images, up to 100 MB each.');return;}
    const next=[...newImages];
    for(const file of files){if(!next.some(f=>f.name===file.name&&f.size===file.size&&f.lastModified===file.lastModified))next.push(file);}
    if(savedImages.length+next.length>galleryLimit){toast.error('Choose up to 19 additional images per article.');return;}
    setNewImages(next);
  };

  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);setListError(false);
    const categories=categoryValues(filter);
    let request=supabase.from('program_content').select('*',{count:'exact'});
    if(filter!=='all')request=request.in('program_category',categories.length?categories:[filter]);
    void request.order('created_at',{ascending:false}).order('id',{ascending:false}).range(page*pageSize,(page+1)*pageSize-1).abortSignal(controller.signal).then(({data,error,count})=>{
      if(controller.signal.aborted)return;
      if(error){setListError(true);setContent([]);}else{setContent(data??[]);setTotal(count??0);if(page>0&&page*pageSize>=(count??0))setPage(Math.max(0,Math.ceil((count??0)/pageSize)-1));}
      setLoading(false);
    });
    return()=>controller.abort();
  },[filter,page,revision]);
  const fetchContent=()=>{setRevision(v=>v+1);void queryClient.invalidateQueries({queryKey:['braf-article-catalog']});};

  const uploadFile = async (f: File, folder: string): Promise<string | null> => {
    const upload=await optimizeArticlePhoto(f);
    const ext = upload.name.split('.').pop();
    const path = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('program-media').upload(path, upload,{cacheControl:'31536000',contentType:upload.type||undefined});
    if (error) {
      toast.error('Unable to upload this file. Please try again.');
      return null;
    }
    const { data } = supabase.storage.from('program-media').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!file && !editing) || !user || saveLock.current) return;
    const published=submitMode.current;
    if(!title.trim()){toast.error('Enter a content title.');return;}
    if(editing && fileType!==editing.file_type && !file){toast.error('Select a new file when changing file type.');return;}
    saveLock.current=true;

    setUploading(true);
    try {
      const fileUrl = file ? await uploadFile(file, fileType === 'video' ? 'videos' : 'images') : editing?.file_url;
      if (!fileUrl) return;

      let thumbnailUrl: string | null = editing?.thumbnail_url ?? null;
      if (thumbnail) {
        thumbnailUrl = await uploadFile(thumbnail, 'thumbnails');
        if(!thumbnailUrl)return;
      }

      const additional_images=[...savedImages];
      for(let i=0;i<newImages.length;i++){
        setProgress('Uploading image '+(i+1)+' of '+newImages.length);
        const image=newImages[i];
        let url=uploadedImages.current.get(image);
        if(!url){url=(await uploadFile(image,'images'))??undefined;if(!url)return;uploadedImages.current.set(image,url);}
        additional_images.push(url);
      }
      const tagsArray = tags.split(',').map(t => t.trim()).filter(Boolean);

      const values={
        title:title.trim(),
        description: description || null,
        program_category: category,
        file_url: fileUrl,
        additional_images,
        file_type: fileType,
        thumbnail_url: thumbnailUrl,
        tags: tagsArray,
        publish_date: publishDate,
        published,
      };
      const {data,error}=editing?await supabase.from('program_content').update(values).eq('id',editing.id).select('*').single():await supabase.from('program_content').insert({...values,created_by:user.id}).select('*').single();

      if (error || !data) {
        toast.error('Unable to save content. Please try again.');
      } else {
        toast.success(published ? 'Content published successfully.' : 'Draft saved. Publish it to make it visible on the website.');
        fetchContent();
        resetForm();
      }
    } catch {
      toast.error('Unable to save content. Your changes have been kept.');
    } finally {
      saveLock.current=false;
      setProgress('');
      setUploading(false);
    }
  };

  const resetForm = () => {
    setEditing(null);
    setSavedImages([]);setNewImages([]);uploadedImages.current.clear();
    setTitle('');
    setDescription('');
    setCategory('Digital Skills');
    setFileType('image');
    setTags('');
    setPublishDate(new Date().toISOString().slice(0, 16));
    submitMode.current=false;
    setFile(null);
    setThumbnail(null);
    setShowForm(false);try{if(draftKey)localStorage.removeItem(draftKey);}catch{/* storage unavailable */}setRecovery(false);
  };

  const togglePublish = async (id: string, current: boolean) => {
    const {data,error} = await supabase.from('program_content').update({ published: !current }).eq('id', id).select('id,published').single();
    if (error || !data) {
      toast.error('Unable to update publication status. Please try again.');
    } else {
      setContent(prev=>prev.map(item=>item.id===id?{...item,published:data.published}:item));fetchContent();
      toast.success(data.published?'Published on the website.':'Unpublished. Content is now a draft.');
    }
  };

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this content?')) return;
    const { error } = await supabase.from('program_content').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete');
    } else {
      toast.success('Deleted');
      fetchContent();
    }
  };

  const startEdit=(item:ContentItem)=>{
    setEditing(item);setSavedImages(item.additional_images??[]);setNewImages([]);uploadedImages.current.clear();setTitle(item.title);setDescription(item.description??'');
    const cat=resolveContentCategory(item.program_category);
    setCategory(cat==='all'?'Digital Skills':cat);
    setFileType(item.file_type as FileType);setTags((item.tags??[]).join(', '));
    setPublishDate((item.publish_date??new Date().toISOString()).slice(0,16));
    submitMode.current=!!item.published;setFile(null);setThumbnail(null);setShowForm(true);
  };
  const filtered=content;

  const acceptTypes = fileType === 'video'
    ? 'video/mp4'
    : 'image/jpeg,image/png,image/gif,image/webp,image/bmp,image/tiff,image/avif,image/heic,image/heif';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-heading font-bold text-foreground text-lg">Articles & media</h3>
        <button disabled={uploading||(!showForm&&recovery)} onClick={() => showForm?(window.confirm('Discard unsaved changes?')&&resetForm()):setShowForm(true)} className="btn-accent text-sm flex items-center gap-2">
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? 'Cancel' : 'Add Content'}
        </button>
      </div>

      {recovery&&!showForm&&<div className="rounded-lg border p-3 flex items-center justify-between gap-2 text-sm"><span>Recover your unsaved article text</span><button type="button" className="btn-accent" onClick={restore}>Recover draft</button></div>}
      {/* Add Form */}
      {showForm && (
        <form key={editing?.id??"new"} onSubmit={handleSubmit} className="braf-card p-3 sm:p-4 space-y-3">
          <h4 className="font-semibold">{editing?"Edit content":"Add content"}</h4>
          <fieldset disabled={uploading} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Title *</label>
              <input aria-label="Article title" type="text" required value={title} onChange={e => setTitle(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
            </div>
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Content category *</label>
              <select aria-label="Content category" value={category} onChange={e => setCategory(e.target.value as ProgramCategory)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                {CONTENT_CATEGORIES.map(c => <option key={c} value={c}>{contentName(c)}</option>)}
              </select>
            </div>
          </div>

          <ArticleEditor value={description} onChange={setDescription} title={title} images={savedImages} community={category===ACHIEVEMENTS_CATEGORY||category===HOLIDAY_CAMP_CATEGORY}/>
          {(category===ACHIEVEMENTS_CATEGORY||category===HOLIDAY_CAMP_CATEGORY)&&<p className="text-xs text-muted-foreground italic">Community articles display in full with automatic typography and a photo gallery. Use Heading for section titles and upload the main photograph and additional images below.</p>}

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">File Type *</label>
              <select value={fileType} onChange={e => setFileType(e.target.value as FileType)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                {FILE_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Tags (comma-separated)</label>
              <input type="text" value={tags} onChange={e => setTags(e.target.value)} placeholder="e.g. beginner, python, web"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">{editing?'Replace main photograph or video (optional)':'Main photograph or video *'}</label>
              <input aria-label="Main photograph or video" type="file" required={!editing || fileType!==editing.file_type} accept={acceptTypes} onChange={e => setFile(e.target.files?.[0] || null)}
                className="w-full min-w-0 text-sm text-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-sm file:text-accent file:font-semibold" />
            </div>
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Thumbnail</label>
              <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files?.[0] || null)}
                className="w-full min-w-0 text-sm text-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-sm file:text-accent file:font-semibold" />
            </div>
          </div>

          {file&&fileType!=='video'&&<LocalPhoto file={file}/>}
          <section className="rounded-lg border border-border p-3 space-y-3">
            <div><h4 className="font-heading font-semibold text-sm">Additional images ({savedImages.length+newImages.length}/{galleryLimit})</h4>
            <p className="text-xs text-muted-foreground mt-1">Add several images at once. Your main file remains the article cover. Images appear in the order shown.</p></div>
            <input type="file" multiple aria-label="Add multiple article images" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={e=>{addImages(Array.from(e.target.files??[]));e.target.value='';}} className="w-full min-w-0 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-accent/20 file:px-3 file:py-2 file:font-semibold"/>
            {!!savedImages.length&&<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">{savedImages.map((url,i)=><div key={url+i} className="relative rounded-md border border-border overflow-hidden"><img src={url} alt={'Saved image '+(i+1)} className="aspect-video w-full object-cover"/><button type="button" aria-label={'Remove saved image '+(i+1)} title="Remove image" onClick={()=>setSavedImages(prev=>prev.filter((_,j)=>j!==i))} className="absolute top-1 right-1 rounded bg-background p-2"><X size={14}/></button><div className="flex justify-center gap-2 p-1"><button type="button" aria-label="Move saved image earlier" disabled={i===0} onClick={()=>setSavedImages(prev=>move(prev,i,-1))}><ChevronUp size={18}/></button><button type="button" aria-label="Move saved image later" disabled={i===savedImages.length-1} onClick={()=>setSavedImages(prev=>move(prev,i,1))}><ChevronDown size={18}/></button></div></div>)}</div>}
            {!!newImages.length&&<ul className="space-y-1">{newImages.map((image,i)=><li key={image.name+i} className="flex items-center gap-2 rounded border border-border px-2 py-1"><LocalPhoto file={image}/><button type="button" aria-label="Move photo earlier" disabled={i===0} onClick={()=>setNewImages(prev=>move(prev,i,-1))}><ChevronUp size={18}/></button><button type="button" aria-label="Move photo later" disabled={i===newImages.length-1} onClick={()=>setNewImages(prev=>move(prev,i,1))}><ChevronDown size={18}/></button><span className="text-xs flex-1 min-w-0 break-all">{image.name}</span><button type="button" aria-label={'Remove '+image.name} onClick={()=>setNewImages(prev=>prev.filter((_,j)=>j!==i))} className="p-2"><X size={14}/></button></li>)}</ul>}
          </section>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Publish Date</label>
              <input type="datetime-local" value={publishDate} onChange={e => setPublishDate(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
            </div>
            <p className="text-sm text-muted-foreground self-center">Save a draft to keep it private, or publish when ready.</p>
          </div>

          <div className="flex flex-wrap justify-end gap-2"><button type="submit" onClick={()=>{submitMode.current=false;}} disabled={uploading||(!file&&!editing)} className="rounded-md border px-4 py-2 text-sm font-semibold">{editing?.published?'Unpublish and save draft':'Save draft'}</button><button type="submit" onClick={()=>{submitMode.current=true;}} disabled={uploading||(!file&&!editing)} className="btn-accent flex items-center gap-2"><Upload size={14}/>{uploading?(progress||'Saving…'):editing?.published?'Publish changes':'Publish'}</button></div>
          </fieldset>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => {setFilter('all');setPage(0);}}
          className={`px-3 py-1.5 rounded-full text-xs font-heading font-semibold transition-colors ${filter === 'all' ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
          All
        </button>
        {CONTENT_CATEGORIES.map(c => (
          <button key={c} onClick={() => {setFilter(c);setPage(0);}}
            className={`px-3 py-1.5 rounded-full text-xs font-heading font-semibold transition-colors ${filter === c ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
            {contentName(c)}
          </button>
        ))}
      </div>

      {/* Content List */}
      {listError?<p role="alert" className="text-sm">Unable to load articles. <button type="button" className="underline" onClick={fetchContent}>Retry</button></p>:loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm py-8">No content yet. Click "Add Content" to get started.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map(item => {
            const Icon = fileTypeIcons[item.file_type as FileType] || Image;
            return (
              <div key={item.id} className="braf-card overflow-hidden group">
                {/* Preview */}
                <div className="aspect-video bg-muted/20 relative overflow-hidden">
                  {item.file_type === 'video' ? (
                    <video preload="none" src={item.file_url} className="w-full h-full object-cover" muted />
                  ) : (
                    <img loading="lazy" decoding="async" src={item.thumbnail_url || item.file_url} alt={item.title} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute top-2 left-2 flex gap-1">
                    <span className="bg-card/80 backdrop-blur-sm px-2 py-0.5 rounded text-xs font-heading text-foreground flex items-center gap-1">
                      <Icon size={12} /> {item.file_type}{item.additional_images?.length ? ' + '+item.additional_images.length+' images':''}
                    </span>
                  </div>
                  {!item.published && (
                    <span className="absolute top-2 right-2 bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs font-heading font-semibold">Draft</span>
                  )}
                </div>
                <div className="p-3">
                  <h4 className="font-heading font-semibold text-foreground text-sm truncate">{item.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{contentName(resolveContentCategory(item.program_category)==='all'?item.program_category:resolveContentCategory(item.program_category))}</p>
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] bg-accent/10 text-accent px-1.5 py-0.5 rounded">{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <button type="button" disabled={showForm||uploading} onClick={()=>startEdit(item)} className="inline-flex items-center justify-center min-h-10 min-w-10 text-muted-foreground hover:text-foreground" aria-label="Edit content" title="Edit"><Pencil size={14}/></button>
                    <button disabled={uploading||!!editing} onClick={() => togglePublish(item.id, !!item.published)} className="inline-flex items-center justify-center min-h-10 min-w-10 text-muted-foreground hover:text-foreground transition-colors" aria-label={item.published ? "Unpublish" : "Publish"} title={item.published ? 'Unpublish' : 'Publish'}>
                      {item.published ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button disabled={uploading||!!editing} onClick={() => deleteItem(item.id)} className="inline-flex items-center justify-center min-h-10 min-w-10 text-muted-foreground hover:text-destructive transition-colors" aria-label="Delete" title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {!loading&&!listError&&total>pageSize&&<nav aria-label="Article pages" className="flex items-center justify-between gap-2 text-sm"><button type="button" disabled={page===0} onClick={()=>setPage(p=>p-1)} className="border rounded-md px-3 py-2 disabled:opacity-40">Previous</button><span>Page {page+1} of {Math.ceil(total/pageSize)}</span><button type="button" disabled={(page+1)*pageSize>=total} onClick={()=>setPage(p=>p+1)} className="border rounded-md px-3 py-2 disabled:opacity-40">Next</button></nav>}
    </div>
  );
}
