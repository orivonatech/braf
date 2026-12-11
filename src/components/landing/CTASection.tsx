import { Link } from 'react-router-dom';
import photoClassroom from '@/assets/photo-classroom-2.jpg';

export default function CTASection() {
  return (
    <section className="relative public-section overflow-hidden">
      <div className="absolute inset-0">
        <img src={photoClassroom} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(224,76%,20%)/0.92] to-[hsl(217,91%,40%)/0.85]" />
      </div>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary-foreground mb-6">
          Join the Future of Talent Development in Rwanda
        </h2>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/register" className="btn-accent">Start Your Assessment</Link>
          <a href="#footer" className="btn-ghost-white">Partner with BRAF</a>
        </div>
      </div>
    </section>
  );
}
