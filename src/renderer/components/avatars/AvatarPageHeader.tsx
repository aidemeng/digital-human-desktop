'use client';

import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface AvatarPageHeaderProps {
  onCreateClick: () => void;
}

export default function AvatarPageHeader({ onCreateClick }: AvatarPageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-white/90 mb-2">我的数字人</h1>
        <p className="text-white/60">管理您的数字人分身，创建专属的AI形象</p>
      </div>
      <Button
        onClick={onCreateClick}
        className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:opacity-90"
      >
        <Plus className="w-4 h-4 mr-2" />
        创建数字人
      </Button>
    </div>
  );
}
