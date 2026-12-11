import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import heroBg from '@/assets/hero-bg.jpg';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';

export default function HeroSection() {
  const { data = defaultSiteSettings } = useSiteSettings();
  return (
    <section id="home" className="relative min-h-[min(44rem,100svh)] flex items-center overflow-hidden">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(224,76%,20%)/0.92] via-[hsl(224,76%,25%)/0.85] to-[hsl(217,91%,40%)/0.75]" />
      </div>

      {/* Floating shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-[10%] w-16 h-16 rounded-full border-2 border-primary-foreground/20 animate-float-slow" />
        <div className="absolute top-40 right-[15%] w-24 h-24 rounded-full bg-accent/10 animate-float" />
        <div className="absolute bottom-32 left-[20%] w-12 h-12 bg-primary-foreground/10 rotate-45 animate-float-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-[60%] right-[10%] w-20 h-20 rounded-full border border-accent/30 animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 md:pb-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 items-center">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-bold text-primary-foreground leading-tight"
            >
              {data.hero_title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-4 text-base md:text-lg font-body text-primary-foreground/70 max-w-lg"
            >
              {data.hero_description}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-6 flex flex-wrap gap-3"
            >
              <Link to="/programs" className="btn-accent">Explore Programs</Link>
              <a href="#assessment" className="btn-ghost-white">Start Talent Assessment</a>
            </motion.div>
          </div>

          {/* Floating mock talent card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="hidden lg:block"
          >
            <div className="animate-float">
              <div className="bg-primary-foreground/10 backdrop-blur-lg border border-primary-foreground/20 rounded-2xl p-6 max-w-sm mx-auto">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-primary-foreground/80 font-body text-sm">Talent Score</span>
                  <span className="bg-accent/20 text-accent px-3 py-1 rounded-full text-xs font-heading font-semibold">Emerging Talent</span>
                </div>
                <div className="flex items-center justify-center my-4">
                  <div className="relative w-28 h-28">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#F59E0B" strokeWidth="8" strokeDasharray={`${78 * 2.64} 264`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-2xl font-heading font-bold text-primary-foreground">78%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {[{ label: 'Potential', val: 82 }, { label: 'Skill Level', val: 75 }, { label: 'Consistency', val: 70 }].map(s => (
                    <div key={s.label} className="flex items-center justify-between text-sm text-primary-foreground/70">
                      <span>{s.label}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-primary-foreground/10 rounded-full overflow-hidden">
                          <div className="h-full bg-accent rounded-full" style={{ width: `${s.val}%` }} />
                        </div>
                        <span className="text-xs">{s.val}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
