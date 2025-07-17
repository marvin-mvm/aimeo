
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ProfileData } from "@/types/profile";
import { validateProfile } from "@/utils/profileValidation";
import { calculateProfilePoints } from "@/utils/pointsCalculator";
import { useProfileDatabase } from "@/hooks/useProfileDatabase";
import { useLinksDatabase } from "@/hooks/useLinksDatabase";
import { useProjectsDatabase } from "@/hooks/useProjectsDatabase";
import { useProductsDatabase } from "@/hooks/useProductsDatabase";
import { useServicesDatabase } from "@/hooks/useServicesDatabase";
import { useSocialLinksDatabase } from "@/hooks/useSocialLinksDatabase";
import { useWorkPlatformLinksDatabase } from "@/hooks/useWorkPlatformLinksDatabase";

export const useProfileSaver = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { saveProfileToDatabase } = useProfileDatabase();
  const { saveLinksToDatabase } = useLinksDatabase();
  const { saveProjectsToDatabase } = useProjectsDatabase();
  const { saveProductsToDatabase } = useProductsDatabase();
  const { saveServicesToDatabase } = useServicesDatabase();
  const { saveSocialLinksToDatabase } = useSocialLinksDatabase();
  const { saveWorkPlatformLinksToDatabase } = useWorkPlatformLinksDatabase();

  const saveProfile = async (
    profile: ProfileData, 
    profileId: string | null, 
    setProfileId: (id: string) => void
  ): Promise<boolean> => {
    console.log('=== PROFILE SAVE FLOW START ===');
    console.log('Saving profile with links:', (profile as any).links?.map(l => ({ id: l.id, url: l.url })));
    console.log('Saving profile with products:', (profile as any).products?.map(p => ({ id: p.id, title: p.title })));
    console.log('Saving profile with services:', (profile as any).services?.map(s => ({ id: s.id, title: s.title })));
    
    const validation = validateProfile(profile);
    if (!validation.isValid) {
      toast({
        title: "Missing Information",
        description: validation.errorMessage,
        variant: "destructive"
      });
      return false;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      // Save profile to database first
      const currentProfileId = await saveProfileToDatabase(
        profile, 
        profileId, 
        setProfileId, 
        session.user.id
      );

      console.log('Profile saved to database with ID:', currentProfileId);

      // Save links with proper error handling
      const profileLinks = (profile as any).links || [];
      console.log('Saving links to database:', profileLinks.map(l => ({ id: l.id, url: l.url })));
      
      if (profileLinks.length >= 0) { // Changed condition to allow saving even with 0 links (for deletions)
        await saveLinksToDatabase(profileLinks, currentProfileId);
        console.log('Links saved successfully to database');
      }

      // Save projects
      const profileProjects = (profile as any).projects || [];
      if (profileProjects.length > 0) {
        await saveProjectsToDatabase(profileProjects, currentProfileId);
        console.log('Projects saved successfully to database');
      }

      // Save products
      const profileProducts = (profile as any).products || [];
      if (profileProducts.length >= 0) { // Allow saving even with 0 products (for deletions)
        await saveProductsToDatabase(profileProducts, currentProfileId);
        console.log('Products saved successfully to database');
      }

      // Save services
      const profileServices = (profile as any).services || [];
      if (profileServices.length >= 0) { // Allow saving even with 0 services (for deletions)
        await saveServicesToDatabase(profileServices, currentProfileId);
        console.log('Services saved successfully to database');
      }

      // Save social links
      const socialLinks = profile.socialLinks || [];
      await saveSocialLinksToDatabase(socialLinks, currentProfileId);
      console.log('Social links saved successfully to database');

      // Save work platform links
      const workPlatformLinks = profile.workPlatformLinks || [];
      await saveWorkPlatformLinksToDatabase(workPlatformLinks, currentProfileId);
      console.log('Work platform links saved successfully to database');

      console.log('=== PROFILE SAVE FLOW END ===');
      console.log('Profile saved successfully - all operations completed');

      toast({
        title: "Success!",
        description: "Your profile has been saved successfully.",
      });

      return true;

    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save profile. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    saveProfile,
    calculatePoints: calculateProfilePoints
  };
};
