'use client';

import { Button } from '@/components/ui/button';

interface AvatarPageHeaderProps {
  onCreateClick: () => void;
}

export default function AvatarPageHeader({ onCreateClick }: AvatarPageHeaderProps) {
  return (
    <div className="mb-6">
      {/* Hero Banner */}
      <div
        className="relative mb-6 rounded-xl overflow-hidden h-32 cursor-pointer"
        onClick={onCreateClick}
      >
        <img
          src="/banner.png"
          alt="Banner Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 px-6 flex items-center h-full">
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-3">快速定制</h1>
              <p className="text-white/70 text-sm">只需一个视频快速定制</p>
            </div>

            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onCreateClick();
              }}
              className="rounded-[2rem] bg-gradient-to-r from-white to-white text-gray"
            >
              创建数字人
            </Button>
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white/90">我的数字人</h2>
        </div>
      </div>
    </div>
  );
}
