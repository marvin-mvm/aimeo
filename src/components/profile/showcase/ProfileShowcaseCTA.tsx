import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";

interface ProfileShowcaseCTAProps {
  profileId?: string;
}

export const ProfileShowcaseCTA = ({ profileId }: ProfileShowcaseCTAProps) => {
  const navigate = useNavigate();
  const [slug, setSlug] = useState<string | null>(null);

  useEffect(() => {
    const fetchSlug = async () => {
      if (!profileId) return;
      
      const { data } = await supabase
        .from('profiles')
        .select('slug')
        .eq('id', profileId)
        .single();
      
      if (data?.slug) {
        setSlug(data.slug);
      }
    };

    fetchSlug();
  }, [profileId]);

  const handleViewProfile = () => {
    if (!profileId) return;
    
    // Use slug if available, fallback to ID
    const identifier = slug || profileId;
    navigate(`/profile/${identifier}`);
  };

  return (
    <Button 
      onClick={handleViewProfile}
      disabled={!profileId}
      className="w-full bg-gradient-to-r from-[hsl(var(--persona-primary))] to-[hsl(var(--persona-primary-light))] hover:from-[hsl(var(--persona-primary-light))] hover:to-[hsl(var(--persona-secondary))] text-[hsl(var(--persona-foreground))] font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
      size="lg"
    >
      <ExternalLink className="h-4 w-4 mr-2" />
      View Public Profile
    </Button>
  );
};