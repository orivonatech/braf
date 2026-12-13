import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import PublicSeo from '@/components/landing/PublicSeo';
import BcdDecoderLab from '@/components/learning/BcdDecoderLab';
import BcdVideoDemonstration from '@/components/learning/BcdVideoDemonstration';
export default function BcdDecoder(){
 useEffect(()=>{window.scrollTo(0,0);},[]);
 return <div className="min-h-screen flex flex-col bg-background">
  <PublicSeo title="BCD decoder virtual laboratory | BRAF Ltd" description="Explore binary inputs, decoder outputs and seven-segment displays." path="/labs/bcd-decoder" noindex/>
  <Navbar/>
  <main className="public-inner-page flex-1 w-full max-w-6xl mx-auto min-w-0 px-4 sm:px-6 pb-8 space-y-4">
   <Link to="/#stem-projects" className="inline-flex items-center gap-2 min-h-11 text-sm text-primary font-medium"><ArrowLeft size={16} aria-hidden="true"/>Back to STEM projects</Link>
   <header className="space-y-2"><p className="text-xs uppercase tracking-wider font-semibold text-primary">STEM · Digital electronics</p><h1 className="font-heading text-2xl sm:text-3xl font-bold">Binary to 7-segment display</h1><p className="text-sm leading-relaxed text-muted-foreground">Explore how four digital inputs become a visible decimal digit. Observe the signal paths, predict the output and verify it against the truth table.</p></header>
   <BcdDecoderLab demonstration={<BcdVideoDemonstration/>}/>
   <Link to="/labs/bcd-decoder/assessment" className="btn-accent inline-flex min-h-11 items-center">Open practice assessment</Link>
   <Link to="/labs" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline">Explore all virtual laboratories</Link>
  </main><Footer/>
 </div>;
}
