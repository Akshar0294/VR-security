
import React, { useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import ServicesSection from '@/components/sections/ServicesSection';
import AboutSection from '@/components/sections/AboutSection';
import StudentReviewsSection from '@/components/sections/StudentReviewsSection';
import ContactSection from '@/components/sections/ContactSection';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  useEffect(() => {
    // Setup smooth scrolling between sections
    const sections = document.querySelectorAll('section');
    
    sections.forEach((section, index) => {
      // Create a reveal animation for each section
      gsap.fromTo(
        section,
        { 
          opacity: index === 0 ? 1 : 0.6, 
          y: index === 0 ? 0 : 30 
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            end: "top 30%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });
    
    // Initialize page with a loading animation
    const tl = gsap.timeline();
    tl.to('body', { opacity: 1, duration: 0.6, ease: "power2.inOut" });
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Header />
      <main>
        <HeroSection />
        <ServicesSection />
        <AboutSection />
        <StudentReviewsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
