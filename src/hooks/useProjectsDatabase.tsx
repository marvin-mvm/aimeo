import { supabase } from "@/integrations/supabase/client";

export const useProjectsDatabase = () => {
  const saveProjectsToDatabase = async (profileProjects: any[], profileId: string) => {
    // Get existing projects from database
    const { data: existingProjects } = await supabase
      .from('projects')
      .select('id, title')
      .eq('profile_id', profileId);

    const existingProjectIds = existingProjects?.map(project => project.id) || [];
    
    // Separate new projects from existing ones (exclude temp IDs from existing check)
    const newProjects = profileProjects.filter((project: any) => 
      !existingProjectIds.includes(project.id) || project.id.startsWith('temp_')
    );
    
    // Handle existing projects (exclude temp IDs)
    const existingProjectsToUpdate = profileProjects.filter((project: any) => 
      existingProjectIds.includes(project.id) && !project.id.startsWith('temp_')
    );

    // Insert new projects
    if (newProjects.length > 0) {
      const projectsToInsert = newProjects.map((project: any) => ({
        profile_id: profileId,
        title: project.title,
        description: project.description || null,
        url: project.url || null,
        image_url: project.image_url || null
      }));

      const { error: projectsError } = await supabase
        .from('projects')
        .insert(projectsToInsert);

      if (projectsError) throw projectsError;
    }

    // Update existing projects
    for (const project of existingProjectsToUpdate) {
      const { error: updateError } = await supabase
        .from('projects')
        .update({
          title: project.title,
          description: project.description || null,
          url: project.url || null,
          image_url: project.image_url || null
        })
        .eq('id', project.id);

      if (updateError) {
        console.error('Error updating project:', updateError);
      }
    }

    // Remove projects that are no longer in the profile
    const currentProjectIds = profileProjects.map((project: any) => project.id);
    const projectsToRemove = existingProjectIds.filter(id => !currentProjectIds.includes(id));
    
    if (projectsToRemove.length > 0) {
      const { error: deleteError } = await supabase
        .from('projects')
        .delete()
        .in('id', projectsToRemove);

      if (deleteError) {
        console.error('Error deleting projects:', deleteError);
      }
    }
  };

  const deleteProjectFromDatabase = async (projectId: string, profileId: string) => {
    console.log('Deleting project from database:', { projectId, profileId });
    
    // Skip database deletion for temporary IDs (projects not yet saved)
    if (projectId.startsWith('temp_')) {
      console.log('Skipping database deletion for temporary project ID');
      return;
    }
    
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)
      .eq('profile_id', profileId);

    if (error) {
      console.error('Error deleting project from database:', error);
      throw error;
    }
    
    console.log('Project deleted from database successfully');
  };

  const addProjectToDatabase = async (project: any, profileId: string) => {
    console.log('Adding project to database:', { project, profileId });
    
    // Don't include temporary IDs in database insert - let database generate UUID
    const projectData: any = {
      profile_id: profileId,
      title: project.title,
      description: project.description || null,
      url: project.url || null,
      image_url: project.image_url || null
    };

    // Only include ID if it's not a temporary ID
    if (!project.id.startsWith('temp_')) {
      projectData.id = project.id;
    }
    
    const { error } = await supabase
      .from('projects')
      .insert(projectData);

    if (error) {
      console.error('Error adding project to database:', error);
      throw error;
    }
    
    console.log('Project added to database successfully');
  };

  const updateProjectInDatabase = async (project: any, profileId: string) => {
    console.log('Updating project in database:', { project, profileId });
    
    const { error } = await supabase
      .from('projects')
      .update({
        title: project.title,
        description: project.description || null,
        url: project.url || null,
        image_url: project.image_url || null
      })
      .eq('id', project.id)
      .eq('profile_id', profileId);

    if (error) {
      console.error('Error updating project in database:', error);
      throw error;
    }
    
    console.log('Project updated in database successfully');
  };

  return {
    saveProjectsToDatabase,
    deleteProjectFromDatabase,
    addProjectToDatabase,
    updateProjectInDatabase
  };
};