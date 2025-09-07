'use client';

import { useState } from 'react';
import { User } from 'lucide-react';
import { AvatarTemplate } from '@/lib/api/avatarTemplates';
import AvatarCard from './AvatarCard';

interface AvatarGridProps {
  avatars: AvatarTemplate[];
  onDeleteAvatar: (id: number) => void;
}

export default function AvatarGrid({ avatars, onDeleteAvatar }: AvatarGridProps) {
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);

  const handleVideoPlay = (avatarId: number) => {
    setCurrentPlayingId(avatarId);
  };

  const handleVideoPause = () => {
    setCurrentPlayingId(null);
  };
  if (avatars.length === 0) {
    return (
      <div className="col-span-full text-center py-20">
        <div className="flex justify-center mb-6">
          <img src="/empty-state.svg" alt="Empty State" className="w-48 h-48 opacity-80" />
        </div>
        <p className="text-white/60 text-lg mb-2">还没有数字人模版</p>
        <p className="text-white/40 text-sm">点击"创建数字人"开始制作您的专属AI形象</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {avatars.map((avatar) => (
        <AvatarCard
          key={avatar.id}
          avatar={avatar}
          onDelete={onDeleteAvatar}
          isCurrentlyPlaying={currentPlayingId === avatar.id}
          onVideoPlay={() => handleVideoPlay(avatar.id)}
          onVideoPause={handleVideoPause}
        />
      ))}
    </div>
  );
}
