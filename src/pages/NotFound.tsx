import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <ResponsiveLayout className="flex items-center justify-center">
      <div className="text-center space-y-6">
        <ResponsiveHeading level={1} gradient>404</ResponsiveHeading>
        <ResponsiveParagraph size="xl">Oops! Page not found</ResponsiveParagraph>
        <Button asChild variant="default">
          <a href="/">Return to Home</a>
        </Button>
      </div>
    </ResponsiveLayout>
  );
};

export default NotFound;
