
import React from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

const AnnouncementBar = () => {
  return (
    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white text-center py-3 px-4 text-sm shadow-lg">
      <div className="block md:hidden">
        <p className="font-medium text-white">
          🎉 We're now live! Welcome to aimeo.ai - Create your AI persona and start connecting with others.
        </p>
      </div>
      <div className="hidden md:block">
        <p className="font-medium text-white">
          🎉 We're now live! Welcome to aimeo.ai - Create your AI persona and start connecting with others.
        </p>
      </div>
    </div>
  );
};

export default AnnouncementBar;
