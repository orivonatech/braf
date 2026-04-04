import { Link } from 'react-router-dom';

export default function CTASection() {
  return (
    <section className="py-20 mesh-gradient">
      <div className="container mx-auto px-4 text-center">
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
