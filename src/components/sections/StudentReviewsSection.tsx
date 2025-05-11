
import React, { useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Star, StarHalf, MessageSquareQuote } from "lucide-react";
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface Review {
  id: number;
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
  course: string;
}

const reviews: Review[] = [
  {
    id: 1,
    name: "Emma Rodriguez",
    role: "Network Security Engineer",
    avatar: "/placeholder.svg",
    content: "The Certified Ethical Hacker course completely transformed my approach to network security. The hands-on labs provided real-world scenarios that I now face daily in my job.",
    rating: 5,
    course: "Certified Ethical Hacker"
  },
  {
    id: 2,
    name: "David Chen",
    role: "Security Operations Analyst",
    avatar: "/placeholder.svg",
    content: "VRsecurity's SIEM Mastery course gave me practical skills that immediately improved our threat detection capabilities. The instructors' industry experience made all the difference.",
    rating: 4.5,
    course: "SIEM Mastery"
  },
  {
    id: 3,
    name: "Sophia Williams",
    role: "Cybersecurity Consultant",
    avatar: "/placeholder.svg",
    content: "Having tried multiple platforms, VRsecurity stands out with their immersive learning approach. The Penetration Testing course prepared me for real-world challenges far better than any textbook.",
    rating: 5,
    course: "Advanced Penetration Testing"
  },
  {
    id: 4,
    name: "Marcus Johnson",
    role: "IT Security Specialist",
    avatar: "/placeholder.svg",
    content: "The incident response training helped me develop a structured approach to security breaches. I've implemented several protocols from the course at my company.",
    rating: 4.5,
    course: "Incident Response Management"
  },
  {
    id: 5,
    name: "Aisha Patel",
    role: "Cloud Security Engineer",
    avatar: "/placeholder.svg",
    content: "The Cloud Security Architecture certification was incredibly comprehensive. It covered AWS, Azure, and GCP security models in depth, which has been invaluable in my multi-cloud environment.",
    rating: 5,
    course: "Cloud Security Architecture"
  },
];

const StudentReviewsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    // Animation for the section
    if (sectionRef.current) {
      gsap.fromTo(
        sectionRef.current.querySelectorAll('.review-card'),
        { 
          opacity: 0,
          y: 30
        },
        { 
          opacity: 1,
          y: 0,
          stagger: 0.2,
          duration: 0.8,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            end: "top 30%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }
  }, []);

  // Render stars based on rating
  const renderRating = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`star-${i}`} className="h-4 w-4 fill-cyber-500 text-cyber-500" />);
    }

    if (hasHalfStar) {
      stars.push(<StarHalf key="half-star" className="h-4 w-4 fill-cyber-500 text-cyber-500" />);
    }

    return stars;
  };

  return (
    <section 
      id="student-reviews" 
      ref={sectionRef} 
      className="section relative overflow-hidden bg-black py-16 md:py-24"
    >
      {/* Background elements */}
      <div className="absolute inset-0 cyber-grid opacity-5"></div>
      <div className="absolute top-0 left-0 h-64 w-64 bg-cyber-700/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-0 right-0 h-80 w-80 bg-cyber-600/10 rounded-full blur-[120px]"></div>
      
      <div className="container-custom relative z-10">
        <div className="flex flex-col items-center text-center mb-12">
          <div className="inline-flex items-center justify-center p-2 bg-cyber-900/50 rounded-full mb-4">
            <MessageSquareQuote className="h-6 w-6 text-cyber-500" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Student <span className="text-cyber-500">Success</span> Stories
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto">
            Hear from our certified cybersecurity professionals about how VRsecurity's programs accelerated their careers and enhanced their technical capabilities.
          </p>
        </div>
        
        {/* Review stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-12">
          {[
            { value: "4.9", label: "Average Rating" },
            { value: "93%", label: "Career Advancement" },
            { value: "7K+", label: "Certified Students" },
            { value: "96%", label: "Completion Rate" }
          ].map((stat, i) => (
            <div 
              key={i} 
              className="bg-secondary/30 rounded-lg p-4 text-center border border-cyber-800 hover:border-cyber-500/50 transition-all duration-300 pulse"
            >
              <div className="text-2xl md:text-3xl font-bold text-cyber-500 mb-1">{stat.value}</div>
              <div className="text-sm text-white/70">{stat.label}</div>
            </div>
          ))}
        </div>
        
        {/* Reviews carousel */}
        <div className="mx-auto max-w-7xl">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {reviews.map((review) => (
                <CarouselItem key={review.id} className="pl-4 sm:basis-1/2 lg:basis-1/3">
                  <div className="p-1">
                    <Card className="review-card border-cyber-800 bg-secondary/30 hover:border-cyber-500/50 transition-all duration-500 h-full cyber-border">
                      <CardContent className="p-6">
                        <div className="flex flex-col h-full">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center">
                              <Avatar className="h-10 w-10 border-2 border-cyber-500/50">
                                <AvatarImage src={review.avatar} alt={review.name} />
                                <AvatarFallback className="bg-cyber-800 text-white">
                                  {review.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div className="ml-3">
                                <h4 className="font-medium text-white">{review.name}</h4>
                                <p className="text-xs text-white/60">{review.role}</p>
                              </div>
                            </div>
                            <div className="flex">
                              {renderRating(review.rating)}
                            </div>
                          </div>
                          
                          <div className="mt-2 flex-1">
                            <p className="text-white/80 text-sm italic mb-4">"{review.content}"</p>
                            <div className="text-xs font-semibold inline-flex items-center text-cyber-400 mt-auto">
                              Course: {review.course}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="flex justify-center gap-2 mt-8">
              <CarouselPrevious className="relative inset-auto bg-cyber-900/50 border-cyber-700 hover:bg-cyber-800 hover:border-cyber-500" />
              <CarouselNext className="relative inset-auto bg-cyber-900/50 border-cyber-700 hover:bg-cyber-800 hover:border-cyber-500" />
            </div>
          </Carousel>
        </div>
        
        {/* Overall rating */}
        <div className="mt-16 py-8 px-6 md:px-10 rounded-lg border border-cyber-800 bg-secondary/30 cyber-border max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-2">Overall Student Satisfaction</h3>
              <p className="text-white/70 mb-6">Based on over 1,200 student reviews across all certification programs</p>
              <div className="space-y-3">
                {[
                  { label: "Course Content", value: 92 },
                  { label: "Instructor Quality", value: 96 },
                  { label: "Practical Application", value: 94 },
                  { label: "Career Impact", value: 90 }
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{item.label}</span>
                      <span className="font-medium text-cyber-400">{item.value}%</span>
                    </div>
                    <Slider
                      defaultValue={[item.value]}
                      max={100}
                      step={1}
                      disabled={true}
                      className="cursor-default"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center">
              <div className="inline-block rounded-full p-1 bg-cyber-900 border-4 border-cyber-600/30">
                <div className="rounded-full bg-cyber-800 p-8 text-center">
                  <div className="text-6xl font-bold text-cyber-500 mb-1">4.9</div>
                  <div className="flex justify-center my-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-5 w-5 ${i < 4 ? "fill-cyber-500 text-cyber-500" : "fill-cyber-500/50 text-cyber-500/50"}`} />
                    ))}
                  </div>
                  <div className="text-sm text-white/70">out of 5 stars</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentReviewsSection;
