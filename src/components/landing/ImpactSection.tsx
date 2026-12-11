import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import photoAward from '@/assets/photo-award.jpg';

const impacts = [
  { value: 2400, suffix: '+', label: 'Youth Assessed' },
  { value: 870, suffix: '', label: 'Freelancers Deployed' },
  { value: 48, prefix: 'RWF ', suffix: 'M', label: 'Income Generated' },
  { value: 34, suffix: '', label: 'Partner Organizations' },
];

function Counter({ value, prefix, suffix }: { value: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setStarted(true);
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let current = 0;
    const step = Math.ceil(value / 50);
    const interval = setInterval(() => {
      current += step;
      if (current >= value) { setCount(value); clearInterval(interval); }
      else setCount(current);
    }, 25);
    return () => clearInterval(interval);
  }, [started, value]);

  return (
    <div ref={ref} className="text-4xl md:text-5xl font-heading font-bold text-accent">
      {prefix}{count.toLocaleString()}{suffix}
    </div>
  );
}

export default function ImpactSection() {
  return (
    <section className="relative public-section overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img src={photoAward} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[hsl(224,76%,20%)/0.9]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary-foreground text-center mb-6 lg:mb-8">Building Rwanda's Talent Economy</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-4">
          {impacts.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <Counter value={item.value} prefix={item.prefix} suffix={item.suffix} />
              <p className="mt-2 text-primary-foreground/60 font-body text-sm">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
