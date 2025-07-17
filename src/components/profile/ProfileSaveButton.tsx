import { Button } from "@/components/ui/button";

interface ProfileSaveButtonProps {
  onSave: () => Promise<boolean>;
  loading: boolean;
  isFormValid: boolean;
  isProfileSaved: boolean;
  hasUnsavedChanges: boolean;
}

export const ProfileSaveButton = ({ 
  onSave, 
  loading, 
  isFormValid, 
  isProfileSaved, 
  hasUnsavedChanges 
}: ProfileSaveButtonProps) => {
  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <Button
        onClick={onSave}
        size="lg"
        className="px-8 py-3 bg-primary hover:bg-primary/90 shadow-lg"
        disabled={loading || !isFormValid}
      >
        {loading ? "Saving..." : isProfileSaved && hasUnsavedChanges ? "Save Changes" : "Save Profile"}
      </Button>
    </div>
  );
};