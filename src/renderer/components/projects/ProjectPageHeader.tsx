'use client';

import { Button } from '@/components/ui/button';
import { Plus, FolderOpen, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProjectPageHeader() {
  return (
    <div className="mb-8">
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white/90">我的创作工作台</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
          <div className="flex items-center">
            <div className="p-1.5 bg-blue-500/20 rounded-md mr-2">
              <FolderOpen className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="text-white/60 text-xs">总项目</p>
              <p className="text-white text-lg font-semibold">25</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
          <div className="flex items-center">
            <div className="p-1.5 bg-green-500/20 rounded-md mr-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
            </div>
            <div>
              <p className="text-white/60 text-xs">已完成</p>
              <p className="text-white text-lg font-semibold">18</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
          <div className="flex items-center">
            <div className="p-1.5 bg-yellow-500/20 rounded-md mr-2">
              <Clock className="w-4 h-4 text-yellow-400" />
            </div>
            <div>
              <p className="text-white/60 text-xs">进行中</p>
              <p className="text-white text-lg font-semibold">7</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white/90">最近项目</h2>
        </div>
        <Link to="/create">
          <Button
            size="sm"
            className="text-white/80 bg-gray-800"
          >
            <Plus className="w-3 h-3 mr-1" />
            开始创作
          </Button>
        </Link>
      </div>
    </div>
  );
}
