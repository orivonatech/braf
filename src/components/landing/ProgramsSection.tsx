import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { Film, Image, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORIES = ['Digital Skills', 'Arts & Design', 'Sports & Athletics', 'Business', 'STEM'] as const;

interface ContentItem {
  id: string;
  title: string;
  description: string | null;
  program_category: string;
  file_url: string;
  file_type: string;
  thumbnail_url: string | null;
}

const fileTypeIcons: Record<string, React.ElementType> = {
  video: Film,
  image: Image,
  gif: Sparkles,
  sticker: Sparkles,
};

const categoryColors: Record<string, string> = {
  'Digital Skills': '#3B82F6',
  'Arts & Design': '#F59E0B',
  'Sports & Athletics': '#22C55E',
  'Business': '#8B5CF6',
  'STEM': '#EF4444',
};

export default function ProgramsSection() {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>(CATEGORIES[0]);

  useEffect(() => {
    const fetchContent = async () => {
      const { data } = await supabase
        .from('program_content')
        .select('id, title, description, program_category, file_url, file_type, thumbnail_url')
        .eq('published', true)
        .order('publish_date', { ascending: false })
        .limit(12);
      setContent(data || []);
    };
    fetchContent();
  }, []);

  const filtered = content.filter(c => c.program_category === activeCategory);
  const categoryCounts = CATEGORIES.map(c => ({ name: c, count: content.filter(i => i.program_category === c).length }));

  return (
    <section id="programs" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="section-heading text-center">Our Programs</h2>
          <p className="section-subheading text-center mb-12">
            Explore curated content across five talent development tracks
          </p>
        </motion.div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setActiveCategory(c)}
              className={`px-4 py-2 rounded-full text-sm font-heading font-semibold transition-all ${
                activeCategory === c
                  ? 'text-accent-foreground shadow-md'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground'
              }`}
              style={activeCategory === c ? { backgroundColor: categoryColors[c] } : {}}
            >
              {c}
              {categoryCounts.find(cc => cc.name === c)?.count ? (
                <span className="ml-1.5 opacity-70">({categoryCounts.find(cc => cc.name === c)?.count})</span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Content Preview */}
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground font-body">Content coming soon for {activeCategory}.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.slice(0, 6).map((item, i) => {
              const Icon = fileTypeIcons[item.file_type] || Image;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="braf-card overflow-hidden group"
                >
                  <div className="aspect-video bg-muted/20 relative overflow-hidden">
                    {item.file_type === 'video' ? (
                      <video src={item.file_url} className="w-full h-full object-cover" muted />
                    ) : (
                      <img src={item.thumbnail_url || item.file_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    )}
                    <span className="absolute top-2 left-2 bg-card/80 backdrop-blur-sm px-2 py-0.5 rounded text-xs font-heading text-foreground flex items-center gap-1">
                      <Icon size={12} /> {item.file_type}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading font-semibold text-foreground text-sm">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        <div className="text-center mt-10">
          <Link to="/programs" className="btn-accent inline-flex items-center gap-2">
            View All Programs <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
