
import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-secondary py-10 border-t border-muted">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <a href="/" className="flex items-center gap-2 mb-4">
              <div className="relative h-8 w-8 overflow-hidden">
                <div className="absolute inset-0 bg-cyber-500 rounded-sm rotate-45 transform origin-bottom-left"></div>
                <div className="absolute inset-0 border-2 border-cyber-200 rounded-sm"></div>
              </div>
              <span className="font-heading text-xl font-bold text-white">SecureHaven</span>
            </a>
            <p className="text-sm text-white/70 max-w-md">
              Protecting your digital assets with advanced cybersecurity solutions. 
              Our team of experts is dedicated to keeping your organization safe from threats.
            </p>
            <div className="flex mt-4 space-x-4">
              <a href="#" className="text-white/70 hover:text-cyber-300">
                <span className="sr-only">Twitter</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
                </svg>
              </a>
              <a href="#" className="text-white/70 hover:text-cyber-300">
                <span className="sr-only">LinkedIn</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd"></path>
                </svg>
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Services</h3>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="text-white/70 hover:text-cyber-300">Cyber Security</a></li>
              <li><a href="#" className="text-white/70 hover:text-cyber-300">Ethical Hacking</a></li>
              <li><a href="#" className="text-white/70 hover:text-cyber-300">SOC Services</a></li>
              <li><a href="#" className="text-white/70 hover:text-cyber-300">Digital Forensics</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Company</h3>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="text-white/70 hover:text-cyber-300">About Us</a></li>
              <li><a href="#" className="text-white/70 hover:text-cyber-300">Careers</a></li>
              <li><a href="#" className="text-white/70 hover:text-cyber-300">Blog</a></li>
              <li><a href="#" className="text-white/70 hover:text-cyber-300">Contact</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-10 pt-6 border-t border-muted/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p className="text-sm text-white/50">
            &copy; {currentYear} SecureHaven. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-white/50 hover:text-cyber-300">Privacy Policy</a>
            <a href="#" className="text-sm text-white/50 hover:text-cyber-300">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
