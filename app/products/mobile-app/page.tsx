'use client';

import React, { useState, useEffect, useRef } from 'react';
import { getPath } from "@/utils/helper";
import Navbar from "@/app/navbar";
import Footersection from "@/app/Footersection";
import HoverSection from "@/app/solutions/fintech-startups/hoversection";
import BuildSection from './buildsection';
import StructuralSection from './structuralsection';
import BackgroundSection from './backgroundsection';
import NewCardsSection from './newcardssection';
import NewBackgroundSection from './newbackgroundsection';
import NewPlatformSection from './newplatformsection';
import CanvasSection from './canvassection';
import OrbitCarousel from './orbitCarousel';
import HeroPhoneScreens from './HeroPhoneScreens';

export default function WhiteLabelHero() {
  const [heroVisible, setHeroVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeroVisible(true);
          if (heroRef.current) observer.unobserve(heroRef.current);
        }
      },
      { threshold: 0.05 } // Triggers immediately as the top of the content mounts
    );

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Shared animation helper template string
  const getAnimatedClass = (isVisible: boolean) => 
    `transition-all duration-700 ease-out ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-12 pointer-events-none'
    }`;

  return (
    <div className="bg-white">
      <Navbar />

      <div ref={heroRef} className="w-full">
        <section className="w-full bg-white py-16 md:py-24 px-4 sm:px-6 lg:pl-20 lg:pr-14 font-sans text-slate-900 overflow-hidden">
          <div className="max-w-full mx-auto flex flex-col items-center space-y-12">
            
            {/* CENTERED HEADER, SUBTITLE & CTA */}
            <div className="max-w-5xl text-center space-y-6">
              <h1 
                className={`text-4xl sm:text-5xl lg:text-5xl text-slate-900 font-bold tracking-tight leading-[1.15] ${getAnimatedClass(heroVisible)}`}
                style={{ transitionDelay: '0ms' }}
              >
                Put Your Banking In<br />
                <span className="text-blue-600">Your Customer's Hands.</span>
              </h1>

              <p 
                className={`text-base sm:text-lg text-slate-500 font-normal leading-relaxed max-w-6xl mx-auto ${getAnimatedClass(heroVisible)}`}
                style={{ transitionDelay: '150ms' }}
              >
                Native iOS and Android applications for seamless customer banking experiences. Configure design tokens, choose user journeys, and preview interaction states in real time before deployment review.
              </p>

              <div 
                className={`pt-2 ${getAnimatedClass(heroVisible)}`}
                style={{ transitionDelay: '300ms' }}
              >
                <button
                  type="button"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm sm:text-base px-8 py-4 rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
                >
                  Book demo
                </button>
              </div>
            </div>

            {/* CENTERED HERO GRAPHIC / MOCKUP ASSET */}
            <div 
              className={`w-full overflow-hidden flex justify-center ${getAnimatedClass(heroVisible)}`}
              style={{ transitionDelay: '450ms' }}
            >
              {/* Sized to the photo exactly (760px tall at most), so the screens line up with its phone */}
              <div className="relative w-full max-w-[1692px]">
                <img
                  src={getPath('/products/mobileapp image.png')}
                  alt="White Label Banking Experience Preview"
                  className="block w-full h-auto rounded-3xl"
                  onError={(e) => {
                    // Fallback visual indicator until the image asset is imported
                    e.currentTarget.style.display = "none";
                  }}
                />
                <HeroPhoneScreens />
              </div>
            </div>

          </div>
        </section>
      </div>
      
      <StructuralSection />
      <NewCardsSection />
      <CanvasSection />
      <BuildSection />
      <NewPlatformSection />
      <OrbitCarousel />
      <NewBackgroundSection />
      <HoverSection />
      <BackgroundSection />
      <Footersection />
    </div>
  );
}