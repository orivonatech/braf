import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import ProblemSection from '@/components/landing/ProblemSection';
import SolutionSection from '@/components/landing/SolutionSection';
import AssessmentSection from '@/components/landing/AssessmentSection';
import ProgramsSection from '@/components/landing/ProgramsSection';
import DashboardPreview from '@/components/landing/DashboardPreview';
import FeaturesSection from '@/components/landing/FeaturesSection';
import ImpactSection from '@/components/landing/ImpactSection';
import TestimonialsSection from '@/components/landing/TestimonialsSection';
import CTASection from '@/components/landing/CTASection';
import Footer from '@/components/landing/Footer';
import ProjectsSection from '@/components/landing/ProjectsSection';

const Index = () => (
  <>
    <Navbar />
    <HeroSection />
    <ProblemSection />
    <SolutionSection />
    <ProgramsSection />
    <ProjectsSection />
    <AssessmentSection />
    <DashboardPreview />
    <FeaturesSection />
    <ImpactSection />
    <TestimonialsSection />
    <CTASection />
    <Footer />
  </>
);

export default Index;
