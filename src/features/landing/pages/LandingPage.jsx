import { useEffect } from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import HowItWorksSection from '../components/HowItWorksSection';
import SampleReportSection from '../components/SampleReportSection';
import PracticeModesSection from '../components/PracticeModesSection';
import BenefitsSection from '../components/BenefitsSection';
import CTASection from '../components/CTASection';
import Footer from '../../../components/layout/Footer';

/**
 * User-Centric Landing Page — full light/dark theme adaptation
 */
export default function LandingPage() {
  useEffect(() => {
    document.title = "AMIE — AI Mock Interview Platform";
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Practice real technical and behavioral interviews with instant AI feedback on your answers, speaking pace, and confidence.');
    }
  }, []);

  return (
    <div className="min-h-screen bg-surface-950 text-surface-200 flex flex-col selection:bg-primary-500 selection:text-white transition-colors duration-200">
      <Navbar />
      
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <SampleReportSection />
        <PracticeModesSection />
        <BenefitsSection />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
