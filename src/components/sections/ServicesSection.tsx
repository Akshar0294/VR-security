
import React from 'react';
import { Shield, Code, Server, FileSearch } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const servicesData = [
  {
    icon: Shield,
    title: "Cyber Security",
    description: "Comprehensive protection against digital threats with advanced monitoring, vulnerability assessments, and incident response.",
    features: ["Threat Intelligence", "Penetration Testing", "Security Assessments", "Incident Response"]
  },
  {
    icon: Code,
    title: "Ethical Hacking",
    description: "Proactively identify security vulnerabilities in your systems before malicious actors can exploit them.",
    features: ["Vulnerability Assessment", "Penetration Testing", "Red Team Exercises", "Security Validation"]
  },
  {
    icon: Server,
    title: "SOC Services",
    description: "24/7 security monitoring and threat detection with our advanced Security Operations Center.",
    features: ["Continuous Monitoring", "Threat Detection", "Incident Response", "Security Analytics"]
  },
  {
    icon: FileSearch,
    title: "Digital Forensics",
    description: "Expert investigation and analysis of digital evidence for legal proceedings and security incidents.",
    features: ["Data Recovery", "Incident Investigation", "Evidence Analysis", "Expert Testimony"]
  }
];

const ServicesSection = () => {
  return (
    <section id="services" className="section bg-secondary">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-white mb-4">Our Security Services</h2>
          <p className="text-white/70">
            Comprehensive protection for your organization with our specialized security services tailored to modern threats.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {servicesData.map((service, index) => (
            <div 
              key={index} 
              className="grid-item-hover"
              data-aos="fade-up"
              data-aos-delay={index * 100}
            >
              <Card className="bg-secondary border border-muted/30 h-full">
                <CardHeader className="pb-2">
                  <div className="h-12 w-12 rounded-lg bg-cyber-500/10 flex items-center justify-center mb-4 text-cyber-400">
                    <service.icon size={24} />
                  </div>
                  <CardTitle className="text-xl text-white">{service.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  <CardDescription className="text-white/70 mb-5">{service.description}</CardDescription>
                  <ul className="space-y-2">
                    {service.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <svg className="h-5 w-5 mr-2 text-cyber-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-sm text-white/80">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
