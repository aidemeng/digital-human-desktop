'use client';

import {
  Play,
  Pause,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader,
  Clock
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { AvatarTemplate, getStatusText } from '@/lib/api/avatarTemplates';

interface AvatarCardProps {
  avatar: AvatarTemplate;
  onDelete: (id: number) => void;
  isCurrentlyPlaying: boolean;
  onVideoPlay: () => void;
  onVideoPause: () => void;
}

export default function AvatarCard({ avatar, onDelete, isCurrentlyPlaying, onVideoPlay, onVideoPause }: AvatarCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // 监听视频播放状态变化
  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      const handlePlay = () => onVideoPlay();
      const handlePause = () => onVideoPause();
      const handleEnded = () => onVideoPause();

      videoElement.addEventListener('play', handlePlay);
      videoElement.addEventListener('pause', handlePause);
      videoElement.addEventListener('ended', handleEnded);

      return () => {
        videoElement.removeEventListener('play', handlePlay);
        videoElement.removeEventListener('pause', handlePause);
        videoElement.removeEventListener('ended', handleEnded);
      };
    }
  }, [onVideoPlay, onVideoPause]);

  // 当其他视频开始播放时，暂停当前视频
  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement && !isCurrentlyPlaying && !videoElement.paused) {
      videoElement.pause();
    }
  }, [isCurrentlyPlaying]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'training':
        return <Loader className="w-4 h-4 text-blue-400 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-400';
      case 'training':
        return 'text-blue-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const handlePlayVideo = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    const videoElement = videoRef.current;

    console.log('播放按钮被点击', { avatarId: avatar.id, videoElement }); // 调试日志

    if (videoElement) {
      try {
        if (videoElement.paused) {
          console.log('开始播放视频');
          videoElement.play().catch(err => console.error('播放失败:', err));
        } else {
          console.log('暂停视频');
          videoElement.pause();
        }
      } catch (error) {
        console.error('视频控制出错:', error);
      }
    } else {
      console.error('未找到视频元素');
    }
  };

  return (
    <div
      key={avatar.id}
      className="avatar-card relative aspect-[3/4] rounded-xl overflow-hidden transition-all duration-100 group hover:shadow-[0_8px_20px_rgba(148,163,184,0.3)]"
    >
      {/* 背景渐变 - 使用浅色系渐变 */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-500/15 via-gray-400/15 to-zinc-500/15" />

      {/* 视频封面区域 */}
      <div className="absolute inset-0 rounded-xl overflow-hidden">
        {avatar.video_path ? (
          <video
            ref={videoRef}
            className="w-full h-full object-cover rounded-xl"
            poster=""
            preload="metadata"
            playsInline
          >
            <source src={avatar.video_path} type="video/mp4" />
            {/* 如果视频加载失败，显示占位符 */}
          </video>
        ) : (
          <div className="w-full h-full bg-gray-800/50 flex items-center justify-center rounded-xl">
            <div className="text-white/60 text-sm">暂无视频</div>
          </div>
        )}
      </div>

      {/* 播放按钮 - 居中显示 */}
      <div className="absolute inset-0 z-10 flex items-center justify-center">
        <button
          onClick={handlePlayVideo}
          className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30 hover:scale-110 transition-all duration-100 opacity-80 hover:opacity-100"
        >
          {isCurrentlyPlaying ? (
            <Pause className="w-8 h-8 text-white" />
          ) : (
            <Play className="w-8 h-8 text-white ml-1" />
          )}
        </button>
      </div>

      {/* 状态标识 */}
      <div className="absolute top-2 right-2">
        <div className={`${getStatusColor(avatar.status)} bg-black/40 backdrop-blur-sm rounded-full px-2 py-1`}>
          <div className="flex items-center gap-1">
            {getStatusIcon(avatar.status)}
            <span className="text-xs">{getStatusText(avatar.status)}</span>
          </div>
        </div>
      </div>

      {/* 遮罩渐变 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent rounded-xl"></div>

      {/* 删除按钮 - 右下角 */}
      <div className="absolute z-10 bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-100">
        <button
          onClick={() => onDelete(avatar.id)}
          className="p-2 text-red-400 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* 底部内容 */}
      <div className="absolute inset-x-0 bottom-0 p-4 space-y-1">
        {/* 标题 */}
        <h3 className="text-lg font-semibold text-white tracking-tight leading-tight truncate">
          {avatar.name}
        </h3>

        {/* 描述 */}
        <p className="text-white/70 text-sm line-clamp-2">
          {avatar.description || '暂无描述'}
        </p>

        {/* 创建时间 */}
        <div className="text-xs text-white/50">
          创建时间：{avatar.created_at ? new Date(avatar.created_at).toLocaleDateString() : '未知'}
        </div>
      </div>
    </div>
  );
}
