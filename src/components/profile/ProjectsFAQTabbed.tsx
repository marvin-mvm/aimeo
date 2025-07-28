import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { FolderOpen, MessageCircleQuestion, Plus, Edit, ExternalLink, Save, X } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProjectsFAQTabbedProps {
  profile: ProfileData;
  onEditProjects: () => void;
  onEditProject?: (projectId: string) => void;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  activeTab?: 'projects' | 'faq';
  onTabChange?: (tab: 'projects' | 'faq') => void;
}

export const ProjectsFAQTabbed = ({ 
  profile, 
  onEditProjects, 
  onEditProject, 
  onUpdate,
  activeTab = 'projects', 
  onTabChange 
}: ProjectsFAQTabbedProps) => {
  const projects = (profile as any).projects || [];
  const activeProjects = projects.filter((project: any) => project.title?.trim());
  
  // FAQ editing state
  const [isEditingFAQ, setIsEditingFAQ] = useState(false);
  const [faqText, setFaqText] = useState((profile as any).faq || '');
  const { getFAQRestriction, getProjectsRestriction } = useTierRestrictions(profile);
  
  const characterLimit = 1500;

  const handleFAQSave = () => {
    if (onUpdate) {
      onUpdate({ faq: faqText } as any);
    }
    setIsEditingFAQ(false);
  };

  const handleFAQCancel = () => {
    setFaqText((profile as any).faq || '');
    setIsEditingFAQ(false);
  };

  const handleFAQTextChange = (value: string) => {
    if (value.length <= characterLimit) {
      setFaqText(value);
    }
  };

  const handleEditFAQ = () => {
    const restriction = getFAQRestriction();
    if (!restriction.isAllowed) {
      return; // Will show upgrade prompt instead
    }
    setIsEditingFAQ(true);
  };

  const renderProjectsList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Projects ({activeProjects.length})</h4>
      </div>
      
      {activeProjects.length > 0 ? (
        <div className="space-y-3">
          {activeProjects.map((project: any) => (
            <div key={project.id} className="flex items-start gap-3 p-3 border rounded-lg">
              {project.image_url && (
                <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                  <img 
                    src={project.image_url} 
                    alt={project.title} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-medium text-sm truncate">{project.title}</h5>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {onEditProject && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditProject(project.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
                
                {project.description && (
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{project.description}</p>
                )}
                
                {project.external_link && (
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="h-auto p-0 text-xs mt-1"
                    onClick={() => window.open(project.external_link, '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View Project
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        (() => {
          const restriction = getProjectsRestriction();
          // For free users who can't add projects, don't show empty state message
          if (!restriction.isAllowed) {
            return null;
          }
          
          return (
            <div className="text-center py-6">
              <FolderOpen className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm mb-3">No projects yet</p>
            </div>
          );
        })()
      )}
      
      {(() => {
        const restriction = getProjectsRestriction();
        if (!restriction.isAllowed) {
          return <UpgradePrompt reason={restriction.upgradeReason} />;
        }
        
        return (
          <Button
            variant="outline"
            onClick={onEditProjects}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Project
          </Button>
        );
      })()}
    </div>
  );

  const renderFAQSection = () => {
    const restriction = getFAQRestriction();
    
    if (!restriction.isAllowed && !isEditingFAQ && !(profile as any).faq) {
      return (
        <div className="space-y-4">
          <UpgradePrompt reason={restriction.upgradeReason} />
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <h4 className="font-medium text-sm">My FAQ</h4>
            <div className="text-xs text-gray-500">
              {faqText.length}/1500 characters
            </div>
          </div>
          {!isEditingFAQ ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEditFAQ}
              className="text-gray-600 hover:text-gray-800"
              disabled={!restriction.isAllowed}
            >
              <Edit className="h-4 w-4" />
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleFAQCancel}
                className="text-gray-600 hover:text-gray-800"
              >
                <X className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleFAQSave}
                className="text-blue-600 hover:text-blue-800"
              >
                <Save className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        
        {isEditingFAQ ? (
          <div className="space-y-2">
            <Textarea
              value={faqText}
              onChange={(e) => handleFAQTextChange(e.target.value)}
              placeholder="Add your frequently asked questions and answers here..."
              className="min-h-[200px] resize-none border-gray-200 focus:border-blue-300 focus:ring-blue-100"
            />
            <div className="flex justify-between items-center text-sm">
              <span className={`${characterLimit - faqText.length < 0 ? 'text-red-500' : 'text-gray-500'}`}>
                {characterLimit - faqText.length} characters remaining
              </span>
            </div>
          </div>
        ) : (
          <div className="min-h-[200px]">
            {(profile as any).faq ? (
              <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
                <pre className="whitespace-pre-wrap font-sans text-sm bg-gray-50 p-3 rounded-lg">
                  {(profile as any).faq}
                </pre>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-gray-400 border border-dashed border-gray-200 rounded-lg">
                <div className="text-center">
                  <MessageCircleQuestion className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm mb-2">No FAQ added yet</p>
                  <p className="text-xs">
                    {restriction.isAllowed 
                      ? "Click the edit button to add your frequently asked questions"
                      : "Upgrade to add your frequently asked questions"
                    }
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <Tabs value={activeTab} onValueChange={(value) => onTabChange?.(value as 'projects' | 'faq')} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4" />
              Projects ({activeProjects.length})
            </TabsTrigger>
            <TabsTrigger value="faq" className="flex items-center gap-2">
              <MessageCircleQuestion className="w-4 h-4" />
              My FAQ
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="projects" className="mt-4">
            {renderProjectsList()}
          </TabsContent>
          
          <TabsContent value="faq" className="mt-4">
            {renderFAQSection()}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};