
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { SocialLink } from "@/types/profile";

export const useSocialLinkVerification = (socialLinks: SocialLink[], updateSocialLink: (id: string, field: keyof SocialLink, value: string) => void) => {
  const [generatingCodes, setGeneratingCodes] = useState<Set<string>>(new Set());
  const [verifyingLinks, setVerifyingLinks] = useState<Set<string>>(new Set());
  const [checkingStatus, setCheckingStatus] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Check for pending verifications on component mount
  useEffect(() => {
    const pendingLinks = socialLinks.filter(link => link.verification_status === 'pending');
    if (pendingLinks.length > 0) {
      // Check status of pending links periodically
      const interval = setInterval(() => {
        checkVerificationStatus(pendingLinks);
      }, 30000); // Check every 30 seconds

      return () => clearInterval(interval);
    }
  }, [socialLinks]);

  const checkVerificationStatus = async (pendingLinks: SocialLink[]) => {
    for (const link of pendingLinks) {
      if (checkingStatus.has(link.id)) continue;

      setCheckingStatus(prev => new Set(prev).add(link.id));

      try {
        const { data, error } = await supabase
          .from('social_links')
          .select('verification_status, verification_date')
          .eq('id', link.id)
          .single();

        if (!error && data) {
          if (data.verification_status !== link.verification_status) {
            // Status has changed, update the local state
            updateSocialLink(link.id, 'verification_status', data.verification_status);
            
            if (data.verification_status === 'verified') {
              toast({
                title: "Verification Successful! 🎉",
                description: `Your ${link.platform} profile has been verified successfully.`,
              });
            } else if (data.verification_status === 'failed') {
              toast({
                title: "Verification Failed",
                description: `We couldn't find the verification code on your ${link.platform} profile. Please ensure the code is added to your post comment and try again.`,
                variant: "destructive"
              });
            }
          }
        }
      } catch (error) {
        console.error('Error checking verification status:', error);
      } finally {
        setCheckingStatus(prev => {
          const newSet = new Set(prev);
          newSet.delete(link.id);
          return newSet;
        });
      }
    }
  };

  const handleGenerateCode = async (link: SocialLink) => {
    if (!link.url || !link.platform) {
      toast({
        title: "Missing Information",
        description: "Please fill in both platform and URL before generating a code",
        variant: "destructive"
      });
      return;
    }

    if (link.platform === 'Facebook') {
      // Validate Facebook profile URL
      if (!link.url.match(/^https?:\/\/(www\.|web\.|m\.)?facebook\.com\/.+/i)) {
        toast({
          title: "Invalid Profile URL",
          description: "Please enter a valid Facebook profile URL (e.g., https://facebook.com/yourprofile)",
          variant: "destructive"
        });
        return;
      }

      console.log('Generating verification code for profile:', link.url);
      setGeneratingCodes(prev => new Set(prev).add(link.id));

      try {
        const { data, error } = await supabase.functions.invoke('verify-social-link', {
          body: {
            socialLinkId: link.id,
            platform: link.platform,
            profileUrl: link.url,
            action: 'generate_code'
          }
        });

        if (error) {
          console.error('Code generation error:', error);
          toast({
            title: "Code Generation Failed",
            description: "Unable to generate verification code. Please check your connection and try again.",
            variant: "destructive"
          });
          return;
        }

        // Update the link with the generated code
        if (data.verification_code) {
          updateSocialLink(link.id, 'verification_code', data.verification_code);
          updateSocialLink(link.id, 'verification_status', 'code_generated');

          toast({
            title: "Verification Code Generated! 📋",
            description: "Copy the code and add it as a comment on your public Facebook post.",
          });
        }

      } catch (error) {
        console.error('Code generation error:', error);
        toast({
          title: "Code Generation Failed",
          description: "Unable to generate verification code. Please check your connection and try again.",
          variant: "destructive"
        });
      } finally {
        setGeneratingCodes(prev => {
          const newSet = new Set(prev);
          newSet.delete(link.id);
          return newSet;
        });
      }
    } else {
      toast({
        title: "Platform Not Supported",
        description: "Verification is currently only available for Facebook profiles. Support for other platforms coming soon.",
        variant: "destructive"
      });
    }
  };

  const handleVerification = async (link: SocialLink) => {
    if (!link.verification_code || !link.post_url) {
      toast({
        title: "Missing Information",
        description: "Please ensure you have generated a code and provided the post URL",
        variant: "destructive"
      });
      return;
    }

    // Validate Facebook post URL
    if (!link.post_url.match(/^https?:\/\/(www\.|web\.|m\.)?facebook\.com\/.+/i)) {
      toast({
        title: "Invalid Post URL",
        description: "Please enter a valid Facebook post URL where you added the verification code",
        variant: "destructive"
      });
      return;
    }

    console.log('Starting verification for:', link.url, 'with post:', link.post_url);
    setVerifyingLinks(prev => new Set(prev).add(link.id));

    try {
      const { data, error } = await supabase.functions.invoke('verify-social-link', {
        body: {
          socialLinkId: link.id,
          platform: link.platform,
          profileUrl: link.url,
          postUrl: link.post_url,
          action: 'verify'
        }
      });

      if (error) {
        console.error('Verification error:', error);
        toast({
          title: "Verification Failed",
          description: "Unable to complete verification. Please check your connection and try again.",
          variant: "destructive"
        });
        return;
      }

      // Update the link with verification results
      updateSocialLink(link.id, 'verification_status', data.status);

      if (data.status === 'pending') {
        toast({
          title: "Verification Started",
          description: "We're checking for your verification code. This may take a few minutes.",
        });
      } else if (data.status === 'failed') {
        toast({
          title: "Verification Failed",
          description: data.message || "Unable to find the verification code in your post.",
          variant: "destructive"
        });
      }

    } catch (error) {
      console.error('Verification error:', error);
      toast({
        title: "Verification Failed",
        description: "Unable to complete verification. Please check your connection and try again.",
        variant: "destructive"
      });
    } finally {
      setVerifyingLinks(prev => {
        const newSet = new Set(prev);
        newSet.delete(link.id);
        return newSet;
      });
    }
  };

  return {
    generatingCodes,
    verifyingLinks,
    handleGenerateCode,
    handleVerification
  };
};
