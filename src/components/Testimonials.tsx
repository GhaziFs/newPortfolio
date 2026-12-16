import React, { useRef, useEffect, useState } from 'react';
import type { Testimonial } from '../types';
import { content } from '../content';
import { bidi } from '../lib/bidi';

import ayaman from "../assets/AyamanAvatar.e721099550b5f9e0e6f4.png";
import knowldgex from "../assets/logoPrev.7f160c313d700b48045c.jpg";

const { testimonials } = content;

const testimonialsData: Testimonial[] = [
  {
    ...testimonials.items.ayman,
    avatar: ayaman,
  },
  {
    ...testimonials.items.salwa,
    avatar: knowldgex,
  },
];

const TestimonialCard: React.FC<{ testimonial: Testimonial; isVisible: boolean; index: number }> = ({ testimonial, isVisible, index }) => (
    <div 
      className={`bg-gray-800/50 p-8 rounded-lg border border-gray-700 flex flex-col items-center text-center transition-all duration-500 hover:-translate-y-1 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
        <img src={testimonial.avatar} alt={testimonial.name} className="w-20 h-20 rounded-full mb-4 border-2 border-teal-400" />
        <p className="text-gray-300 mb-6 flex-grow">{bidi(testimonial.quote)}</p>
        <div>
          <div className="font-bold text-white">{bidi(testimonial.name)}</div>
          <div className="text-sm text-teal-400">{bidi(testimonial.title)}</div>
        </div>
    </div>
);

const Testimonials: React.FC = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);
  
    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        },
        { threshold: 0.2 }
      );
  
      if (sectionRef.current) {
        observer.observe(sectionRef.current);
      }
  
      return () => {
        if (sectionRef.current) {
          // eslint-disable-next-line react-hooks/exhaustive-deps
          observer.unobserve(sectionRef.current);
        }
      };
    }, []);
  return (
    <section 
      id="testimonials" 
      ref={sectionRef} 
      className={`py-20 bg-transparent transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-16 blur-md'}`}
    >
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          <span className="bg-clip-text text-transparent bg-linear-to-l/srgb from-teal-400 to-blue-500">
            {bidi(testimonials.title)}
          </span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonialsData.map((testimonial, index) => (
            <TestimonialCard key={index} testimonial={testimonial} isVisible={isVisible} index={index}/>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;