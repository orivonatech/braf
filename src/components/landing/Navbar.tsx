import { useEffect, useRef, useState } from 'react';
import {preloadPublicRoute} from '@/lib/publicRouteLoading';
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

export default function Navbar({activeSection}:{activeSection?:string}={}) {
  const [open, setOpen] = useState(false);
  const toggle=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open)return;
    const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);toggle.current?.focus();}};
    document.addEventListener('keydown',close);
    return()=>document.removeEventListener('keydown',close);
  },[open]);
  const navigate=useNavigate();
  const location=useLocation();
  const {user,loading}=useAuth();
  const role=useAdmin();
  const accountLabel=user ? (!loading && !role.loading && role.isAdmin ? 'Admin Dashboard' : 'My Dashboard') : 'Sign In';
  const accountPath=user ? (!loading&&!role.loading&&role.isAdmin?'/admin':'/dashboard') : '/login';

  const activeLink=(href:string)=>activeSection?href===activeSection:href.startsWith('/')?location.pathname===href||location.pathname.startsWith(href+'/'):location.pathname==='/'&&(location.hash===href||(!location.hash&&href==='#home'));
  const scrollTo = (href: string) => {
    setOpen(false);
    if(href.startsWith('/')){navigate(href);return;}
    if(location.pathname!=='/' || location.hash!==href){navigate('/'+href);return;}
    document.getElementById(href.slice(1))?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };

  return (
    <nav aria-label="Main navigation" className="braf-public-nav fixed top-0 left-0 right-0 z-50 brand-chrome border-b border-white/15">
      <a href="#main-content" onClick={event=>{const main=document.getElementById('main-content')??document.querySelector<HTMLElement>('main');if(!main)return;event.preventDefault();setOpen(false);main.tabIndex=-1;main.focus({preventScroll:true});main.scrollIntoView({block:'start',behavior:'auto'});}} className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-3 focus:z-[60] focus:bg-[#111827] focus:text-white focus:px-4 focus:py-3 focus:rounded-md">Skip to main content</a>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-2">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img src={brafLogo} alt="BRAF Ltd" className="h-10 w-10 rounded-md bg-white p-0.5 object-contain" />
          <span className="font-heading text-xl font-bold text-white"><span className="text-accent">B</span>RAF Ltd</span>
        </Link>

        <div className="hidden lg:flex items-center gap-2 xl:gap-4">
          {navLinks.map(l => (
            <button key={l.label} onPointerEnter={()=>{void preloadPublicRoute(l.href)?.catch(()=>{});}} onFocus={()=>{void preloadPublicRoute(l.href)?.catch(()=>{});}} onClick={() => scrollTo(l.href)} aria-current={activeLink(l.href)?(l.href.startsWith('/')?'page':'location'):undefined} className={'braf-nav-item text-sm font-body whitespace-nowrap hover:text-accent transition-colors '+(activeLink(l.href)?'text-accent font-semibold':'text-white')}>
              {l.label}
            </button>
          ))}

          <Link to={accountPath} className="text-sm font-semibold text-accent-foreground bg-accent hover:opacity-90 rounded-sm px-3 py-2 whitespace-nowrap">{accountLabel}</Link>
        </div>

        <button ref={toggle} type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="mobile-main-navigation" className="lg:hidden inline-flex items-center justify-center h-11 w-11 text-white" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            id="mobile-main-navigation" className="lg:hidden overflow-y-auto max-h-[calc(100dvh-60px)] overscroll-contain brand-chrome border-t border-white/15"
          >
            <div className="container mx-auto flex flex-col gap-2 px-4 sm:px-6 lg:px-8 py-3">
              {navLinks.map(l => (
                <button key={l.label} onPointerEnter={()=>{void preloadPublicRoute(l.href)?.catch(()=>{});}} onFocus={()=>{void preloadPublicRoute(l.href)?.catch(()=>{});}} onClick={() => scrollTo(l.href)} aria-current={activeLink(l.href)?(l.href.startsWith('/')?'page':'location'):undefined} className={'min-h-11 px-2 rounded-md text-sm font-body hover:text-accent text-left '+(activeLink(l.href)?'text-accent bg-white/5 font-semibold':'text-white')}>
                  {l.label}
                </button>
              ))}

              <Link to={accountPath} className="text-sm font-semibold text-accent-foreground bg-accent hover:opacity-90 text-center rounded-sm px-4 py-2.5" onClick={() => setOpen(false)}>{accountLabel}</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
