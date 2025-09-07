import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AvatarTemplate, getAvatarTemplates } from '@/lib/api/avatarTemplates';
import { generateVideo, pollVideoStatus } from '@/lib/api/video';
import {
  AvatarTemplateSelector,
  VideoGenerationPanel,
  AvatarPreviewModal
} from '@/components/video';

export default function VideoPage() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [selectedAvatar, setSelectedAvatar] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState('全部');
  const [previewAvatar, setPreviewAvatar] = useState<number | null>(null);
  const [avatarTemplates, setAvatarTemplates] = useState<AvatarTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  // 极简队列状态
  const [taskId, setTaskId] = useState<string | null>(null);
  const [queueStatus, setQueueStatus] = useState<'queued' | 'processing' | 'completed' | 'failed' | null>(null);
  const [queuePosition, setQueuePosition] = useState<number | null>(null);

  // 从URL参数获取传递的数据
  useEffect(() => {
    const audioUrlParam = searchParams.get('audio_url');
    const projectIdParam = searchParams.get('project_id');

    console.log('URL参数:', { audioUrlParam, projectIdParam });

    if (audioUrlParam) setAudioUrl(decodeURIComponent(audioUrlParam));
    if (projectIdParam) {
      const parsedProjectId = parseInt(projectIdParam, 10);
      if (!isNaN(parsedProjectId)) {
        setProjectId(parsedProjectId);
      } else {
        console.error('无效的 project_id:', projectIdParam);
      }
    }
  }, [searchParams]);

  // 加载数字人模版
  useEffect(() => {
    loadAvatarTemplates();
  }, []);

  const loadAvatarTemplates = async () => {
    try {
      setLoading(true);
      const templates = await getAvatarTemplates();
      setAvatarTemplates(templates);
    } catch (error) {
      console.error('加载数字人模版失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedAvatar || !projectId) {
      console.error('缺少必要参数: selectedAvatar 或 projectId');
      return;
    }

    setIsGenerating(true);
    setGeneratedVideo(null);
    setQueueStatus(null);
    setQueuePosition(null);

    try {
      // 1. 提交视频生成任务
      const generateResult = await generateVideo({
        project_id: projectId,
        avatar_id: selectedAvatar
      });

      if (!generateResult.success) {
        throw new Error('提交任务失败');
      }

      // 保存任务ID
      setTaskId(generateResult.task_id);
      setQueueStatus(generateResult.status);
      setQueuePosition(generateResult.position);

      console.log('任务已提交:', {
        taskId: generateResult.task_id,
        status: generateResult.status,
        position: generateResult.position
      });

      // 2. 开始轮询状态
      const stopPolling = pollVideoStatus(
        generateResult.task_id,
        // 进度回调
        (statusInfo) => {
          console.log('视频生成状态:', statusInfo.status, statusInfo.position);
          setQueueStatus(statusInfo.status);
          setQueuePosition(statusInfo.position || null);
        },
        // 完成回调
        (videoUrl: string) => {
          setGeneratedVideo(videoUrl);
          setIsGenerating(false);
          setQueueStatus('completed');
          console.log('视频生成完成！');
        },
        // 错误回调
        (error: string) => {
          console.error('视频生成失败:', error);
          setIsGenerating(false);
          setQueueStatus('failed');
        }
      );

      // 可以保存 stopPolling 函数用于取消操作
      // setStopPolling(() => stopPolling);

    } catch (error) {
      console.error('视频生成失败:', error);
      setIsGenerating(false);
      setQueueStatus('failed');
    }
  };

  return (
    <div className="min-h-screen pt-14">
      <div className="h-[calc(100vh-3.5rem)] flex border-t border-t-white/10">
        <AvatarTemplateSelector
          avatarTemplates={avatarTemplates}
          loading={loading}
          selectedAvatar={selectedAvatar}
          filterCategory={filterCategory}
          onSelectAvatar={setSelectedAvatar}
          onFilterChange={setFilterCategory}
          onPreviewAvatar={setPreviewAvatar}
        />

        <VideoGenerationPanel
          audioUrl={audioUrl}
          generatedVideo={generatedVideo}
          selectedAvatar={selectedAvatar}
          isGenerating={isGenerating}
          onGenerateVideo={handleGenerateVideo}
          queueStatus={queueStatus}
          queuePosition={queuePosition}
        />
      </div>

      <AvatarPreviewModal
        previewAvatar={previewAvatar}
        avatarTemplates={avatarTemplates}
        onClose={() => setPreviewAvatar(null)}
        onSelectAvatar={setSelectedAvatar}
      />
    </div>
  );
}
