
import React from 'react';
import { Button } from "@/components/ui/button";
import { ShieldCheck, Lock, Bug } from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Proactive Protection",
    description: "We don't just react to threats; we anticipate them. Our proactive security measures keep you one step ahead of cybercriminals."
  },
  {
    icon: Lock,
    title: "Industry Expertise",
    description: "Our team of certified security professionals has decades of combined experience protecting organizations across various sectors."
  },
  {
    icon: Bug,
    title: "Advanced Technology",
    description: "We leverage cutting-edge security technologies and proprietary tools to provide superior protection for your digital assets."
  }
];

const AboutSection = () => {
  return (
    <section id="about" className="section relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-[#0f172a] bg-cyber-grid bg-[length:40px_40px] opacity-5"></div>
      
      <div className="container-custom relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h2 className="text-white mb-6">Why Choose<br /><span className="text-cyber-300">SecureHaven</span></h2>
            <p className="text-white/70 mb-8">
              For over a decade, we've been at the forefront of cybersecurity, protecting businesses from evolving digital threats. Our expert team combines cutting-edge technology with deep security knowledge to deliver unmatched protection.
            </p>
            <div className="space-y-8">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 h-10 w-10 rounded bg-cyber-500/10 flex items-center justify-center mr-4 text-cyber-400">
                    <feature.icon size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">{feature.title}</h3>
                    <p className="text-white/70 text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button className="btn-primary mt-8">Learn More About Us</Button>
          </div>
          
          <div className="relative">
            <div className="relative z-10 rounded-lg overflow-hidden border-2 border-cyber-700/50 shadow-glow">
              <div className="bg-cyber-900/70 backdrop-blur-sm p-8 relative">
                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { value: "500+", label: "Clients Protected" },
                    { value: "99.9%", label: "Threat Detection" },
                    { value: "24/7", label: "Monitoring" },
                    { value: "10k+", label: "Threats Blocked Monthly" }
                  ].map((stat, i) => (
                    <div key={i} className="text-center p-4 bg-secondary/40 rounded-lg border border-muted/20">
                      <div className="text-2xl font-bold text-cyber-300 mb-1">{stat.value}</div>
                      <div className="text-sm text-white/70">{stat.label}</div>
                    </div>
                  ))}
                </div>
                
                {/* Testimonial */}
                <div className="mt-8 bg-secondary/40 p-4 rounded-lg border border-muted/20">
                  <div className="flex items-center mb-4">
                    <div className="h-10 w-10 rounded-full bg-cyber-800 flex items-center justify-center text-white font-semibold">JD</div>
                    <div className="ml-3">
                      <div className="text-white font-medium">John Doe</div>
                      <div className="text-xs text-white/60">CTO, Tech Corp</div>
                    </div>
                  </div>
                  <p className="text-sm italic text-white/80">
                    "SecureHaven's security expertise has been invaluable for our company. They identified vulnerabilities we weren't aware of and implemented robust protection systems."
                  </p>
                </div>
              </div>
            </div>
            
            {/* Background decorations */}
            <div className="absolute top-1/3 -left-6 h-20 w-20 bg-cyber-500/20 rounded-full blur-xl"></div>
            <div className="absolute bottom-1/4 -right-10 h-32 w-32 bg-cyber-600/20 rounded-full blur-xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
