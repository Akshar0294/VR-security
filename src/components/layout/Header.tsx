
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { cn } from '@/lib/utils';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 py-4",
        isScrolled ? "bg-background/90 backdrop-blur-lg shadow-md" : "bg-transparent"
      )}
    >
      <div className="container-custom flex items-center justify-between">
        <a href="/" className="flex items-center gap-2">
          <div className="relative h-8 w-8 overflow-hidden">
            <div className="absolute inset-0 bg-cyber-500 rounded-sm rotate-45 transform origin-bottom-left"></div>
            <div className="absolute inset-0 border-2 border-cyber-200 rounded-sm"></div>
          </div>
          <span className="font-heading text-xl md:text-2xl font-bold text-white">SecureHaven</span>
        </a>
        
        {/* Desktop menu */}
        <nav className="hidden md:flex items-center gap-6">
          <a href="#services" className="text-sm text-white/90 hover:text-cyber-300 transition-colors">Services</a>
          <a href="#about" className="text-sm text-white/90 hover:text-cyber-300 transition-colors">About</a>
          <a href="#contact" className="text-sm text-white/90 hover:text-cyber-300 transition-colors">Contact</a>
          <Button className="btn-primary">Get Started</Button>
        </nav>
        
        {/* Mobile menu button */}
        <button 
          className="md:hidden flex h-11 w-11 items-center justify-center rounded-md border border-cyber-700"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("transition-all", mobileMenuOpen ? "rotate-90" : "")}>
            {mobileMenuOpen ? (
              <path d="M18 6 6 18M6 6l12 12"></path>
            ) : (
              <path d="M4 12h16M4 6h16M4 18h16"></path>
            )}
          </svg>
        </button>
        
        {/* Mobile menu */}
        <div className={cn(
          "absolute top-full left-0 right-0 bg-background/90 backdrop-blur-lg shadow-md transition-all duration-300 overflow-hidden md:hidden",
          mobileMenuOpen ? "max-h-60" : "max-h-0"
        )}>
          <div className="container-custom py-4 flex flex-col gap-4">
            <a href="#services" className="text-sm text-white/90 hover:text-cyber-300 transition-colors" onClick={() => setMobileMenuOpen(false)}>Services</a>
            <a href="#about" className="text-sm text-white/90 hover:text-cyber-300 transition-colors" onClick={() => setMobileMenuOpen(false)}>About</a>
            <a href="#contact" className="text-sm text-white/90 hover:text-cyber-300 transition-colors" onClick={() => setMobileMenuOpen(false)}>Contact</a>
            <Button className="btn-primary w-full">Get Started</Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
