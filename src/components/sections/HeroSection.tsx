
import React, { useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { gsap } from 'gsap';
import { Play } from "lucide-react";

const HeroSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  
  // Floating elements
  const floatingEl1Ref = useRef<HTMLDivElement>(null);
  const floatingEl2Ref = useRef<HTMLDivElement>(null);
  const floatingEl3Ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Main content animations
    gsap.from(headingRef.current, { 
      y: 50, 
      opacity: 0, 
      duration: 0.8, 
      delay: 0.5,
      ease: "power3.out" 
    });
    
    gsap.from(descriptionRef.current, {
      y: 30,
      opacity: 0,
      duration: 0.8,
      delay: 0.7,
      ease: "power3.out"
    });
    
    gsap.from(buttonsRef.current?.children, {
      y: 20,
      opacity: 0,
      stagger: 0.2,
      duration: 0.6,
      delay: 0.9,
      ease: "back.out(1.4)"
    });
    
    gsap.from(badgesRef.current?.children, {
      scale: 0.8,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      delay: 1.2,
      ease: "power1.out"
    });
    
    // Floating animations for decorative elements
    const floatingElements = [floatingEl1Ref.current, floatingEl2Ref.current, floatingEl3Ref.current];
    
    floatingElements.forEach((el, index) => {
      if (!el) return;
      
      // Initial animation to fade in
      gsap.fromTo(el, 
        { opacity: 0, scale: 0.8 }, 
        { opacity: 1, scale: 1, duration: 1, delay: 0.5 + (index * 0.2) }
      );
      
      // Continuous floating animation
      gsap.to(el, {
        y: `${10 + (index * 5)}px`,
        duration: 2 + index,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });
  }, []);

  return (
    <section ref={sectionRef} className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-[#0f172a] bg-cyber-grid bg-[length:30px_30px] opacity-10"></div>
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-background to-transparent"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyber-600/20 rounded-full blur-[100px]"></div>
      
      {/* Decorative floating elements */}
      <div ref={floatingEl1Ref} className="absolute top-[15%] right-[10%] w-32 h-32 bg-cyber-500/10 rounded-full border border-cyber-400/20 backdrop-blur-sm"></div>
      <div ref={floatingEl2Ref} className="absolute bottom-[20%] left-[8%] w-24 h-24 bg-cyber-600/10 rounded-full border border-cyber-400/20 backdrop-blur-sm"></div>
      <div ref={floatingEl3Ref} className="absolute top-[35%] left-[15%] w-16 h-16 bg-cyber-400/10 rounded-full border border-cyber-400/20 backdrop-blur-sm"></div>
      
      {/* Cyber grid lines */}
      <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-transparent via-cyber-500/20 to-transparent"></div>
      <div className="absolute right-0 top-0 h-full w-1 bg-gradient-to-b from-transparent via-cyber-500/20 to-transparent"></div>
      
      <div className="container-custom relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <h1 ref={headingRef} className="text-white mb-6 leading-tight font-extrabold tracking-tighter">
            Secure Your Digital Future
            <span className="block text-cyber-300 mt-2 text-5xl md:text-6xl lg:text-7xl">With Expert Protection</span>
          </h1>
          <p ref={descriptionRef} className="text-lg md:text-xl text-white/70 mb-8 max-w-2xl mx-auto">
            Comprehensive cybersecurity solutions tailored to protect your organization from evolving threats. Stay ahead of attackers with our advanced security services.
          </p>
          <div ref={buttonsRef} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button className="btn-primary w-full sm:w-auto text-md px-8 font-medium">Get Protected Now</Button>
            <Button variant="outline" className="btn-secondary w-full sm:w-auto group">
              <Play size={18} className="mr-2 transition-transform duration-300 group-hover:translate-x-1" />
              <span>Watch Demo</span>
            </Button>
          </div>
          
          <div ref={badgesRef} className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {[
              { icon: '🔒', text: 'ISO 27001 Certified' },
              { icon: '🛡️', text: 'NIST Compliant' },
              { icon: '⏱️', text: '24/7 Protection' },
              { icon: '🔍', text: '99.9% Threat Detection' }
            ].map((item, i) => (
              <div key={i} className="bg-secondary/50 backdrop-blur-sm p-3 rounded-lg border border-muted/30 transition-all duration-300 hover:border-cyber-400/50 hover:bg-secondary/70">
                <span className="text-xl block mb-1">{item.icon}</span>
                <p className="text-sm font-medium text-white/80">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Visual representation of security */}
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-full max-w-5xl h-4 bg-cyber-800/50 rounded-full blur-xl"></div>
      </div>
    </section>
  );
};

export default HeroSection;
