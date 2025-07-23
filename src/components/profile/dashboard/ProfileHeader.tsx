
import { UserDropdownMenu } from "@/components/UserDropdownMenu";
import { CreditDisplay } from "@/components/ui/credit-display";
import { useCredits } from "@/hooks/useCredits";

export const ProfileHeader = () => {
  const { credits, loading } = useCredits();
  
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent tracking-tight">
          My Dashboard
        </h1>
        <p className="text-slate-600 mt-1">Manage your professional persona and offerings</p>
      </div>
      <div className="flex items-center gap-3">
        <CreditDisplay 
          credits={credits} 
          loading={loading} 
          variant="default"
        />
        <UserDropdownMenu />
      </div>
    </div>
  );
};
