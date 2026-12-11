import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Upload, Trash2, Eye, EyeOff, Plus, X, Film, Image, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const PROGRAM_CATEGORIES = ['Digital Skills', 'Website Development', 'Arts & Design', 'Sports & Athletics', 'Business', 'STEM'] as const;
const FILE_TYPES = ['video', 'image', 'gif', 'sticker'] as const;

type ProgramCategory = typeof PROGRAM_CATEGORIES[number];
type FileType = typeof FILE_TYPES[number];

interface ContentItem {
  id: string;
  title: string;
  description: string | null;
  program_category: string;
  file_url: string;
  file_type: string;
  thumbnail_url: string | null;
  tags: string[];
  publish_date: string;
  published: boolean;
  created_at: string;
}

const fileTypeIcons: Record<FileType, React.ElementType> = {
  video: Film,
  image: Image,
  gif: Sparkles,
  sticker: Sparkles,
};

export default function ContentManager() {
  const { user } = useAuth();
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [uploading, setUploading] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProgramCategory>('Digital Skills');
  const [fileType, setFileType] = useState<FileType>('image');
  const [tags, setTags] = useState('');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 16));
  const [published, setPublished] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);

  const fetchContent = async () => {
    const { data, error } = await supabase
      .from('program_content')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      toast.error('Failed to load content');
    } else {
      setContent(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const uploadFile = async (f: File, folder: string): Promise<string | null> => {
    const ext = f.name.split('.').pop();
    const path = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('program-media').upload(path, f);
    if (error) {
      toast.error(`Upload failed: ${error.message}`);
      return null;
    }
    const { data } = supabase.storage.from('program-media').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setUploading(true);
    try {
      const fileUrl = await uploadFile(file, fileType === 'video' ? 'videos' : 'images');
      if (!fileUrl) return;

      let thumbnailUrl: string | null = null;
      if (thumbnail) {
        thumbnailUrl = await uploadFile(thumbnail, 'thumbnails');
      }

      const tagsArray = tags.split(',').map(t => t.trim()).filter(Boolean);

      const { error } = await supabase.from('program_content').insert({
        title,
        description: description || null,
        program_category: category,
        file_url: fileUrl,
        file_type: fileType,
        thumbnail_url: thumbnailUrl,
        tags: tagsArray,
        publish_date: publishDate,
        published,
        created_by: user.id,
      });

      if (error) {
        toast.error(`Failed to save: ${error.message}`);
      } else {
        toast.success(published ? 'Content published successfully.' : 'Draft saved. Publish it to make it visible on the website.');
        resetForm();
        fetchContent();
      }
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Digital Skills');
    setFileType('image');
    setTags('');
    setPublishDate(new Date().toISOString().slice(0, 16));
    setPublished(false);
    setFile(null);
    setThumbnail(null);
    setShowForm(false);
  };

  const togglePublish = async (id: string, current: boolean) => {
    const {data,error} = await supabase.from('program_content').update({ published: !current }).eq('id', id).select('id,published').single();
    if (error || !data) {
      toast.error('Unable to update publication status. Please try again.');
    } else {
      setContent(prev=>prev.map(item=>item.id===id?{...item,published:data.published}:item));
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

  const filtered = filter === 'all' ? content : content.filter(c => c.program_category === filter);

  const acceptTypes = fileType === 'video'
    ? 'video/mp4'
    : 'image/jpeg,image/png,image/gif,image/webp,image/bmp,image/tiff,image/avif,image/heic,image/heif';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-heading font-bold text-foreground text-lg">Program Content</h3>
        <button onClick={() => setShowForm(!showForm)} className="btn-accent text-sm flex items-center gap-2">
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? 'Cancel' : 'Add Content'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="braf-card p-3 sm:p-4 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Title *</label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
            </div>
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Program *</label>
              <select value={category} onChange={e => setCategory(e.target.value as ProgramCategory)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                {PROGRAM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-heading font-semibold text-foreground mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </div>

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
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">File *</label>
              <input type="file" required accept={acceptTypes} onChange={e => setFile(e.target.files?.[0] || null)}
                className="w-full min-w-0 text-sm text-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-sm file:text-accent file:font-semibold" />
            </div>
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Thumbnail</label>
              <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files?.[0] || null)}
                className="w-full min-w-0 text-sm text-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-sm file:text-accent file:font-semibold" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-heading font-semibold text-foreground mb-1">Publish Date</label>
              <input type="datetime-local" value={publishDate} onChange={e => setPublishDate(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input type="checkbox" id="published" checked={published} onChange={e => setPublished(e.target.checked)}
                className="rounded border-border" />
              <label htmlFor="published" className="text-sm font-heading font-semibold text-foreground">Publish immediately</label>
            </div>
          </div>

          <button type="submit" disabled={uploading || !file} className="btn-accent flex items-center gap-2">
            <Upload size={14} />
            {uploading ? 'Uploading...' : 'Upload & Save'}
          </button>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-heading font-semibold transition-colors ${filter === 'all' ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
          All
        </button>
        {PROGRAM_CATEGORIES.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={`px-3 py-1.5 rounded-full text-xs font-heading font-semibold transition-colors ${filter === c ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Content List */}
      {loading ? (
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
                    <video src={item.file_url} className="w-full h-full object-cover" muted />
                  ) : (
                    <img src={item.thumbnail_url || item.file_url} alt={item.title} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute top-2 left-2 flex gap-1">
                    <span className="bg-card/80 backdrop-blur-sm px-2 py-0.5 rounded text-xs font-heading text-foreground flex items-center gap-1">
                      <Icon size={12} /> {item.file_type}
                    </span>
                  </div>
                  {!item.published && (
                    <span className="absolute top-2 right-2 bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs font-heading font-semibold">Draft</span>
                  )}
                </div>
                <div className="p-3">
                  <h4 className="font-heading font-semibold text-foreground text-sm truncate">{item.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{item.program_category}</p>
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] bg-accent/10 text-accent px-1.5 py-0.5 rounded">{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => togglePublish(item.id, item.published)} className="inline-flex items-center justify-center min-h-10 min-w-10 text-muted-foreground hover:text-foreground transition-colors" aria-label={item.published ? "Unpublish" : "Publish"} title={item.published ? 'Unpublish' : 'Publish'}>
                      {item.published ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button onClick={() => deleteItem(item.id)} className="inline-flex items-center justify-center min-h-10 min-w-10 text-muted-foreground hover:text-destructive transition-colors" aria-label="Delete" title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
