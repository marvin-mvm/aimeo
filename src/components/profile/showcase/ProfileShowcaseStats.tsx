
interface ProfileShowcaseStatsProps {
  mockStats: {
    totalProducts: number;
    totalOffers: number;
    totalAsks: number;
    totalProjects: number;
  };
}

export const ProfileShowcaseStats = ({ mockStats }: ProfileShowcaseStatsProps) => {
  return (
    <div className="space-y-6 py-4 border-t border-[hsl(var(--persona-border))]/30">
      {/* Stats content can be added here if needed in the future */}
    </div>
  );
};
