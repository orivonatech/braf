import WebsiteVisitCounter from '@/components/landing/WebsiteVisitCounter';
import { Link } from 'react-router-dom';
import { Linkedin, Instagram, Youtube, MapPin, Mail, Phone, ArrowUpRight, ChevronDown } from 'lucide-react';
import brafLogo from '@/assets/braf-logo.png';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';
import { useProgramSettings } from '@/hooks/useProgramSettings';
import { programLink } from '@/lib/programLinks';

function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12.04 2a9.92 9.92 0 0 0-8.58 14.9L2 22l5.22-1.37A9.98 9.98 0 1 0 12.04 2Zm0 1.7a8.27 8.27 0 1 1-4.2 15.4l-.32-.19-3.1.82.84-3.02-.21-.33A8.25 8.25 0 0 1 12.04 3.7Zm-3.6 4.1c-.2-.46-.39-.47-.58-.48h-.49c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.74 2.78 4.29 3.78 2.12.84 2.55.67 3.01.63.46-.04 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.3s-1.47-.73-1.7-.81c-.23-.09-.4-.13-.56.12-.17.25-.65.82-.79.99-.15.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.24-.73-.65-1.23-1.46-1.37-1.71-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.55-1.36-.8-1.82Z" />
    </svg>
  );
}

const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/emilecyiza/', icon: Linkedin, brand: 'bg-[#0A66C2]' },
  { label: 'Instagram', href: 'https://www.instagram.com/cyizaemile/', icon: Instagram, brand: 'bg-[linear-gradient(135deg,#FEDA75_0%,#FA7E1E_25%,#D62976_55%,#962FBF_80%,#4F5BD5_100%)]' },
  { label: 'YouTube', href: 'https://www.youtube.com/@BRAF25', icon: Youtube, brand: 'bg-[#FF0033]' },
  { label: 'WhatsApp', href: 'https://wa.me/250787390252', icon: WhatsAppIcon, brand: 'bg-[#25D366]' },
] as const;

const quickLinks = [
  { label: 'Home', href: '/#home' },
  { label: 'Academic Programs', href: '/programs' },
  { label: 'Talents', href: '/talents' },
  { label: 'Free resources', href: '/resources' },
  { label: 'Projects', href: '/#projects' },
  { label: 'STEM projects', href: '/#stem-projects' },
  { label: 'How It Works', href: '/#solution' },
  { label: 'Assessment', href: '/#assessment' },
  { label: 'About', href: '/#features' },
  { label: 'Contact', href: '/#footer' },
];
const talents = [
  {label:'Arts',category:'Arts'},
  {label:'Sports',category:'Sports (Volleyball & Basketball)'},
  {label:'Martial Arts',category:'Martial Arts (KungFu & Karate)'},
] as const;
const programs = [
  { label: 'Digital Skills', category: 'Digital Skills' },
  { label: 'Website Development', category: 'Website Development' },
  { label: 'Business', category: 'Business / Financial Literacy' },
] as const;
const linkClass = 'inline-flex min-h-7 items-center rounded-sm text-white hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors';
const headingClass = 'font-heading font-semibold mb-2 text-sm text-white';

