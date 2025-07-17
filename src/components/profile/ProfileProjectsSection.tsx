
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Project {
  id: string;
  title: string;
  description?: string;
  image_url?: string;
}

interface ProfileProjectsSectionProps {
  projects: Project[];
  showOptional?: boolean;
}

export const ProfileProjectsSection = ({ projects, showOptional = false }: ProfileProjectsSectionProps) => {
  const title = showOptional ? "Projects (optional)" : "Projects";
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {projects && projects.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="w-[100px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.title}</TableCell>
                  <TableCell>
                    {project.description ? (
                      <span className="text-gray-700">{project.description}</span>
                    ) : (
                      <span className="text-gray-400 italic">No description</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-6">
            <p className="text-gray-500 text-sm">
              No projects added yet. Projects will appear here once you add them to your profile.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
