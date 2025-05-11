
import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { cn } from '@/lib/utils';
import { gsap } from 'gsap';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navItemsRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    
    // Animate header elements on load
    gsap.from(headerRef.current, { 
      y: -50, 
      opacity: 0, 
      duration: 0.8, 
      ease: "power3.out"
    });
    
    gsap.from(logoRef.current, { 
      scale: 0.8,
      opacity: 0,
      duration: 0.6,
      delay: 0.2,
      ease: "back.out(1.7)" 
    });
    
    navItemsRef.current.forEach((item, index) => {
      gsap.from(item, { 
        y: -20,
        opacity: 0,
        duration: 0.4,
        delay: 0.3 + (index * 0.1),
        ease: "power2.out"
      });
    });
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      ref={headerRef}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 py-4", 
        isScrolled ? "bg-background/90 backdrop-blur-lg shadow-md" : "bg-transparent"
      )}
    >
      <div className="container-custom flex items-center justify-between">
        <a href="/" className="flex items-center gap-3 group" ref={logoRef}>
          <div className="relative h-10 w-10 overflow-hidden transition-all duration-300 group-hover:scale-110">
            <div className="absolute inset-0 bg-cyber-500 rounded-sm rotate-45 transform origin-bottom-left shadow-glow"></div>
            <div className="absolute inset-0 border-2 border-cyber-200 rounded-sm"></div>
          </div>
          <span className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            VR<span className="text-cyber-300">security</span>
          </span>
        </a>
        
        {/* Desktop menu */}
        <nav className="hidden md:flex items-center gap-8">
          {["Services", "About", "Contact"].map((item, i) => (
            <a 
              key={i}
              href={`#${item.toLowerCase()}`} 
              className="text-md font-medium text-white/90 hover:text-cyber-300 transition-colors relative group"
              ref={el => navItemsRef.current[i] = el}
            >
              {item}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyber-400 transition-all duration-300 group-hover:w-full"></span>
            </a>
          ))}
          <Button 
            className="btn-primary font-medium text-md" 
          >
            Get Started
          </Button>
        </nav>
        
        {/* Mobile menu button */}
        <button 
          className="md:hidden flex h-11 w-11 items-center justify-center rounded-md border border-cyber-700" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          ref={buttonRef}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={cn("transition-all", mobileMenuOpen ? "rotate-90" : "")}
          >
            {mobileMenuOpen ? 
              <path d="M18 6 6 18M6 6l12 12"></path> : 
              <path d="M4 12h16M4 6h16M4 18h16"></path>
            }
          </svg>
        </button>
        
        {/* Mobile menu */}
        <div 
          className={cn(
            "absolute top-full left-0 right-0 bg-background/90 backdrop-blur-lg shadow-md transition-all duration-300 overflow-hidden md:hidden", 
            mobileMenuOpen ? "max-h-60" : "max-h-0"
          )}
        >
          <div className="container-custom py-4 flex flex-col gap-4">
            {["Services", "About", "Contact"].map((item, i) => (
              <a 
                key={i}
                href={`#${item.toLowerCase()}`}
                className="text-md font-medium text-white/90 hover:text-cyber-300 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </a>
            ))}
            <Button className="btn-primary w-full font-medium">Get Started</Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