export default function Footer() {
  const settings=useProgramSettings();
  const { data = defaultSiteSettings } = useSiteSettings();
  const phone = data.contact_phone.replace(/[^+\d]/g, '');
  return (
    <footer id="footer" className="brand-chrome py-3 md:pt-6 md:pb-3 scroll-mt-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,1.2fr)] gap-x-4 gap-y-3 md:gap-y-4 pb-4">
          <div className="min-w-0">
            <Link to="/" className="inline-flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <img src={brafLogo} alt="" className="h-11 w-11 shrink-0 rounded-md object-contain bg-white/95 p-0.5" />
              <span className="font-heading text-lg font-bold"><span className="text-accent">B</span>RAF Ltd</span>
            </Link>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white font-body public-prose">Helping young people in Rwanda discover their abilities, build practical skills and prepare for future opportunities.</p>
            <nav aria-label="Social media" className="flex flex-wrap gap-1 mt-2 -ml-1">
              {socialLinks.map(({ label, href, icon: Icon, brand }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label + ' (opens in a new tab)'} title={label} className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827] group">
                  <span className={brand + ' h-9 w-9 inline-flex items-center justify-center rounded-full text-white group-hover:brightness-110 transition-all'}>
                    <Icon size={19} aria-hidden="true" />
                  </span>
                </a>
              ))}
            </nav>
          </div>
          <nav aria-label="Mobile footer navigation" className="md:hidden border-y border-white/15 divide-y divide-white/15">
            <details className="group">
              <summary className="flex items-center justify-between gap-2 min-h-11 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-heading font-semibold text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">
                Quick Links <ChevronDown size={16} aria-hidden="true" className="shrink-0 group-open:rotate-180 motion-safe:transition-transform"/>
              </summary>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pb-3 text-sm font-body">
                {quickLinks.map(({label,href})=><li key={href} className="min-w-0"><Link to={href} className={linkClass+' min-h-11 break-words'}>{label}</Link></li>)}
              </ul>
            </details>
            <details className="group">
              <summary className="flex items-center justify-between gap-2 min-h-11 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-heading font-semibold text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">
                Programs <ChevronDown size={16} aria-hidden="true" className="shrink-0 group-open:rotate-180 motion-safe:transition-transform"/>
              </summary>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pb-3 text-sm font-body">
                {programs.map(p=><li key={p.category} className="min-w-0"><Link to={programLink(p.category)} className={linkClass+' min-h-11 break-words'}>{settings.find(p.category)?.name??p.label}</Link></li>)}
                <li><Link to="/programs" className={linkClass+' gap-1 min-h-11'}>All programs <ArrowUpRight size={13} aria-hidden="true"/></Link></li>
              </ul>
            </details>
            <details className="group"><summary className="flex items-center justify-between gap-2 min-h-11 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-heading font-semibold text-sm text-white">Talents <ChevronDown size={16} aria-hidden="true" className="shrink-0 group-open:rotate-180"/></summary><ul className="grid grid-cols-2 gap-x-3 gap-y-1 pb-3 text-sm font-body">{talents.map(p=><li key={p.category}><Link to={programLink(p.category)} className={linkClass+' min-h-11'}>{p.label}</Link></li>)}</ul></details>
          </nav>
          <nav aria-label="Footer quick links" className="hidden md:block min-w-0">
            <h2 className={headingClass}>Quick Links</h2>
            <ul className="text-sm font-body">
              {quickLinks.map(({ label, href }) => <li key={href}><Link to={href} className={linkClass}>{label}</Link></li>)}
            </ul>
          </nav>
          <nav aria-label="Footer programs" className="hidden md:block min-w-0 break-words">
            <h2 className={headingClass}>Programs</h2>
            <ul className="text-sm font-body">
              {programs.map(p => <li key={p.category}><Link to={programLink(p.category)} className={linkClass}>{settings.find(p.category)?.name??p.label}</Link></li>)}
              <li><Link to="/programs" className={linkClass+' gap-1'}>All programs <ArrowUpRight size={13} aria-hidden="true"/></Link></li>
            </ul><h2 className={headingClass+' mt-3'}>Talents</h2><ul className="text-sm font-body">{talents.map(p=><li key={p.category}><Link to={programLink(p.category)} className={linkClass}>{p.label}</Link></li>)}</ul>
          </nav>
          <div className="min-w-0">
            <h2 className={headingClass}>Contact</h2>
            <address className="not-italic space-y-1 text-sm text-white font-body">
              <div className="flex items-start gap-2 min-h-7 py-1"><MapPin size={16} className="shrink-0 text-accent mt-0.5" aria-hidden="true"/><span className="break-words min-w-0">{data.contact_location}</span></div>
              <a href={'mailto:'+data.contact_email} className={linkClass+' gap-2 !items-start py-1 max-w-full'}><Mail size={16} className="shrink-0 text-accent mt-0.5" aria-hidden="true"/><span className="break-all">{data.contact_email}</span></a>
              <div><a href={'tel:'+phone} className={linkClass+' gap-2 !items-start py-1'}><Phone size={16} className="shrink-0 text-accent mt-0.5" aria-hidden="true"/><span className="break-words">{data.contact_phone}</span></a></div>
            </address>
          </div>
        </div>
        <div className="flex border-t border-white/15 pt-3 flex-col sm:flex-row flex-wrap justify-between items-center gap-2 text-xs text-white font-body">
          <p>© {new Date().getFullYear()} BRAF Ltd. All rights reserved.</p><WebsiteVisitCounter/>
          <nav aria-label="Legal information" className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link to="/privacy" className={linkClass}>Privacy Policy</Link>
            <Link to="/terms" className={linkClass}>Terms of Service</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
