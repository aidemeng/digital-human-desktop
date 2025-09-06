'use client';

import ContentPreview from './ContentPreview';
import VideoPreview from './VideoPreview';
import GenerateButton from './GenerateButton';

interface VideoGenerationPanelProps {
  audioUrl: string | null;
  generatedVideo: string | null;
  selectedAvatar: number | null;
  isGenerating: boolean;
  onGenerateVideo: () => void;
  // 极简队列状态
  queueStatus?: 'queued' | 'processing' | 'completed' | 'failed' | null;
  queuePosition?: number | null;
}

export default function VideoGenerationPanel({
  audioUrl,
  generatedVideo,
  selectedAvatar,
  isGenerating,
  onGenerateVideo,
  queueStatus,
  queuePosition
}: VideoGenerationPanelProps) {
  return (
    <div className="flex-1 p-6 flex flex-col">
      <ContentPreview audioUrl={audioUrl} />

      {/* 队列状态显示 */}
      {isGenerating && queueStatus && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            {queueStatus === 'queued' && (
              <>
                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                <span className="text-blue-700">
                  排队中，位置: {queuePosition || 0}
                </span>
              </>
            )}
            {queueStatus === 'processing' && (
              <>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-blue-700">正在生成中...</span>
              </>
            )}
          </div>
        </div>
      )}

      <VideoPreview generatedVideo={generatedVideo} />
      <GenerateButton
        selectedAvatar={selectedAvatar}
        audioUrl={audioUrl}
        isGenerating={isGenerating}
        onGenerate={onGenerateVideo}
        queueStatus={queueStatus}
      />
    </div>
  );
}
