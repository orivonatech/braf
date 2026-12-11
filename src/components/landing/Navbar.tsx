import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import brafLogo from '@/assets/braf-logo.png';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'How It Works', href: '#solution' },
  { label: 'Assessment', href: '#assessment' },
  { label: 'About', href: '#features' },
  { label: 'Contact', href: '#footer' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const scrollTo = (href: string) => {
    setOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-2">
        <Link to="/" className="flex items-center gap-2">
          <img src={brafLogo} alt="BRAF Ltd" className="h-10 w-10 rounded-md object-contain" />
          <span className="font-heading text-xl font-bold text-foreground"><span className="text-accent">B</span>RAF Ltd</span>
        </Link>

        <div className="hidden lg:flex items-center gap-4 xl:gap-4">
          {navLinks.map(l => (
            <button key={l.label} onClick={() => scrollTo(l.href)} className="text-sm font-body text-muted-foreground hover:text-foreground transition-colors">
              {l.label}
            </button>
          ))}
          <Link to="/register" className="btn-accent text-sm rounded-lg px-5 py-2">Get Started</Link>
          <Link to="/dashboard" className="text-sm font-body text-muted-foreground hover:text-foreground transition-colors border border-border rounded-lg px-5 py-2">Admin Dashboard</Link>
        </div>

        <button type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} className="lg:hidden inline-flex items-center justify-center h-11 w-11 text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden bg-background border-b border-border"
          >
            <div className="container mx-auto flex flex-col gap-2 px-4 sm:px-6 lg:px-8 py-3">
              {navLinks.map(l => (
                <button key={l.label} onClick={() => scrollTo(l.href)} className="min-h-10 text-sm font-body text-muted-foreground text-left">
                  {l.label}
                </button>
              ))}
              <Link to="/register" className="btn-accent text-sm text-center rounded-lg px-5 py-2" onClick={() => setOpen(false)}>Get Started</Link>
              <Link to="/dashboard" className="text-sm font-body text-muted-foreground text-center border border-border rounded-lg px-5 py-2" onClick={() => setOpen(false)}>Admin Dashboard</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
