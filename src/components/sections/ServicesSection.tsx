import React, { useEffect, useRef, useState, useId } from "react";
import { Shield, Code, Server, FileSearch, X } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "motion/react";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import { Button } from "../ui/button";
import { getCalApi } from "@calcom/embed-react";

gsap.registerPlugin(ScrollTrigger);

const servicesData = [
  {
    icon: Shield,
    title: "Cyber Security",

    description:
      "Comprehensive protection against digital threats with advanced monitoring, vulnerability assessments, and incident response.",
    features: [
      "Threat Intelligence",
      "Penetration Testing",
      "Security Assessments",
      "Incident Response",
    ],
    color: "from-cyber-400/20 to-cyber-600/20",
    borderColor: "cyber-500/30",
    calLink: "cybersecurity",
  },
  {
    icon: Code,
    title: "Ethical Hacking",
    description:
      "Proactively identify security vulnerabilities in your systems before malicious actors can exploit them.",
    features: [
      "Vulnerability Assessment",
      "Penetration Testing",
      "Red Team Exercises",
      "Security Validation",
    ],
    color: "from-blue-400/20 to-blue-600/20",
    borderColor: "blue-500/30",
    calLink: "ethical-hacking",
  },
  {
    icon: Server,
    title: "SOC Services",
    description:
      "24/7 security monitoring and threat detection with our advanced Security Operations Center.",
    features: [
      "Continuous Monitoring",
      "Threat Detection",
      "Incident Response",
      "Security Analytics",
    ],
    color: "from-purple-400/20 to-purple-600/20",
    borderColor: "purple-500/30",
    calLink: "soc-security-operation-center",
  },
  {
    icon: FileSearch,
    title: "Digital Forensics",
    description:
      "Expert investigation and analysis of digital evidence for legal proceedings and security incidents.",
    features: [
      "Data Recovery",
      "Incident Investigation",
      "Evidence Analysis",
      "Expert Testimony",
    ],
    color: "from-emerald-400/20 to-emerald-600/20",
    borderColor: "emerald-500/30",
    calLink: "digital-forensics",
  },
];

const ServicesSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState<(typeof servicesData)[number] | null>(
    null
  );
  const id = useId();
  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ namespace: active?.calLink  });
      cal("ui", { hideEventTypeDetails: false, layout: "month_view" });
    })();
  }, [active?.calLink]);
  useEffect(() => {
    // Animate section title and description
    gsap.from(titleRef.current, {
      y: 30,
      opacity: 0,
      duration: 0.8,
      scrollTrigger: {
        trigger: titleRef.current,
        start: "top 80%",
      },
    });

    gsap.from(descRef.current, {
      y: 30,
      opacity: 0,
      duration: 0.8,
      delay: 0.2,
      scrollTrigger: {
        trigger: descRef.current,
        start: "top 80%",
      },
    });

    // Animate cards
    cardRefs.current.forEach((card, index) => {
      gsap.from(card, {
        y: 50,
        opacity: 0,
        duration: 0.8,
        delay: 0.1 * index,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
        },
      });
    });
  }, []);

  useOutsideClick(cardsRef, () => setActive(null));

  return (
    <section
      id="services"
      ref={sectionRef}
      className="section bg-secondary relative scroll-m-24 md:h-screen"
    >
      {/* Background elements */}
      <div className="absolute inset-0 bg-cyber-grid bg-[length:20px_20px] opacity-5"></div>

      {/* Decorative elements */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-cyber-600/10 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute -bottom-32 -left-20 w-72 h-72 bg-gradient-to-tr from-blue-600/10 to-transparent rounded-full blur-3xl"></div>

      <div className="container-custom relative z-10">
        <div className="text-center mb-16">
          <h2
            ref={titleRef}
            className="text-4xl max-w-2xl mx-auto md:text-5xl font-extrabold tracking-tight text-white mb-4"
          >
            Explore our{" "}
            <span className="bg-gradient-to-b from-red-800 to-red-400 text-transparent bg-clip-text">
              COMPREHENSIVE IT SOLUTIONS
            </span>{" "}
          </h2>
          <p ref={descRef} className="text-white/70 text-lg">
            We are a pioneering e-learning platform dedicated to enhancing
            security training through immersive virtual reality experiences. Our
            mission is to empower businesses with innovative VR solutions that
            foster a safer digital environment while providing engaging and
            effective learning opportunities for employees
          </p>
          <span ref={descRef} className="text-red-500">
            [click on the cards to reveal more details]
          </span>
        </div>

        <AnimatePresence>
          {active && (
            <div className="fixed inset-0 grid place-items-center z-[100]">
              <motion.div
                layoutId={`card-${active.title}-${id}`}
                ref={cardsRef}
                className={`w-full p-6 max-w-4xl h-full md:h-fit md:max-h-[90%] backdrop-blur-xl flex flex-col sm:rounded-3xl overflow-hidden bg-gradient-to-br ${active.color} border border-${active.borderColor}`}
              >
                <motion.div
                  layoutId={`icon-${active.title}-${id}`}
                  className="flex justify-center items-center p-4 rounded-xl bg-cyber-500/10 w-fit mb-4 text-cyber-400 border border-cyber-500/20"
                >
                  <active.icon size={64} className="text-cyber-400" />
                </motion.div>
                <X
                  className={`absolute right-6 bg-gray-200 text-black cursor-pointer rounded-full w-8 h-8 p-1`}
                  onClick={() => setActive(null)}
                />

                <div>
                  <div className="flex justify-between items-start">
                    <div className="">
                      <motion.h3
                        layoutId={`title-${active.title}-${id}`}
                        className="font-bold text-neutral-200"
                      >
                        {active.title}
                      </motion.h3>
                      <motion.p
                        layoutId={`description-${active.description}-${id}`}
                        className="text-neutral-400"
                      >
                        {active.description}
                      </motion.p>
                    </div>
                  </div>
                  <div className="pt-4 relative p-4">
                    <motion.div
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-neutral-600 text-xs md:text-sm lg:text-base h-40 md:h-fit pb-10 flex flex-col items-start gap-4 overflow-auto dark:text-neutral-400"
                    >
                      <ul className="space-y-3">
                        {active.features.map((feature, i) => (
                          <li key={i} className="flex items-start">
                            <div className="h-5 w-5 flex-shrink-0 rounded-full bg-cyber-500/20 flex items-center justify-center mr-2 text-cyber-400">
                              <svg
                                className="h-3 w-3"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-white/90">
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  </div>
                  <Button
                    data-cal-namespace={`${active.calLink}`}
                    data-cal-link={`vrsecurity/${active.calLink}`}
                    data-cal-config='{"layout":"month_view"}'
                  >
                    Click me
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {servicesData.map((service, index) => (
            <motion.div
              key={index}
              ref={(el) => (cardRefs.current[index] = el)}
              className="grid-item-hover"
              layoutId={`card-${service.title}-${id}`}
              onClick={() => setActive(service)}
            >
              <Card
                className={`bg-gradient-to-br ${service.color} border cursor-pointer border-${service.borderColor} backdrop-blur-sm h-full relative overflow-hidden`}
              >
                {/* Decorative corner */}
                <div className="absolute top-0 right-0 w-16 h-16 -translate-y-1/2 translate-x-1/2 bg-gradient-to-br from-cyber-400/30 to-transparent rounded-full blur-xl"></div>

                <CardHeader className="pb-2 relative z-10">
                  <div className="h-14 w-14 rounded-xl bg-cyber-500/10 flex items-center justify-center mb-4 text-cyber-400 border border-cyber-500/20">
                    <service.icon size={28} />
                  </div>
                  <CardTitle className="text-2xl font-bold text-white">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2 relative z-10">
                  <CardDescription className="text-white/70 mb-5 text-base">
                    {service.description}
                  </CardDescription>
                  <ul className="space-y-3">
                    {service.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <div className="h-5 w-5 flex-shrink-0 rounded-full bg-cyber-500/20 flex items-center justify-center mr-2 text-cyber-400">
                          <svg
                            className="h-3 w-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-white/90">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                {/* Card highlight border effect */}
                <div className="absolute inset-0 border border-cyber-500/20 rounded-lg pointer-events-none"></div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
