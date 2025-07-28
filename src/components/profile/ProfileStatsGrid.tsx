import { Button } from "@/components/ui/button";
import { Package, Wrench, Gift, MessageCircle, FolderOpen, Link2, ChevronDown } from "lucide-react";
import { useMenuVisibility } from "@/hooks/useMenuVisibility";

interface ProfileStatsGridProps {
  stats: {
    totalProducts: number;
    totalServices: number;
    totalOffers: number;
    totalAsks: number;
    totalProjects: number;
    totalLinks: number;
  };
  selectedSection: string | null;
  onSectionClick: (section: string) => void;
  profileUserId?: string;
}

const statCards = [
  {
    title: "Products",
    key: "totalProducts" as const,
    section: "products",
    icon: Package,
    color: "blue",
    bgColor: "bg-blue-100",
    iconColor: "text-blue-600",
    selectedBg: "bg-blue-500",
    selectedText: "text-white"
  },
  {
    title: "Services", 
    key: "totalServices" as const,
    section: "services",
    icon: Wrench,
    color: "purple",
    bgColor: "bg-purple-100",
    iconColor: "text-purple-600",
    selectedBg: "bg-purple-500",
    selectedText: "text-white"
  },
  {
    title: "Offers",
    key: "totalOffers" as const,
    section: "offers",
    icon: Gift,
    color: "orange", 
    bgColor: "bg-indigo-100",
    iconColor: "text-indigo-600",
    selectedBg: "bg-indigo-500",
    selectedText: "text-white"
  },
  {
    title: "Asks",
    key: "totalAsks" as const,
    section: "asks",
    icon: MessageCircle,
    color: "purple",
    bgColor: "bg-purple-100", 
    iconColor: "text-purple-600",
    selectedBg: "bg-purple-500",
    selectedText: "text-white"
  },
  {
    title: "Projects",
    key: "totalProjects" as const,
    section: "projects",
    icon: FolderOpen,
    color: "indigo",
    bgColor: "bg-indigo-100",
    iconColor: "text-indigo-600",
    selectedBg: "bg-indigo-500",
    selectedText: "text-white"
  },
  {
    title: "Socials",
    key: "totalLinks" as const,
    section: "socials",
    icon: Link2,
    color: "teal",
    bgColor: "bg-teal-100",
    iconColor: "text-teal-600",
    selectedBg: "bg-teal-500",
    selectedText: "text-white"
  }
];

export const ProfileStatsGrid = ({ stats, selectedSection, onSectionClick, profileUserId }: ProfileStatsGridProps) => {
  const { isVisible } = useMenuVisibility(profileUserId);
  
  // Filter out hidden sections
  const visibleCards = statCards.filter(card => {
    const sectionKey = card.section === 'socials' ? 'socials' : 
                      card.section === 'products' ? 'products' :
                      card.section === 'services' ? 'services' :
                      card.section === 'offers' ? 'offers' :
                      card.section === 'asks' ? 'asks' :
                      card.section === 'projects' ? 'projects' : card.section;
    return isVisible(sectionKey as any);
  });

  // Default to first visible section if no section is selected
  const currentSection = selectedSection || (visibleCards[0]?.section || 'products');
  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Mobile: Icon-only navigation */}
      <div className="flex items-center justify-center space-x-4 md:hidden">
        {visibleCards.map((card) => {
          const IconComponent = card.icon;
          const isSelected = currentSection === card.section;
          
          return (
            <button
              key={card.title}
              onClick={() => onSectionClick(card.section)}
              className={`p-3 rounded-xl transition-all duration-200 ${
                isSelected 
                  ? `${card.selectedBg} scale-110 shadow-lg` 
                  : `${card.bgColor} scale-100 hover:scale-105`
              }`}
            >
              <IconComponent className={`w-6 h-6 ${
                isSelected ? 'text-white' : card.iconColor
              }`} />
            </button>
          );
        })}
      </div>

      {/* Desktop: Fixed-width centered navigation */}
      <div className="hidden md:flex justify-center">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex">
            {visibleCards.map((card, index) => {
              const IconComponent = card.icon;
              const count = stats[card.key];
              const isSelected = selectedSection === card.section;
              const isLast = index === visibleCards.length - 1;
              
              return (
                <div key={card.title} className="relative">
                  {!isLast && (
                    <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-px h-12 bg-gray-200 z-10" />
                  )}
                  <button
                    onClick={() => onSectionClick(card.section)}
                    className={`relative w-32 p-4 transition-all duration-200 group ${
                      isSelected 
                        ? `${card.selectedBg} z-20` 
                        : 'bg-white hover:bg-gray-50 z-10'
                    }`}
                  >
                    <div className="flex items-center gap-2 justify-center">
                      <div className={`p-2 rounded-lg transition-all duration-200 ${
                        isSelected 
                          ? 'bg-white/20 scale-110' 
                          : `${card.bgColor} group-hover:scale-105`
                      }`}>
                        <IconComponent className={`w-4 h-4 ${
                          isSelected ? 'text-white' : card.iconColor
                        }`} />
                      </div>
                      <h3 className={`text-sm font-bold ${
                        isSelected ? 'text-white' : 'text-gray-900'
                      }`}>
                        {card.title}
                      </h3>
                      <ChevronDown className={`w-4 h-4 transition-all duration-200 ${
                        isSelected 
                          ? 'text-white rotate-180' 
                          : 'text-gray-400 group-hover:text-gray-600'
                      }`} />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};