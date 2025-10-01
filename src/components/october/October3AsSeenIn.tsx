import React from 'react';
import { ResponsiveContainer } from '@/components/responsive/ResponsiveContainer';
import shippedLogo from '@/assets/shipped-s1-logo.png';

export const October3AsSeenIn = () => {
  return (
    <section className="py-16 sm:py-20 lg:py-24 relative">
      <ResponsiveContainer>
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Shipped S1 Logo */}
          <div className="flex justify-center">
            <img 
              src={shippedLogo} 
              alt="Shipped Season 1 Logo" 
              className="w-48 h-auto sm:w-56 lg:w-64"
            />
          </div>

          {/* Text content */}
          <div className="space-y-4">
            <p className="text-lg sm:text-xl text-white/90 leading-relaxed px-4">
              As seen in <span className="font-semibold text-white">Shipped Season 1</span>. Aimeo.ai emerged from the intense 6-week global competition where founders transform mere concepts into market-ready business apps.
            </p>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
