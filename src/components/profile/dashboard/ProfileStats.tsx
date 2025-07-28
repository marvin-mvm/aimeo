import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  Package, 
  Briefcase,
  Handshake, 
  MessageCircleQuestion, 
  FolderOpen, 
  ChevronDown,
  ChevronUp,
  Plus,
  Edit,
  ExternalLink,
  HelpCircle,
  Users,
  Link
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductManagement } from "@/components/profile/ProductManagement";
import { ServiceManagement } from "@/components/profile/ServiceManagement";
import { OfferManagement } from "@/components/profile/OfferManagement";
import { AskManagement } from "@/components/profile/AskManagement";
import { ProjectManagement } from "@/components/profile/ProjectManagement";
import { ProfileProductsDisplay } from "@/components/profile/ProfileProductsDisplay";
import { ProfileOffersAsksDisplay } from "@/components/profile/ProfileOffersAsksDisplay";
import { ProfileProjectsFAQDisplay } from "@/components/profile/ProfileProjectsFAQDisplay";
import { ProfileProductsServicesDisplay } from "@/components/profile/ProfileProductsServicesDisplay";
import { SocialLinksURLDisplay } from "@/components/profile/SocialLinksURLDisplay";
import { ProfileData } from "@/types/profile";
import { Service } from "@/types/service";
import { useState } from "react";
import { useTierContext } from "@/contexts/TierContext";
import { ChatbotCreditIndicator } from "@/components/profile/ChatbotCreditIndicator";

