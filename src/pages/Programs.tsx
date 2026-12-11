import { useState, useEffect } from 'react';
import { ProgramProjects } from '@/components/landing/ProjectsSection';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { Film, Image, Sparkles, ArrowLeft, ArrowRight, ClipboardCheck, Calendar, Clock } from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { PROGRAM_CATEGORIES as CATEGORIES, resolveProgramCategory } from '@/lib/programLinks';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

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
}

const fileTypeIcons: Record<string, React.ElementType> = {
  video: Film,
  image: Image,
  gif: Sparkles,
  sticker: Sparkles,
};

const categoryDescriptions: Record<string, { headline: string; body: string }> = {
  'STEM': {
    headline: 'Science, Technology, Engineering and Mathematics',
    body: 'Explore practical science and technology projects, including artificial intelligence, Internet of Things, engineering, and problem-solving for real-world needs.',
  },
  'Website Development': {
    headline: 'Build Modern, Responsive Websites',
    body: 'Explore website design and development through HTML, CSS, JavaScript, responsive layouts, accessibility, Git version control, hosting and deployment. Build practical portfolio projects and develop skills for freelance work and digital careers.',
  },
  'Digital Skills': {
    headline: 'Master the Tools of Tomorrow',
    body: 'From basic computer literacy and internet navigation to coding, web development, and online safety — our Digital Skills program equips youth with the competencies needed for Rwanda\'s growing digital economy and the modern workplace.',
  },
  'Arts': {
    headline: 'Unleash Your Creative Voice',
    body: 'Explore painting, drawing, sculpture, and mixed media while building a portfolio that opens doors to creative careers. Our Arts program nurtures self-expression, visual storytelling, and cultural appreciation in every participant.',
  },
  'Languages': {
    headline: 'Speak the World',
    body: 'Strengthen your communication through English, French, Kinyarwanda, and public speaking training. Language fluency and confident expression unlock educational opportunities, employability, and global collaboration.',
  },
  'Photography': {
    headline: 'Frame the Moment',
    body: 'Learn camera techniques, composition, lighting, and photo editing. From portraits to documentary work, develop the artistic eye and technical mastery to capture compelling images and build a professional photography practice.',
  },
  'Videography': {
    headline: 'Tell Stories That Move',
    body: 'Dive into filmmaking, video editing, and content creation. Master scripting, shooting, and post-production to produce powerful stories for documentaries, social media, and professional productions.',
  },
  'Sports (Volleyball & Basketball)': {
    headline: 'Excel on the Court',
    body: 'Train in volleyball and basketball to develop athletic excellence, teamwork, and sportsmanship. Compete in structured leagues and tournaments while building discipline, resilience, and leadership that transcends the game.',
  },
  'Martial Arts (KungFu & Karate)': {
    headline: 'Strength Through Discipline',
    body: 'Cultivate self-defense skills, physical fitness, and mental focus through KungFu and Karate. Our martial arts programs build confidence, respect, and resilience — shaping disciplined young leaders on and off the mat.',
  },
  'Business / Financial Literacy': {
    headline: 'Build Your Future',
    body: 'Learn entrepreneurship, budgeting, business planning, and financial management. Gain practical skills to launch ventures, manage money wisely, and contribute to Rwanda\'s economic growth as a capable young entrepreneur.',
  },
  'Coaching & Refereeing': {
    headline: 'Lead the Next Generation',
    body: 'Develop leadership, officiating expertise, mentorship abilities, and sports management skills. Train to guide teams, manage fair competitions, and inspire the next wave of athletes in your community.',
  },
};

const categoryColors: Record<string, string> = {
  'Digital Skills': '#3B82F6',
  'Website Development': '#0F766E',
  'STEM': '#4338CA',
  'Arts': '#F59E0B',
  'Languages': '#EC4899',
  'Photography': '#8B5CF6',
  'Videography': '#EF4444',
  'Sports (Volleyball & Basketball)': '#22C55E',
  'Martial Arts (KungFu & Karate)': '#DC2626',
  'Business / Financial Literacy': '#14B8A6',
  'Coaching & Refereeing': '#F97316',
};

const categoryTimelines: Record<string, { duration: string; frequency: string; totalSessions: string }> = {
  'Digital Skills': { duration: '12 Weeks', frequency: '3 sessions / week', totalSessions: '36 sessions' },
  'Arts': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
  'Languages': { duration: '8 Weeks', frequency: '2 sessions / week', totalSessions: '16 sessions' },
  'Photography': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
  'Videography': { duration: '12 Weeks', frequency: '2 sessions / week', totalSessions: '24 sessions' },
  'Sports (Volleyball & Basketball)': { duration: '16 Weeks', frequency: '3 sessions / week', totalSessions: '48 sessions' },
  'Martial Arts (KungFu & Karate)': { duration: '16 Weeks', frequency: '3 sessions / week', totalSessions: '48 sessions' },
  'Business / Financial Literacy': { duration: '8 Weeks', frequency: '2 sessions / week', totalSessions: '16 sessions' },
  'Coaching & Refereeing': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
};

