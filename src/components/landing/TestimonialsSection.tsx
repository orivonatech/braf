import { motion } from 'framer-motion';

const testimonials = [
  {
    initials: 'AK', name: 'Amara Kalisa', role: 'Kigali', tier: 'Emerging Talent',
    quote: "BRAF helped me discover my design skills. I never knew I had talent until they assessed me — now I'm freelancing and earning.",
  },
  {
    initials: 'JN', name: 'Jean Niyonzima', role: 'Talent Coach', tier: null,
    quote: "For the first time, I can see measurable progress in my students. The TIS system gives me real data to work with.",
  },
  {
    initials: 'TK', name: 'Director Uwase', role: 'TechKigali Hub', tier: null,
    quote: "BRAF's talent pipeline has transformed how we recruit. Youth arrive workforce-ready with verified skill profiles.",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="section-heading text-center">Voices from Our Community</h2>
        <p className="section-subheading text-center mb-12">Real stories from talent, coaches, and partners.</p>

        <div className="grid md:grid-cols-3 gap-6 overflow-x-auto">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="braf-card p-6 hover:border-t-4 hover:border-t-accent border-t-4 border-t-transparent transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-heading font-bold text-accent text-sm">
                  {t.initials}
                </div>
                <div>
                  <p className="font-heading font-semibold text-sm text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
                {t.tier && (
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-heading">{t.tier}</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground font-body italic">"{t.quote}"</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
