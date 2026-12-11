import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import photoStudents from '@/assets/photo-students.jpg';

const stats = [
  { emoji: '🎓', value: 72, suffix: '%', desc: 'of youth leave school without marketable skills' },
  { emoji: '📉', value: 53, suffix: '%', desc: 'youth unemployment rate in Sub-Saharan Africa' },
  { emoji: '💎', value: 0, label: 'Millions', desc: 'of hidden talents go undetected and undeveloped every year' },
];

function AnimatedCounter({ target, suffix, label }: { target: number; suffix?: string; label?: string }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        setStarted(true);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started || label) return;
    let current = 0;
    const step = Math.ceil(target / 40);
    const interval = setInterval(() => {
      current += step;
      if (current >= target) { setCount(target); clearInterval(interval); }
      else setCount(current);
    }, 30);
    return () => clearInterval(interval);
  }, [started, target, label]);

  return (
    <div ref={ref} className="text-4xl md:text-5xl font-heading font-bold text-accent">
      {label || `${count}${suffix || ''}`}
    </div>
  );
}

export default function ProblemSection() {
  return (
    <section className="relative public-section overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img src={photoStudents} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-foreground/90" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary-foreground text-center mb-6 lg:mb-8">The Talent Gap is Real</h2>
        <div className="grid md:grid-cols-3 gap-4 lg:gap-4">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center"
            >
              <div className="text-5xl mb-4">{s.emoji}</div>
              <AnimatedCounter target={s.value} suffix={s.suffix} label={s.label} />
              <p className="mt-3 text-primary-foreground/60 font-body">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
