import { useFacebookPixel } from "@/hooks/useFacebookPixel";

interface FacebookPixelProviderProps {
  children: React.ReactNode;
}

export const FacebookPixelProvider = ({ children }: FacebookPixelProviderProps) => {
  // This will automatically track page views
  useFacebookPixel();
  
  return <>{children}</>;
};