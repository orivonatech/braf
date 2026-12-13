import PublicSeo from '@/components/landing/PublicSeo';
import {homeSeo} from '@/lib/publicSeo';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import PublicReveal from '@/components/landing/PublicReveal';
import ImpactSection from '@/components/landing/ImpactSection';
import SolutionSection from '@/components/landing/SolutionSection';
import AssessmentSection from '@/components/landing/AssessmentSection';
import ProgramsSection from '@/components/landing/ProgramsSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import CommunitySection from '@/components/landing/CommunitySection';
import CTASection from '@/components/landing/CTASection';
import Footer from '@/components/landing/Footer';
import ProjectsSection from '@/components/landing/ProjectsSection';

const Index = () => {
  const {hash,key}=useLocation();
  useEffect(()=>{
    if(!hash) return;
    const id=hash.slice(1);
    const frame=requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:'auto'}));
    return ()=>cancelAnimationFrame(frame);
  },[hash,key]);
  return (
  <>
    <PublicSeo {...homeSeo}/><Navbar />
    <main id="main-content" tabIndex={-1} className="public-motion public-home">
      <HeroSection />
      <PublicReveal><ProgramsSection /></PublicReveal>
      <ImpactSection/>
      <PublicReveal><SolutionSection /></PublicReveal>
      <PublicReveal><AssessmentSection /></PublicReveal>
      <PublicReveal><ProjectsSection /></PublicReveal>
      <PublicReveal><FeaturesSection /></PublicReveal>
      <CommunitySection />
      <PublicReveal><CTASection /></PublicReveal>
    </main>
    <Footer />
  </>
  );
};

export default Index;
