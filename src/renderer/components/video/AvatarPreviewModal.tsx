'use client';

import { User, Loader } from 'lucide-react';
import { AvatarTemplate, getStatusText } from '@/lib/api/avatarTemplates';

interface AvatarPreviewModalProps {
  previewAvatar: number | null;
  avatarTemplates: AvatarTemplate[];
  onClose: () => void;
  onSelectAvatar: (id: number) => void;
}

export default function AvatarPreviewModal({
  previewAvatar,
  avatarTemplates,
  onClose,
  onSelectAvatar
}: AvatarPreviewModalProps) {
  if (!previewAvatar) return null;

  const currentAvatar = avatarTemplates.find(a => a.id === previewAvatar);
  const videoUrl = currentAvatar?.video_path;
  const isAvailable = currentAvatar?.status === 'active';

  const handleSelectAvatar = () => {
    if (isAvailable) {
      onSelectAvatar(previewAvatar);
      onClose();
    }
  };

  const renderVideoContent = () => {
    if (videoUrl && currentAvatar?.status === 'active') {
      return (
        <video
          src={videoUrl}
          controls
          autoPlay
          muted
          loop
          className="w-full h-full object-cover"
          onError={(e) => {
            console.error('视频加载失败:', e);
            // 视频加载失败时显示占位符
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
      );
    } else if (currentAvatar?.status === 'training') {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center">
            <Loader className="w-16 h-16 text-blue-400 mx-auto mb-2 animate-spin" />
            <p className="text-white/70">数字人训练中...</p>
            <p className="text-white/50 text-sm mt-1">训练完成后可预览视频</p>
          </div>
        </div>
      );
    } else if (currentAvatar?.status === 'failed') {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-red-400">训练失败</p>
            <p className="text-white/50 text-sm mt-1">请重新创建数字人模版</p>
          </div>
        </div>
      );
    } else {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-400">暂无预览视频</p>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-gray-900 rounded-xl p-6 max-w-4xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white">
            {currentAvatar?.name}
          </h3>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 数字人视频预览区域 */}
        <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden mb-4">
          {renderVideoContent()}

          {/* 视频加载失败时的占位符 */}
          <div className="hidden w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-gray-400">视频加载失败</p>
              <p className="text-gray-500 text-sm mt-1">请检查网络连接</p>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-white/70 text-sm">
            <p>{currentAvatar?.description || '暂无描述'}</p>
            {currentAvatar?.style && (
              <p className="mt-1">风格: {currentAvatar.style}</p>
            )}
            <p className="mt-1">状态: {getStatusText(currentAvatar?.status || 'active')}</p>
          </div>
          <button
            onClick={handleSelectAvatar}
            disabled={!isAvailable}
            className={`px-6 py-2 rounded-lg transition-colors ${
              isAvailable
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isAvailable ? '选择此数字人' : '暂不可用'}
          </button>
        </div>
      </div>
    </div>
  );
}
