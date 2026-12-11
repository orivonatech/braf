import { Lightbulb, TrendingUp, Map, Briefcase, Globe, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  { icon: Lightbulb, title: 'Talent Detection', desc: 'AI-powered identification of hidden skills and natural aptitudes in youth.' },
  { icon: TrendingUp, title: 'Skill Tracking & Analytics', desc: 'Real-time dashboards to monitor progress and skill development over time.' },
  { icon: Map, title: 'Personalized Roadmaps', desc: 'Custom learning paths tailored to each individual\'s talent tier and goals.' },
  { icon: Briefcase, title: 'Internship & Job Matching', desc: 'Connect assessed talent directly with vetted employers and opportunities.' },
  { icon: Globe, title: 'Freelance Deployment Network', desc: 'Deploy skilled youth into freelance gigs across digital and creative fields.' },
  { icon: FileText, title: 'Performance Reporting', desc: 'Comprehensive reports for coaches, parents, and partner organizations.' },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="public-section bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-heading text-center">Everything You Need to Grow</h2>
        <p className="section-subheading text-center mb-6 lg:mb-8">Comprehensive tools for talent development at every stage.</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="braf-card p-4 group hover:border-l-4 hover:border-l-accent border-l-4 border-l-transparent transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                <f.icon className="text-accent" size={24} />
              </div>
              <h3 className="font-heading font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground font-body">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
