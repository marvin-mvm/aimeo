import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface TierSyncIndicatorProps {
  syncing?: boolean;
  success?: boolean;
  error?: boolean;
  message?: string;
}

export const TierSyncIndicator = ({ 
  syncing = false, 
  success = false, 
  error = false,
  message 
}: TierSyncIndicatorProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (syncing || success || error) {
      setVisible(true);
    } else {
      // Fade out after 2 seconds
      const timer = setTimeout(() => setVisible(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [syncing, success, error]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center gap-2 px-4 py-2 bg-background/95 backdrop-blur-sm border rounded-lg shadow-lg">
        {syncing && (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">
              {message || "Syncing tier status..."}
            </span>
          </>
        )}
        {success && (
          <>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <span className="text-sm text-muted-foreground">
              {message || "Tier synced successfully"}
            </span>
          </>
        )}
        {error && (
          <>
            <AlertCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm text-muted-foreground">
              {message || "Tier sync failed"}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
