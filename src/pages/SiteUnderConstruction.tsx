import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { Construction } from "lucide-react";
import { toast } from "sonner";

const SiteUnderConstruction = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Show notification
    toast.info("Site under construction - Redirecting to homepage...", {
      duration: 2000,
    });

    // Auto redirect after 2 seconds
    const redirectTimer = setTimeout(() => {
      navigate("/", { replace: true });
    }, 2000);

    return () => clearTimeout(redirectTimer);
  }, [navigate]);

  return (
    <ResponsiveLayout className="flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md">
        <div className="flex justify-center">
          <Construction className="h-16 w-16 text-primary animate-pulse" />
        </div>
        <ResponsiveHeading level={1}>Site Under Construction</ResponsiveHeading>
        <ResponsiveParagraph size="lg" className="text-muted-foreground">
          This page is currently being worked on. You'll be redirected to the homepage shortly.
        </ResponsiveParagraph>
        <div className="text-sm text-muted-foreground">
          Redirecting in a moment...
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default SiteUnderConstruction;