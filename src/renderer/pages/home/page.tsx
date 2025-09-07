import { useState, useEffect } from 'react';
import {
  ProjectPageHeader,
  ProjectGrid,
  LoadingState
} from '@/components/projects';
import { Toast } from '@/components/ui/toast';

// 项目/草稿数据类型
export interface Project {
  id: number;
  title: string;
  description?: string;
  status: 'draft' | 'completed' | 'processing';
  thumbnail?: string;
  createdAt: string;
  updatedAt: string;
  duration?: number; // 视频时长（秒）

}

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // 模拟项目数据
  const mockProjects: Project[] = [
    {
      id: 1,
      title: '产品介绍视频',
      description: '介绍新产品的特性和优势',
      status: 'completed',
      thumbnail: '/project-thumbnail-1.jpg',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T14:20:00Z',
      duration: 120
    },
    {
      id: 2,
      title: '教学课程草稿',
      description: '数学基础教学内容',
      status: 'draft',
      createdAt: '2024-01-14T09:15:00Z',
      updatedAt: '2024-01-14T16:45:00Z'
    },
    {
      id: 3,
      title: '营销推广视频',
      description: '品牌宣传和营销内容',
      status: 'processing',
      createdAt: '2024-01-13T11:20:00Z',
      updatedAt: '2024-01-13T11:20:00Z',
      duration: 90
    }
  ];

  // 加载项目列表
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProjects(mockProjects);
    } catch (error) {
      console.error('加载项目失败:', error);
      Toast.error('加载项目失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (confirm('确定要删除这个项目吗？此操作不可恢复。')) {
      try {
        // 模拟删除API调用
        await new Promise(resolve => setTimeout(resolve, 500));
        setProjects(projects.filter(project => project.id !== id));
        Toast.success('删除成功');
      } catch (error: any) {
        console.error('删除失败:', error);
        Toast.error(`删除失败: ${error.message || '未知错误'}`);
      }
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <ProjectPageHeader />

        {loading ? (
          <LoadingState />
        ) : (
          <ProjectGrid
            projects={projects}
            onDeleteProject={handleDeleteProject}
          />
        )}
      </div>
    </div>
  );
}
