import { Link } from 'react-router-dom';
import brafLogo from '@/assets/braf-logo.png';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';

export default function Footer() {
  const { data = defaultSiteSettings } = useSiteSettings();
  return (
    <footer id="footer" className="bg-foreground text-primary-foreground pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <img src={brafLogo} alt="BRAF Ltd" className="h-10 w-10 rounded-md object-contain" />
              <span className="font-heading text-xl font-bold"><span className="text-accent">B</span>RAF Ltd</span>
            </Link>
            <p className="mt-3 text-sm text-primary-foreground/60 font-body">Detecting, developing, and deploying youth talent across Rwanda.</p>
            <div className="flex gap-3 mt-4">
              {[
                { label: 'in', href: 'https://www.linkedin.com/in/emilecyiza/' },
                { label: 'IG', href: 'https://www.instagram.com/cyizaemile/' },
                { label: 'YT', href: 'https://www.youtube.com/@BRAF25' },
                { label: 'WA', href: 'https://wa.me/250787390252' },
              ].map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-primary-foreground/10 flex items-center justify-center text-xs text-primary-foreground/60 hover:bg-accent/20 hover:text-accent transition-colors">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Quick Links</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60 font-body">
              <li><a href="#home">Home</a></li>
              <li><a href="#solution">How It Works</a></li>
              <li><a href="#assessment">Assessment</a></li>
              <li><a href="#features">Features</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Programs</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60 font-body">
              {['Digital Skills', 'Arts & Design', 'Sports & Athletics', 'Business', 'STEM'].map(p => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Contact</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60 font-body">
              <li>{data.contact_location}</li>
              <li>{data.contact_email}</li>
              <li>{data.contact_phone}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-primary-foreground/40 font-body">
          <p>© {new Date().getFullYear()} BRAF Ltd. All rights reserved.</p>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <span className="cursor-pointer hover:text-primary-foreground/60">Privacy Policy</span>
            <span className="cursor-pointer hover:text-primary-foreground/60">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
