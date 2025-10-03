import React from 'react';
import { ResponsiveContainer } from '@/components/responsive/ResponsiveContainer';
import shippedLogo from '@/assets/shipped-s1-logo.png';

export const October3AsSeenIn = () => {
  return (
    <section className="py-16 sm:py-20 lg:py-24 relative">
      <ResponsiveContainer>
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Section Title */}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-center">
            As seen in Shipped Season 1
          </h2>

          {/* Logo and Text - Desktop: side by side, Mobile: stacked */}
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            {/* Shipped S1 Logo */}
            <div className="flex-shrink-0">
              <img 
                src={shippedLogo} 
                alt="Shipped Season 1 Logo" 
                className="w-48 h-auto sm:w-56 lg:w-64"
              />
            </div>

            {/* Text content */}
            <div className="flex-1">
              <p className="text-lg sm:text-xl text-white/90 leading-relaxed text-center lg:text-left px-4 lg:px-0">
                Aimeo.ai emerged from the 6-week global competition featuring nearly 6,000 founders, transforming its concept into a market-ready business app.
              </p>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
