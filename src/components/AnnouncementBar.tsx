
import React from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

const AnnouncementBar = () => {
  return (
    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white text-center py-3 px-4 text-sm shadow-lg">
      <div className="flex flex-col items-center justify-center gap-3 md:hidden">
        <p className="font-medium">
          👋 This project is still under it's very early development. Use a dummy email and details to test it. This is only a demo for proof of concept. Expect more features to be added soon.
        </p>
        <Button
          asChild
          variant="secondary"
          size="sm"
          className="bg-white/90 text-purple-700 hover:bg-white hover:text-purple-800 font-semibold px-4 py-2 rounded-lg shadow-md transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
        >
          <a
            href="https://tally.so/r/waXqGy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Join Waitlist & Take Survey
            <ExternalLink className="w-3 h-3" />
          </a>
        </Button>
      </div>
      <div className="hidden md:block">
        <p className="font-medium">
          👋 This project is still under it's very early development. Use a dummy email and details to test it. This is only a demo for proof of concept. Expect more features to be added soon.
        </p>
      </div>
    </div>
  );
};

export default AnnouncementBar;
