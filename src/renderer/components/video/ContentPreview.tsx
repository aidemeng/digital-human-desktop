'use client';

interface ContentPreviewProps {
  audioUrl: string | null;
}

export default function ContentPreview({ audioUrl }: ContentPreviewProps) {
  return (
    <div className="mb-6">
      <h3 className="text-lg font-medium text-white/90 mb-3">音频预览</h3>
      <div className="bg-black/20 border border-white/10 rounded-lg p-4">
        {audioUrl ? (
          <div>
            <label className="text-sm text-white/60 mb-2 block">音频内容</label>
            <audio
              controls
              className="w-full h-8"
              style={{ filter: 'invert(1)' }}
            >
              <source src={audioUrl} type="audio/mpeg" />
              您的浏览器不支持音频播放
            </audio>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-white/60">暂无音频内容</p>
            <p className="text-white/40 text-sm mt-1">请先生成音频内容</p>
          </div>
        )}
      </div>
    </div>
  );
}
