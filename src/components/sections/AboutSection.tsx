import React, { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Lock,
  Bug,
  GraduationCap,
  Star,
  StarHalf,
} from "lucide-react";
import { gsap } from "gsap";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const features = [
  {
    icon: ShieldCheck,
    title: "Proactive Learning",
    description:
      "We don't just teach theory; we prepare you for real threats. Our proactive learning approach keeps you ahead in the cybersecurity industry.",
  },
  {
    icon: Lock,
    title: "Industry Expertise",
    description:
      "Our instructors are certified security professionals with decades of combined experience protecting organizations across various sectors.",
  },
  {
    icon: Bug,
    title: "Advanced Technology",
    description:
      "We teach cutting-edge security technologies and provide hands-on labs with proprietary tools for superior practical knowledge.",
  },
];

const studentReviews = [
  {
    name: "Vivek Desai",
    role: "Cybersecurity Analyst , InlighnTech",
    initials: "VD",
    review:
      "VRsecurity's Ethical Hacking certification completely transformed my career. The hands-on labs were incredibly valuable for real-world application.",
    rating: 5,
  },
  {
    name: "Yash Thakur",
    role: "SOC L2",
    initials: "YT",
    review:
      "The SOC certification program provided deep insights that I immediately applied to improve our threat detection processes. Worth every minute invested.",
    rating: 5,
  },
  {
    name: "Priya Patel",
    role: "Digital Forensics Specialist",
    initials: "PP",
    review:
      "As someone transitioning into cybersecurity, the Digital Forensics course gave me the practical skills employers are looking for. I secured a job within weeks of certification.",
    rating: 4.5,
  },
];

const AboutSection = () => {
  const reviewsRef = useRef(null);

  useEffect(() => {
    // Animate reviews when they come into view
    gsap.fromTo(
      reviewsRef.current,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: reviewsRef.current,
          start: "top 80%",
          end: "top 50%",
          toggleActions: "play none none reverse",
        },
      }
    );
  }, []);

  return (
    <section id="about" className="section relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-[#0f172a] bg-cyber-grid bg-[length:40px_40px] opacity-5"></div>

      <div className="container-custom relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h2 className="text-white mb-6 text-4xl font-bold">
              Why Choose
              <br />
              <span className="text-cyber-300 text-5xl">VRsecurity</span>
            </h2>
            <p className="text-white/70 mb-8 text-lg">
              Our e-learning platform offers premier cybersecurity
              certifications, combining expert instruction with hands-on
              practice. Our courses are designed to prepare you for the evolving
              digital security landscape.
            </p>
            <div className="space-y-8">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 h-10 w-10 rounded bg-cyber-500/10 flex items-center justify-center mr-4 text-cyber-400">
                    <feature.icon size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-white/70 text-sm">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Button className="btn-primary mt-8">
              Explore Our Certifications
            </Button>
          </div>

          <div className="relative" ref={reviewsRef}>
            <div className="absolute top-0 left-0 -mt-12 -ml-12">
              <GraduationCap size={60} className="text-cyber-500/20" />
            </div>

            <div className="relative z-10 rounded-lg overflow-hidden border-2 border-cyber-700/50 shadow-glow backdrop-blur-sm">
              <div className="bg-cyber-900/70 backdrop-blur-sm p-8 relative">
                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { value: "50+", label: "Students Certified" },
                    { value: "98%", label: "Completion Rate" },
                    { value: "24/7", label: "Learning Access" },
                    { value: "92%", label: "Employment Success" },
                  ].map((stat, i) => (
                    <div
                      key={i}
                      className="text-center p-4 bg-secondary/40 rounded-lg border border-muted/20 hover:border-cyber-400/30 transition-all duration-300"
                    >
                      <div className="text-2xl font-bold text-cyber-300 mb-1">
                        {stat.value}
                      </div>
                      <div className="text-sm text-white/70">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Student Reviews Carousel */}
                <div className="mt-8">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    Student Reviews{" "}
                    <Star size={16} className="text-cyber-300" />
                  </h3>

                  <Carousel className="w-full">
                    <CarouselContent>
                      {studentReviews.map((review, index) => (
                        <CarouselItem key={index}>
                          <div className="bg-secondary/40 p-5 rounded-lg border border-muted/20">
                            <div className="flex items-center mb-4">
                              <div className="h-10 w-10 rounded-full bg-cyber-800 flex items-center justify-center text-white font-semibold">
                                {review.initials}
                              </div>
                              <div className="ml-3">
                                <div className="text-white font-medium">
                                  {review.name}
                                </div>
                                <div className="text-xs text-white/60">
                                  {review.role}
                                </div>
                              </div>
                            </div>

                            {/* Rating stars */}
                            <div className="flex items-center mb-2">
                              {[...Array(Math.floor(review.rating))].map(
                                (_, i) => (
                                  <Star
                                    key={i}
                                    size={14}
                                    className="text-cyber-300 fill-cyber-300"
                                  />
                                )
                              )}
                              {review.rating % 1 > 0 && (
                                <StarHalf
                                  size={14}
                                  className="text-cyber-300 fill-cyber-300"
                                />
                              )}
                            </div>

                            <p className="text-sm italic text-white/80">
                              "{review.review}"
                            </p>
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <div className="flex justify-center gap-2 mt-4">
                      <CarouselPrevious className="relative inset-auto h-8 w-8 opacity-70 hover:opacity-100" />
                      <CarouselNext className="relative inset-auto h-8 w-8 opacity-70 hover:opacity-100" />
                    </div>
                  </Carousel>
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
