import { Search, BarChart3, Award, Layers, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';

const steps = [
  { icon: Search, title: 'Talent Identification', desc: 'Discover hidden potential through structured screening' },
  { icon: BarChart3, title: 'Talent Assessment', desc: 'Measure skills across four key dimensions' },
  { icon: Award, title: 'Talent Scoring — TIS', desc: 'Generate a weighted Talent Index Score' },
  { icon: Layers, title: 'Classification', desc: 'Categorize into actionable talent tiers' },
  { icon: Rocket, title: 'Deployment', desc: 'Connect talent to real opportunities' },
];

export default function SolutionSection() {
  return (
    <section id="solution" className="public-section bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-heading text-center">A Systematic Path from Potential to Placement</h2>
        <p className="section-subheading text-center mb-6 lg:mb-8">The BRAF Model</p>

        {/* Desktop horizontal stepper */}
        <div className="hidden md:flex items-start justify-between relative mt-6">
          <div className="absolute top-8 left-[10%] right-[10%] h-0.5 bg-border" />
          {steps.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center relative z-10 w-1/5 group"
            >
              <div className="w-12 h-12 rounded-full border-2 border-accent bg-card flex items-center justify-center mb-3 group-hover:bg-accent/10 transition-colors">
                <s.icon className="text-accent" size={24} />
              </div>
              <h3 className="font-heading font-semibold text-sm text-foreground">{s.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Mobile vertical timeline */}
        <div className="md:hidden space-y-4 mt-5">
          {steps.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-4 items-start"
            >
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full border-2 border-accent bg-card flex items-center justify-center shrink-0">
                  <s.icon className="text-accent" size={16} />
                </div>
                {i < steps.length - 1 && <div className="w-0.5 h-8 bg-border mt-1" />}
              </div>
              <div>
                <h3 className="font-heading font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
