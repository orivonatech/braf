import { Link } from 'react-router-dom';
import { Linkedin, Instagram, Youtube } from 'lucide-react';
import brafLogo from '@/assets/braf-logo.png';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';

function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12.04 2a9.92 9.92 0 0 0-8.58 14.9L2 22l5.22-1.37A9.98 9.98 0 1 0 12.04 2Zm0 1.7a8.27 8.27 0 1 1-4.2 15.4l-.32-.19-3.1.82.84-3.02-.21-.33A8.25 8.25 0 0 1 12.04 3.7Zm-3.6 4.1c-.2-.46-.39-.47-.58-.48h-.49c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.74 2.78 4.29 3.78 2.12.84 2.55.67 3.01.63.46-.04 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.3s-1.47-.73-1.7-.81c-.23-.09-.4-.13-.56.12-.17.25-.65.82-.79.99-.15.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.24-.73-.65-1.23-1.46-1.37-1.71-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.55-1.36-.8-1.82Z" />
    </svg>
  );
}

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
            <nav aria-label="Social media" className="flex flex-wrap gap-2 mt-4">
              {[
                { label: 'LinkedIn', href: 'https://www.linkedin.com/in/emilecyiza/', icon: Linkedin },
                { label: 'Instagram', href: 'https://www.instagram.com/cyizaemile/', icon: Instagram },
                { label: 'YouTube', href: 'https://www.youtube.com/@BRAF25', icon: Youtube },
                { label: 'WhatsApp', href: 'https://wa.me/250787390252', icon: WhatsAppIcon },
              ].map(({ label, href, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label + ' (opens in a new tab)'} title={label} className="h-11 w-11 rounded-full bg-primary-foreground/10 inline-flex items-center justify-center text-primary-foreground hover:bg-accent/20 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-foreground transition-colors">
                  <Icon size={20} aria-hidden="true" />
                </a>
              ))}
            </nav>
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
