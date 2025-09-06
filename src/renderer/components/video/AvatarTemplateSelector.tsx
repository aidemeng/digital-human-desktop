'use client';

import { Button } from '@/components/ui/button';
import { Play, User, Loader } from 'lucide-react';
import { AvatarTemplate } from '@/lib/api/avatarTemplates';

interface AvatarTemplateSelectorProps {
  avatarTemplates: AvatarTemplate[];
  loading: boolean;
  selectedAvatar: number | null;
  filterCategory: string;
  onSelectAvatar: (id: number) => void;
  onFilterChange: (category: string) => void;
  onPreviewAvatar: (id: number) => void;
}

export default function AvatarTemplateSelector({
  avatarTemplates,
  loading,
  selectedAvatar,
  filterCategory,
  onSelectAvatar,
  onFilterChange,
  onPreviewAvatar
}: AvatarTemplateSelectorProps) {
  // 基于数字人模版的风格进行分类
  const categories = ['全部', ...Array.from(new Set(avatarTemplates.map(t => t.style || '其他').filter(Boolean)))];

  const filteredAvatars = filterCategory === '全部'
    ? avatarTemplates
    : avatarTemplates.filter(avatar => (avatar.style || '其他') === filterCategory);

  return (
    <div className="w-[40%] p-6 overflow-y-auto border-r border-white/10">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white/90 mb-3">选择数字人模板</h3>
        
        {/* 分类筛选 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map((category) => (
            <Button
              key={category}
              variant={filterCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => onFilterChange(category)}
              className={`${
                filterCategory === category
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-white/20 text-white/70 hover:text-white hover:border-white/40'
              }`}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* 加载状态 */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 text-blue-400 animate-spin" />
          <span className="ml-2 text-white/60">加载中...</span>
        </div>
      ) : (
        <>
          {/* 模板网格 */}
          <div className="grid grid-cols-3 gap-4">
            {filteredAvatars.length === 0 ? (
              <div className="col-span-3 text-center py-20">
                <User className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/60 text-lg mb-2">暂无数字人模版</p>
                <p className="text-white/40 text-sm">请先创建数字人模版</p>
              </div>
            ) : (
              filteredAvatars.map((avatar) => (
                <div
                  key={avatar.id}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer transition-all duration-300 group ${
                    selectedAvatar === avatar.id
                      ? 'ring-1 ring-blue-400/80 shadow-[0_8px_30px_rgba(59,130,246,0.4)] scale-[1.02]'
                      : 'hover:shadow-[0_8px_30px_rgba(148,163,184,0.3)] hover:scale-[1.02]'
                  }`}
                  onClick={() => onSelectAvatar(avatar.id)}
                >
                  {/* 视频封面区域 */}
                  <div className="absolute inset-0 rounded-xl overflow-hidden">
                    {avatar.video_path ? (
                      <video
                        className="w-full h-full object-cover rounded-xl"
                        poster=""
                        preload="metadata"
                        muted
                        loop
                        playsInline
                      >
                        <source src={avatar.video_path} type="video/mp4" />
                        {/* 如果视频加载失败，显示占位符 */}
                      </video>
                    ) : (
                      <div className="w-full h-full bg-gray-800/50 flex items-center justify-center rounded-xl">
                        <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform duration-300">
                          <User className="w-10 h-10 text-white/80" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 遮罩渐变 */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent rounded-xl"></div>

                  {/* 选中状态指示器 */}
                  {selectedAvatar === avatar.id && (
                    <div className="absolute top-3 right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}

                  {/* 底部内容 */}
                  <div className="absolute inset-x-0 bottom-0 p-4 space-y-3">
                    {/* 标题和描述 */}
                    <div className="space-y-1">
                      <h3 className="text-md font-semibold text-white tracking-tight leading-tight">
                        {avatar.name}
                      </h3>
                      <p className="text-white/70 text-xs line-clamp-1">
                        {avatar.description || '暂无描述'}
                      </p>
                    </div>

                    {/* 预览按钮 - 悬停时在右下角显示 */}
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewAvatar(avatar.id);
                        }}
                        className="bg-white/20 backdrop-blur-md border border-white/30 rounded-full p-2 hover:bg-white/30 transition-colors z-10"
                      >
                        <Play className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
