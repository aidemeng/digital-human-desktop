'use client';

import { Button } from '@/components/ui/button';

interface GenerateButtonProps {
  selectedAvatar: number | null;
  audioUrl: string | null;
  isGenerating: boolean;
  onGenerate: () => void;
  queueStatus?: 'queued' | 'processing' | 'completed' | 'failed' | null;
}

export default function GenerateButton({
  selectedAvatar,
  audioUrl,
  isGenerating,
  onGenerate,
  queueStatus
}: GenerateButtonProps) {

  const getButtonText = () => {
    if (!isGenerating) {
      return '生成数字人视频';
    }

    switch (queueStatus) {
      case 'queued':
        return '排队中...';
      case 'processing':
        return '生成中...';
      default:
        return '处理中...';
    }
  };

  return (
    <div className="flex justify-center">
      <Button
        onClick={onGenerate}
        disabled={!selectedAvatar || !audioUrl || isGenerating}
        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            {getButtonText()}
          </>
        ) : (
          getButtonText()
        )}
      </Button>
    </div>
  );
}
