
import { useState } from "react";
import { ProfileData } from "@/types/profile";
import { ProjectsTabbed } from "./ProjectsTabbed";
import { ProjectManagement } from "./ProjectManagement";

interface ProfileProjectsDisplayProps {
  profile: ProfileData;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const ProfileProjectsDisplay = ({ 
  profile, 
  onUpdate, 
  isProfileSaved = false, 
  profileId 
}: ProfileProjectsDisplayProps) => {
  const [managingProjects, setManagingProjects] = useState(false);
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

  // Show integrated display
  return (
    <ProjectsTabbed
      profile={profile}
      onEditProjects={handleEditProjects}
      onEditProject={handleEditProject}
    />
  );
};
