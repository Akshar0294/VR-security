
import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const ContactSection = () => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real implementation, this would send the form data
    console.log('Form submitted');
  };

  return (
    <section id="contact" className="section bg-secondary">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h2 className="text-white mb-4">Get in Touch</h2>
            <p className="text-white/70 mb-6">
              Ready to strengthen your security posture? Contact us today for a free consultation and learn how we can protect your organization.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="h-10 w-10 rounded bg-cyber-500/10 flex items-center justify-center mr-4 text-cyber-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">Our Headquarters</h3>
                  <p className="text-white/70 text-sm">
                    E-705,<br />
                    Ganesh Glory 11,Jagatpur Road<br />
                    Ahmedabad - 382481
                  </p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="h-10 w-10 rounded bg-cyber-500/10 flex items-center justify-center mr-4 text-cyber-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">Contact Information</h3>
                  <p className="text-white/70 text-sm">
                    Email: info@vrsecurity.in<br />
                    Phone: +91 (931) 347-1845<br />
                    Hours: Mon-Fri, 10am-4pm IST
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-secondary/70 backdrop-blur-sm rounded-lg p-6 border border-muted/30 shadow-glow">
            <h3 className="text-xl font-semibold text-white mb-4">Request a Free Consultation</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-white/70 mb-1">
                    Full Name
                  </label>
                  <Input 
                    id="name"
                    name="name"
                    placeholder="John Doe"
                    required
                    className="bg-muted border-muted/50 text-white placeholder:text-white/50"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-white/70 mb-1">
                    Email Address
                  </label>
                  <Input 
                    id="email"
                    name="email"
                    type="email"
                    placeholder="john@example.com"
                    required
                    className="bg-muted border-muted/50 text-white placeholder:text-white/50"
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-white/70 mb-1">
                  Company Name
                </label>
                <Input 
                  id="company"
                  name="company"
                  placeholder="Your Company"
                  className="bg-muted border-muted/50 text-white placeholder:text-white/50"
                />
              </div>
              
              <div>
                <label htmlFor="service" className="block text-sm font-medium text-white/70 mb-1">
                  Service Interested In
                </label>
                <select 
                  id="service"
                  name="service"
                  className="w-full rounded-md border border-muted/50 bg-muted px-3 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-cyber-500 focus:border-transparent"
                >
                  <option value="" disabled>Select a service</option>
                  <option value="cyber-security">Cyber Security</option>
                  <option value="ethical-hacking">Ethical Hacking</option>
                  <option value="soc">SOC Services</option>
                  <option value="digital-forensics">Digital Forensics</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-white/70 mb-1">
                  Message
                </label>
                <Textarea 
                  id="message"
                  name="message"
                  placeholder="Tell us about your security needs"
                  rows={4}
                  className="bg-muted border-muted/50 text-white placeholder:text-white/50 resize-none"
                />
              </div>
              
              <Button type="submit" className="btn-primary w-full">
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