export default function Programs() {
  const settings=useProgramSettings();
  const navigate=useNavigate();
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = resolveProgramCategory(searchParams.get('category'));
  const setActiveCategory = (category: string) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'all') next.delete('category'); else next.set('category', category);
    setSearchParams(next);
  };
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      const { data } = await supabase
        .from('program_content')
        .select('*')
        .eq('published', true)
        .order('publish_date', { ascending: false });
      setContent(data || []);
      setLoading(false);
    };
    fetchContent();
  }, []);

  const filtered = activeCategory === 'all' ? content : content.filter(c => resolveProgramCategory(c.program_category) === activeCategory);
  const configured=settings.find(activeCategory);
  const activeInfo = configured ? {headline:configured.headline,body:configured.description} : categoryDescriptions[activeCategory];
  const activeTimeline = configured ? (configured.duration && configured.frequency && configured.total_sessions ? {duration:configured.duration,frequency:configured.frequency,totalSessions:configured.total_sessions}:null) : categoryTimelines[activeCategory];

  return (
    <>
      <Helmet>
        <title>Talent Programs — Digital, Arts, Sports, Business & More | BRAF Ltd</title>
        <meta name="description" content="Explore BRAF Ltd talent programs in Rwanda: Digital Skills, Website Development, STEM, Arts, Languages, Photography, Videography, Sports, Martial Arts, Business, and Coaching for youth development." />
        <link rel="canonical" href="https://braf.lovable.app/programs" />
        <meta property="og:title" content="Talent Programs | BRAF Ltd" />
        <meta property="og:description" content="Digital Skills, Website Development, Arts, Languages, Sports, Martial Arts, Business, and Coaching programs for Rwandan youth." />
        <meta property="og:url" content="https://braf.lovable.app/programs" />
      </Helmet>
      <Navbar />
      <div className="min-h-[60vh] bg-background pt-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-3 transition-colors">
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2">Programs</h1>
            <p className="text-muted-foreground font-body max-w-xl mb-4">
              Explore curated content across our {CATEGORIES.length} talent development programs.
            </p>
          </motion.div>

          {/* Category Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto lg:flex-wrap lg:overflow-visible min-w-0 snap-x snap-mandatory">
            <button onClick={() => setActiveCategory('all')}
              className={`shrink-0 snap-start whitespace-nowrap px-4 py-2 rounded-full text-sm font-heading font-semibold transition-colors ${activeCategory === 'all' ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
              All Programs
            </button>
            {CATEGORIES.map(c => (
              <button key={settings.name(c)} onClick={() => setActiveCategory(c)}
                className={`shrink-0 snap-start whitespace-nowrap px-4 py-2 rounded-full text-sm font-heading font-semibold transition-colors ${activeCategory === c ? 'bg-accent text-accent-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
                {settings.name(c)}
              </button>
            ))}
          </div>

          {/* Program Description */}
          {activeInfo && (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="braf-card p-4 md:p-5 mb-4"
            >
              <h2 className="text-xl md:text-2xl font-heading font-bold text-foreground mb-3">
                {activeInfo.headline}
              </h2>
              <p className="text-muted-foreground font-body leading-relaxed max-w-3xl">
                {activeInfo.body}
              </p>

              {!activeTimeline && <p className="mt-3 text-sm text-muted-foreground">Training schedule to be announced.</p>}
              {/* Program Timeline */}
              {activeTimeline && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-semibold"
                    style={{ backgroundColor: `${categoryColors[activeCategory]}15`, color: categoryColors[activeCategory] }}
                  >
                    <Calendar size={13} /> {activeTimeline.duration}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-semibold"
                    style={{ backgroundColor: `${categoryColors[activeCategory]}15`, color: categoryColors[activeCategory] }}
                  >
                    <Clock size={13} /> {activeTimeline.frequency}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-semibold"
                    style={{ backgroundColor: `${categoryColors[activeCategory]}15`, color: categoryColors[activeCategory] }}
                  >
                    {activeTimeline.totalSessions}
                  </span>
                </div>
              )}

              <button
                onClick={() => {
                  localStorage.setItem('braf_selected_program', activeCategory);
                  navigate('/#assessment');
                }}
                className="mt-5 btn-accent inline-flex items-center gap-2"
              >
                <ClipboardCheck size={16} />
                Start Assessment for this Program
              </button>
            </motion.div>
          )}

          {activeCategory !== 'all' && <ProgramProjects category={activeCategory} name={settings.name(activeCategory)}/>}
          {/* Content Grid */}
          {loading ? (
            <div className="flex justify-center py-6 lg:py-8">
              <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-6 lg:py-8">
              <p className="text-muted-foreground font-body">No content available yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item, i) => {
                const Icon = fileTypeIcons[item.file_type] || Image;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="braf-card overflow-hidden cursor-pointer hover:border-accent transition-all group"
                    onClick={() => setSelectedItem(item)}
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
                      <span className="text-xs text-accent font-heading font-semibold">{item.program_category}</span>
                      <h3 className="font-heading font-semibold text-foreground mt-1">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                      )}
                      {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {item.tags.map(tag => (
                            <span key={tag} className="text-[10px] bg-accent/10 text-accent px-1.5 py-0.5 rounded">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 backdrop-blur-sm p-4" onClick={() => setSelectedItem(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl max-w-4xl w-full max-h-[90dvh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative">
              {selectedItem.file_type === 'video' ? (
                <video src={selectedItem.file_url} controls autoPlay className="w-full rounded-t-2xl max-h-[60vh] object-contain bg-black" />
              ) : (
                <img src={selectedItem.file_url} alt={selectedItem.title} className="w-full rounded-t-2xl max-h-[60vh] object-contain bg-black" />
              )}
            </div>
            <div className="p-4">
              <span className="text-xs text-accent font-heading font-semibold">{selectedItem.program_category}</span>
              <h2 className="text-xl font-heading font-bold text-foreground mt-1">{selectedItem.title}</h2>
              {selectedItem.description && (
                <p className="text-muted-foreground font-body mt-2">{selectedItem.description}</p>
              )}
              {selectedItem.tags && selectedItem.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-4">
                  {selectedItem.tags.map(tag => (
                    <span key={tag} className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded">{tag}</span>
                  ))}
                </div>
              )}
              <button onClick={() => setSelectedItem(null)} className="mt-6 btn-accent text-sm">Close</button>
            </div>
          </motion.div>
        </div>
      )}

      <Footer />
    </>
  );
}
