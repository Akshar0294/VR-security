
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { cn } from '@/lib/utils';
import { gsap } from 'gsap';
const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navItemsRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const location = useLocation();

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
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 py-2", 
        isScrolled ? "bg-black/30 backdrop-blur-lg shadow-md" : "bg-transparent"
      )}
    >
      <div className="container-custom flex items-center justify-between">
        <Link to="/" className="flex items-center group" ref={logoRef}>
          <div className="relative size-28 overflow-hidden translate-y-1 translate-x-4 transition-all duration-300 group-hover:scale-110">
            <img src="/logo.svg" alt="Logo" className="h-full w-full object-cover" />
          </div>
          <span className="font-heading text-2xl md:text-3xl font-extrabold text-white">
            <span className="text-cyber-500">VRsecurity</span>
          </span>
        </Link>
        
        {/* Desktop menu */}
        <nav className="hidden md:flex items-center gap-8">
          {[
            { label: "Services", href: "/#services", isSpa: false },
            { label: "About", href: "/#about", isSpa: false },
            { label: "Contact", href: "/#contact", isSpa: false },
            { label: "Verify", href: "/verify", isSpa: true },
          ].map((item, i) => (
            item.isSpa ? (
              <Link
                key={i}
                to={item.href}
                className={cn(
                  "text-md font-medium text-white/90 hover:text-cyber-500 transition-colors relative group",
                  location.pathname === item.href && "text-cyber-500"
                )}
                ref={el => navItemsRef.current[i] = el}
              >
                {item.label}
                <span className={cn(
                  "absolute -bottom-1 left-0 h-0.5 bg-cyber-500 transition-all duration-300",
                  location.pathname === item.href ? "w-full" : "w-0 group-hover:w-full"
                )}></span>
              </Link>
            ) : (
              <a 
                key={i}
                href={item.href} 
                className="text-md font-medium text-white/90 hover:text-cyber-500 transition-colors relative group"
                ref={el => navItemsRef.current[i] = el}
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyber-500 transition-all duration-300 group-hover:w-full"></span>
              </a>
            )
          ))}
         
        </nav>
        
        {/* Mobile menu button */}
        <button 
          className="md:hidden flex h-11 w-11 items-center justify-center rounded-md border border-cyber-700" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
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
            "absolute top-full left-0 right-0 bg-black/90 backdrop-blur-lg shadow-md transition-all duration-300 overflow-hidden md:hidden", 
            mobileMenuOpen ? "max-h-60" : "max-h-0"
          )}
        >
          <div className="container-custom py-4 flex flex-col gap-4">
            {[
              { label: "Services", href: "/#services", isSpa: false },
              { label: "About", href: "/#about", isSpa: false },
              { label: "Contact", href: "/#contact", isSpa: false },
              { label: "Verify", href: "/verify", isSpa: true },
            ].map((item, i) => (
              item.isSpa ? (
                <Link 
                  key={i}
                  to={item.href}
                  className="text-md font-medium text-white/90 hover:text-cyber-500 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ) : (
                <a 
                  key={i}
                  href={item.href}
                  className="text-md font-medium text-white/90 hover:text-cyber-500 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              )
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
