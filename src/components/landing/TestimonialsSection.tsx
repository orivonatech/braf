import { motion } from 'framer-motion';
import photoPresentation from '@/assets/photo-presentation.jpg';
import photoClassroom from '@/assets/photo-classroom.jpg';

const testimonials = [
  {
    initials: 'AK', name: 'Amara Kalisa', role: 'Kigali', tier: 'Emerging Talent',
    quote: "BRAF helped me discover my design skills. I never knew I had talent until they assessed me — now I'm freelancing and earning.",
    image: photoPresentation,
  },
  {
    initials: 'JN', name: 'Jean Niyonzima', role: 'Talent Coach', tier: null,
    quote: "For the first time, I can see measurable progress in my students. The TIS system gives me real data to work with.",
    image: photoClassroom,
  },
  {
    initials: 'TK', name: 'Director Uwase', role: 'TechKigali Hub', tier: null,
    quote: "BRAF's talent pipeline has transformed how we recruit. Youth arrive workforce-ready with verified skill profiles.",
    image: null,
  },
];

export default function TestimonialsSection() {
  return (
    <section className="public-section bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-heading text-center">Voices from Our Community</h2>
        <p className="section-subheading text-center mb-6 lg:mb-8">Real stories from talent, coaches, and partners.</p>

        <div className="grid md:grid-cols-3 gap-4 overflow-x-auto">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="braf-card overflow-hidden hover:border-t-4 hover:border-t-accent border-t-4 border-t-transparent transition-all"
            >
              {t.image && (
                <div className="h-40 overflow-hidden">
                  <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-heading font-bold text-accent text-sm">
                    {t.initials}
                  </div>
                  <div>
                    <p className="font-heading font-semibold text-sm text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                  {t.tier && (
                    <span className="sm:ml-auto text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-heading">{t.tier}</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground font-body italic">"{t.quote}"</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
