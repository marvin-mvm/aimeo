import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FacebookPixelEvents } from '@/utils/facebookPixel';

// Hook to automatically track page views
export const useFacebookPixel = () => {
  const location = useLocation();

  useEffect(() => {
    // Track page view whenever route changes
    FacebookPixelEvents.pageView();
  }, [location.pathname]);

  return FacebookPixelEvents;
};