interface ProfileStatsProps {
  mockStats: {
    totalProducts: number;
    totalOffers: number;
    totalAsks: number;
    totalProjects: number;
  };
  percentage: number;
  showProfileCompletion: boolean;
  onToggleProfileCompletion: () => void;
  profile?: ProfileData;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

type DropdownType = 'products-services' | 'offers-asks' | 'projects' | 'social-links' | null;

export const ProfileStats = ({ 
  mockStats, 
  percentage, 
  showProfileCompletion, 
  onToggleProfileCompletion,
  profile,
  onUpdate,
  isProfileSaved = false,
  profileId
}: ProfileStatsProps) => {
  const { isFreeUser } = useTierContext();
  const [activeDropdown, setActiveDropdown] = useState<DropdownType>(
    showProfileCompletion ? 'social-links' : null
  );
  
  // Management mode states - these persist when switching dropdowns
  const [manageOffersAsks, setManageOffersAsks] = useState(false);

  const handleProfileUpdate = (updates: Partial<ProfileData>) => {
    if (onUpdate) {
      onUpdate(updates);
    }
  };

  const handleDropdownToggle = (dropdownType: DropdownType) => {
    // If clicking the same dropdown, close it
    if (activeDropdown === dropdownType) {
      setActiveDropdown(null);
      // If it's social links, also call the external handler
      if (dropdownType === 'social-links' && showProfileCompletion) {
        onToggleProfileCompletion();
      }
    } else {
      // Close any currently open dropdown
      if (activeDropdown === 'social-links' && showProfileCompletion) {
        onToggleProfileCompletion();
      }
      
      // Open the new dropdown
      setActiveDropdown(dropdownType);
      
      // If opening social links, also call the external handler
      if (dropdownType === 'social-links' && !showProfileCompletion) {
        onToggleProfileCompletion();
      }
    }
  };

  // Sync external profile completion state with internal dropdown state
  const isDropdownOpen = (dropdownType: DropdownType) => {
    if (dropdownType === 'social-links') {
      return showProfileCompletion && activeDropdown === 'social-links';
    }
    return activeDropdown === dropdownType;
  };

  return (
    <div className="space-y-4">
      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Products | Services Card */}
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <Button
              variant="ghost"
              className="w-full h-auto p-0 justify-between hover:bg-transparent"
              onClick={() => handleDropdownToggle('products-services')}
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <Package className="h-3 w-3 text-blue-600" />
                    <Briefcase className="h-3 w-3 text-blue-600" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-600 hidden sm:block">Products | Services</p>
                </div>
              </div>
              {isDropdownOpen('products-services') ? (
                <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Offers | Asks Card */}
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <Button
              variant="ghost"
              className="w-full h-auto p-0 justify-between hover:bg-transparent"
              onClick={() => handleDropdownToggle('offers-asks')}
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="bg-green-100 p-2 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <Handshake className="h-3 w-3 text-green-600" />
                    <MessageCircleQuestion className="h-3 w-3 text-green-600" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-gray-600 hidden sm:block">Offers | Asks</p>
                    {isFreeUser && (
                      <Badge variant="secondary" className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary border-primary/20 hidden sm:inline-flex">
                        premium
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              {isDropdownOpen('offers-asks') ? (
                <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Projects Card */}
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <Button
              variant="ghost"
              className="w-full h-auto p-0 justify-between hover:bg-transparent"
              onClick={() => handleDropdownToggle('projects')}
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <FolderOpen className="h-3 w-3 text-purple-600" />
                    <HelpCircle className="h-3 w-3 text-purple-600" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-gray-600 hidden sm:block">Projects | My FAQ</p>
                    {isFreeUser && (
                      <Badge variant="secondary" className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary border-primary/20 hidden sm:inline-flex">
                        premium
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              {isDropdownOpen('projects') ? (
                <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Profile Completion Card */}
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <Button
              variant="ghost"
              className="w-full h-auto p-0 justify-between hover:bg-transparent"
              onClick={() => handleDropdownToggle('social-links')}
            >
              <div className="flex items-center space-x-3 text-left">
                 <div className="bg-indigo-100 p-2 rounded-lg">
                   <div className="flex items-center space-x-1">
                     <Users className="h-3 w-3 text-indigo-600" />
                     <Link className="h-3 w-3 text-indigo-600" />
                   </div>
                 </div>
                <div className="min-w-0 flex-1">
                   <p className="text-sm text-gray-600 hidden sm:block">Social Links | My URL</p>
                </div>
              </div>
              {isDropdownOpen('social-links') ? (
                <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Chatbot Credit Indicator */}
      <ChatbotCreditIndicator />

      {/* Dropdown Sections */}
      {isDropdownOpen('products-services') && profile && (
        <div className="w-full animate-fade-in">
          <ProfileProductsServicesDisplay
            profile={profile}
            onUpdate={onUpdate}
            isProfileSaved={isProfileSaved}
            profileId={profileId}
          />
        </div>
      )}

      {isDropdownOpen('offers-asks') && profile && (
        <div className="w-full animate-fade-in">
          {manageOffersAsks ? (
            <div className="space-y-6">
              <OfferManagement 
                profile={profile}
                onUpdate={handleProfileUpdate}
                showOptional={true}
                isProfileSaved={isProfileSaved}
                profileId={profileId}
                hideHeader={false}
              />
              <AskManagement 
                profile={profile}
                onUpdate={handleProfileUpdate}
                showOptional={true}
                isProfileSaved={isProfileSaved}
                profileId={profileId}
                hideHeader={false}
              />
            </div>
          ) : (
            <ProfileOffersAsksDisplay
              profile={profile}
              onUpdate={onUpdate}
              isProfileSaved={isProfileSaved}
              profileId={profileId}
            />
          )}
          {manageOffersAsks && (
            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                onClick={() => setManageOffersAsks(false)}
              >
                Back to List
              </Button>
            </div>
          )}
        </div>
      )}

      {isDropdownOpen('projects') && profile && (
        <div className="w-full animate-fade-in">
          <ProfileProjectsFAQDisplay
            profile={profile}
            onUpdate={onUpdate}
            isProfileSaved={isProfileSaved}
            profileId={profileId}
          />
        </div>
      )}

      {isDropdownOpen('social-links') && profile && (
        <div className="w-full animate-fade-in">
          <SocialLinksURLDisplay
            profile={profile}
            onUpdate={onUpdate}
            isProfileSaved={isProfileSaved}
            profileId={profileId}
            activeTab="social"
            onTabChange={(tab) => {
              // Tab switching is now handled internally in SocialLinksURLDisplay
            }}
          />
        </div>
      )}
    </div>
  );
};
