import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const ProfileSetupInstructions = () => {
  const navigate = useNavigate();

  return (
    <div className="text-center py-12 max-w-3xl mx-auto px-4">
      <User className="w-16 h-16 text-[hsl(var(--tt-muted-text))] mx-auto mb-6" />
      
      <h2 className="text-3xl font-bold text-[hsl(var(--tt-primary-dark))] mb-6">
        Complete Your Profile
      </h2>
      
      <div className="bg-[hsl(var(--tt-background))]/80 border border-[hsl(var(--tt-border))] rounded-lg p-8 mb-8 text-left">
        <p className="text-[hsl(var(--tt-muted-text))] mb-6 text-lg">
          To view your personalized AI Chatbot and shareable profile, please complete the following steps:
        </p>
        
        <ul className="space-y-4 text-[hsl(var(--tt-muted-text))]">
          <li className="flex items-start gap-3">
            <span className="font-semibold text-[hsl(var(--tt-primary))] min-w-[24px]">1.</span>
            <span>
              <strong className="text-[hsl(var(--tt-primary-dark))]">Complete Your Profile:</strong> Go to the 'Profile' page in your dashboard and fill in your account details first and don't forget to generate AI Persona and AI Summary. This step is necessary to view and activate your personalized AI Chatbot (My Aimeo Bot).
            </span>
          </li>
          
          <li className="flex items-start gap-3">
            <span className="font-semibold text-[hsl(var(--tt-primary))] min-w-[24px]">2.</span>
            <span>
              <strong className="text-[hsl(var(--tt-primary-dark))]">Make Profile Public:</strong> Your profile is set to Private by default. Toggle this option ON in the 'Settings' page.
            </span>
          </li>
          
          <li className="flex items-start gap-3">
            <span className="font-semibold text-[hsl(var(--tt-primary))] min-w-[24px]">3.</span>
            <span>
              <strong className="text-[hsl(var(--tt-primary-dark))]">Customize Your Link:</strong> Edit your unique, shareable profile URL in the 'My URL' section of your dashboard.
            </span>
          </li>
          
          <li className="flex items-start gap-3">
            <span className="font-semibold text-[hsl(var(--tt-primary))] min-w-[24px]">4.</span>
            <span>
              <strong className="text-[hsl(var(--tt-primary-dark))]">Allocate Credits:</strong> Ensure you allocate the necessary credits to your chatbot in the 'Credits' section.
            </span>
          </li>
          
          <li className="flex items-start gap-3">
            <span className="font-semibold text-[hsl(var(--tt-primary))] min-w-[24px]">5.</span>
            <span>
              <strong className="text-[hsl(var(--tt-primary-dark))]">Maximize Comprehension:</strong> Remember, the more information you provide, the more comprehensive and effective your AI Chatbot will be.
            </span>
          </li>
        </ul>
      </div>
      
      <Button 
        onClick={() => navigate('/myprofile')}
        size="lg"
        className="bg-[hsl(var(--tt-primary))] hover:bg-[hsl(var(--tt-primary-dark))] text-white"
      >
        Go to My Profile
      </Button>
    </div>
  );
};
