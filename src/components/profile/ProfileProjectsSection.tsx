
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Project {
  id: string;
  title: string;
  description?: string;
  image_url?: string;
}

interface ProfileProjectsSectionProps {
  projects: Project[];
}

export const ProfileProjectsSection = ({ projects }: ProfileProjectsSectionProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Projects ({projects.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {projects.length > 0 ? (
          <div className="grid gap-4">
            {projects.map((project) => (
              <div key={project.id} className="border rounded-lg p-4">
                <h4 className="font-semibold text-lg mb-2">{project.title}</h4>
                {project.description && (
                  <p className="text-gray-600 text-sm">{project.description}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No projects to display</p>
        )}
      </CardContent>
    </Card>
  );
};
