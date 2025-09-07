'use client';

import ProjectCard from './ProjectCard';
import { Project } from '@/pages/home/page';

interface ProjectGridProps {
  projects: Project[];
  onDeleteProject: (id: number) => void;
}

export default function ProjectGrid({ projects, onDeleteProject }: ProjectGridProps) {
  if (projects.length === 0) {
    return (
      <div className="text-center py-16">
        <img 
          src="/empty-state.svg" 
          alt="Empty State" 
          className="w-32 h-32 mx-auto mb-6 opacity-60"
        />
        <p className="text-white/60 text-lg mb-2">还没有创作项目</p>
        <p className="text-white/40 text-sm">
          点击"新建项目"开始您的创作之旅
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onDelete={onDeleteProject}
        />
      ))}
    </div>
  );
}
