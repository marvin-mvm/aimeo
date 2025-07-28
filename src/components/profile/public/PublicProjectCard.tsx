import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FolderOpen, ExternalLink } from "lucide-react";

interface Project {
  id: string;
  title: string;
  description?: string;
  url?: string;
  image_url?: string;
}

interface PublicProjectCardProps {
  project: Project;
}

export const PublicProjectCard = ({ project }: PublicProjectCardProps) => {
  return (
    <Card className="group w-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] h-full flex flex-col">
      <CardContent className="p-4 flex flex-col h-full">
        {project.image_url && (
          <div className="aspect-video w-full bg-gray-100 rounded-md overflow-hidden mb-4 flex-shrink-0">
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
        
        <div className="flex flex-col flex-1 space-y-3">
          <div className="flex items-center gap-2 flex-shrink-0">
            <FolderOpen className="w-4 h-4 text-indigo-600 group-hover:text-indigo-800 transition-colors" />
            <h4 className="font-semibold text-lg line-clamp-2">{project.title}</h4>
          </div>
          
          {project.description && (
            <p className="text-gray-600 text-sm flex-1 line-clamp-3">
              {project.description}
            </p>
          )}

          {project.url && (
            <div className="pt-2 mt-auto">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors"
                onClick={() => window.open(project.url, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Visit Project
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};