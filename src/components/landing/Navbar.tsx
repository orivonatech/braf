import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdmin } from '@/hooks/useAdmin';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import brafLogo from '@/assets/braf-logo.png';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Academic', href: '/programs' },
  { label: 'Talents', href: '/talents' },
  { label: 'Projects', href: '#projects' },
  { label: 'How It Works', href: '#solution' },
  { label: 'Assessment', href: '#assessment' },
  { label: 'About', href: '#features' },
  { label: 'Contact', href: '#footer' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate=useNavigate();
  const location=useLocation();
  const {user,loading}=useAuth();
  const role=useAdmin();
  const accountLabel=user ? (!loading && !role.loading && role.isAdmin ? 'Admin Dashboard' : 'My Dashboard') : 'Sign In';
  const accountPath=user ? (!loading&&!role.loading&&role.isAdmin?'/admin':'/dashboard') : '/login';

  const scrollTo = (href: string) => {
    setOpen(false);
    if(href.startsWith('/')){navigate(href);return;}
    if(location.pathname!=='/' || location.hash!==href){navigate('/'+href);return;}
    document.getElementById(href.slice(1))?.scrollIntoView({behavior:'smooth'});
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 brand-chrome border-b border-white/15">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-2">
        <Link to="/" className="flex items-center gap-2">
          <img src={brafLogo} alt="BRAF Ltd" className="h-10 w-10 rounded-md bg-white p-0.5 object-contain" />
          <span className="font-heading text-xl font-bold text-white"><span className="text-accent">B</span>RAF Ltd</span>
        </Link>

        <div className="hidden lg:flex items-center gap-3 xl:gap-5">
          {navLinks.map(l => (
            <button key={l.label} onClick={() => scrollTo(l.href)} aria-current={(l.href==='/programs'||l.href==='/talents')&&location.pathname.startsWith(l.href)?'page':undefined} className={'text-sm font-body whitespace-nowrap hover:text-accent transition-colors '+((l.href==='/programs'||l.href==='/talents')&&location.pathname.startsWith(l.href)?'text-accent font-semibold':'text-white')}>
              {l.label}
            </button>
          ))}

          <Link to={accountPath} className="text-sm font-semibold text-accent-foreground bg-accent hover:opacity-90 rounded-md px-3 py-2 whitespace-nowrap">{accountLabel}</Link>
        </div>

        <button type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} className="lg:hidden inline-flex items-center justify-center h-11 w-11 text-white" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden brand-chrome border-t border-white/15"
          >
            <div className="container mx-auto flex flex-col gap-2 px-4 sm:px-6 lg:px-8 py-3">
              {navLinks.map(l => (
                <button key={l.label} onClick={() => scrollTo(l.href)} className="min-h-10 text-sm font-body text-white hover:text-accent text-left">
                  {l.label}
                </button>
              ))}

              <Link to={accountPath} className="text-sm font-semibold text-accent-foreground bg-accent hover:opacity-90 text-center rounded-md px-4 py-2.5" onClick={() => setOpen(false)}>{accountLabel}</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
