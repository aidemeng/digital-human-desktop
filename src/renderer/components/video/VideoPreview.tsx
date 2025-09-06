'use client';

import { Button } from '@/components/ui/button';
import { Play, Download, Settings } from 'lucide-react';

interface VideoPreviewProps {
  generatedVideo: string | null;
}

export default function VideoPreview({ generatedVideo }: VideoPreviewProps) {
  return (
    <div className="flex-1 mb-6">
      <h3 className="text-lg font-medium text-white/90 mb-3">视频预览</h3>
      <div className="bg-black/20 border border-white/10 rounded-lg min-h-[500px] flex items-center justify-center">
        {generatedVideo ? (
          <div className="w-full flex flex-col p-4">
            <div className="bg-gray-800 rounded-lg flex items-center justify-center p-4 mb-4">
              <video
                src={generatedVideo}
                controls
                className="rounded-lg"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            </div>
            <div className="flex justify-center gap-3">
              <Button variant="outline" className="border-white/20">
                <Download className="w-4 h-4 mr-2" />
                下载视频
              </Button>
              <Button variant="outline" className="border-white/20">
                <Settings className="w-4 h-4 mr-2" />
                编辑设置
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Play className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-white/60 mb-2">选择数字人模板开始生成视频</p>
            <p className="text-sm text-white/40">生成的视频将在这里预览</p>
          </div>
        )}
      </div>
    </div>
  );
}
