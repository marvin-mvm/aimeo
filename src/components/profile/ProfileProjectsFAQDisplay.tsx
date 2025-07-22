import { useState } from "react";
import { ProfileData } from "@/types/profile";
import { ProjectsFAQTabbed } from "./ProjectsFAQTabbed";
import { ProjectManagement } from "./ProjectManagement";

interface ProfileProjectsFAQDisplayProps {
  profile: ProfileData;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const ProfileProjectsFAQDisplay = ({ 
  profile, 
  onUpdate, 
  isProfileSaved = false, 
  profileId 
}: ProfileProjectsFAQDisplayProps) => {
  const [managingProjects, setManagingProjects] = useState(false);
  const [activeTab, setActiveTab] = useState<'projects' | 'faq'>('projects');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingModeProjects, setEditingModeProjects] = useState(false);

  const handleProfileUpdate = (updates: Partial<ProfileData>) => {
    if (onUpdate) {
      onUpdate(updates);
    }
  };

  const handleEditProjects = () => {
    setManagingProjects(true);
    setEditingProjectId(null);
    setEditingModeProjects(true);
  };

  const handleEditProject = (projectId: string) => {
    setEditingProjectId(projectId);
    setManagingProjects(true);
    setEditingModeProjects(false);
  };

  const handleBackToList = () => {
    setManagingProjects(false);
    setEditingProjectId(null);
    setEditingModeProjects(false);
  };

  const handleTabChange = (tab: 'projects' | 'faq') => {
    setActiveTab(tab);
    // Don't reset management states when switching tabs
  };

  // Show management interface for projects
  if (managingProjects) {
    return (
      <ProjectManagement 
        profile={profile}
        onUpdate={handleProfileUpdate}
        showOptional={true}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
        hideHeader={false}
        onBackToList={handleBackToList}
        editingMode={editingModeProjects}
        setEditingMode={setEditingModeProjects}
        autoAddProject={editingModeProjects && !editingProjectId}
        editingProjectId={editingProjectId || undefined}
      />
    );
  }

  // Show integrated tabbed display
  return (
    <ProjectsFAQTabbed
      profile={profile}
      onEditProjects={handleEditProjects}
      onEditProject={handleEditProject}
      onUpdate={handleProfileUpdate}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    />
  );
};