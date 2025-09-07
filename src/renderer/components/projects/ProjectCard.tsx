'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  MoreVertical,
  Play,
  Edit,
  Trash2,
  Clock,
  FileText,
  Download,
  Share
} from 'lucide-react';
import { Project } from '@/pages/home/page';

interface ProjectCardProps {
  project: Project;
  onDelete: (id: number) => void;
}

export default function ProjectCard({ project, onDelete }: ProjectCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'processing':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'draft':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusText = (status: Project['status']) => {
    switch (status) {
      case 'completed':
        return '已完成';
      case 'processing':
        return '处理中';
      case 'draft':
        return '草稿';
      default:
        return '未知';
    }
  };



  const formatDuration = (seconds?: number) => {
    if (!seconds) return '';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-lg border border-white/10 overflow-hidden hover:bg-white/10 transition-all duration-200">
      {/* 缩略图区域 */}
      <div className="relative aspect-video bg-gradient-to-br from-blue-600/20 to-purple-600/20">
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="p-4 bg-white/10 rounded-full">
              <FileText className="w-4 h-4" />
            </div>
          </div>
        )}
        
        {/* 状态标签 */}
        <div className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-xs border ${getStatusColor(project.status)}`}>
          {getStatusText(project.status)}
        </div>

        {/* 时长标签 */}
        {project.duration && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/50 rounded text-white text-xs flex items-center">
            {formatDuration(project.duration)}
          </div>
        )}

        {/* 播放按钮 */}
        {project.status === 'completed' && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
            <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white border-0">
              <Play className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* 内容区域 */}
      <div className="p-3">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-white font-medium text-sm line-clamp-1 flex-1">
            {project.title}
          </h3>
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="text-white/60 hover:text-white hover:bg-white/10 p-0.5 h-auto"
              onClick={() => setShowMenu(!showMenu)}
            >
              <MoreVertical className="w-3 h-3" />
            </Button>
            
            {showMenu && (
              <div className="absolute right-0 top-8 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10 min-w-32">
                <button className="w-full px-3 py-2 text-left text-sm text-white hover:bg-gray-700 flex items-center">
                  <Edit className="w-3 h-3 mr-2" />
                  编辑
                </button>
                {project.status === 'completed' && (
                  <>
                    <button className="w-full px-3 py-2 text-left text-sm text-white hover:bg-gray-700 flex items-center">
                      <Download className="w-3 h-3 mr-2" />
                      下载
                    </button>
                    <button className="w-full px-3 py-2 text-left text-sm text-white hover:bg-gray-700 flex items-center">
                      <Share className="w-3 h-3 mr-2" />
                      分享
                    </button>
                  </>
                )}
                <button 
                  className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-gray-700 flex items-center"
                  onClick={() => {
                    setShowMenu(false);
                    onDelete(project.id);
                  }}
                >
                  <Trash2 className="w-3 h-3 mr-2" />
                  删除
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-white/50 mt-2">
          <span>{formatDate(project.updatedAt)}</span>
        </div>
      </div>
    </div>
  );
}
