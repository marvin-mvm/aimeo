import { PublicProjectCard } from "./PublicProjectCard";
import { FolderOpen } from "lucide-react";

interface Project {
  id: string;
  title: string;
  description?: string;
  image_url?: string;
}

interface PublicProjectsSectionProps {
  projects: Project[];
}

export const PublicProjectsSection = ({ projects }: PublicProjectsSectionProps) => {
  if (!projects || projects.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-100 rounded-lg">
          <FolderOpen className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
          <p className="text-gray-600 text-sm">{projects.length} project{projects.length !== 1 ? 's' : ''} showcased</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <PublicProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
};