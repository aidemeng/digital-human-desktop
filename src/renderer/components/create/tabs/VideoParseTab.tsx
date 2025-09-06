'use client';

import { useState } from 'react';
import { RefreshCw, HelpCircle, Download } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import * as Tooltip from '@radix-ui/react-tooltip';
import {
  extractXiaohongshuContent,
  extractDouyinContent,
  extractNoteIdFromUrl,
  type ExtractedContent
} from '@/lib/api/contentExtract';

interface VideoParseTabProps {
  onContentExtracted: (content: ExtractedContent) => void;
}

export function VideoParseTab({ onContentExtracted }: VideoParseTabProps) {
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('xiaohongshu');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedContent, setExtractedContent] = useState<ExtractedContent | null>(null);

  // 支持的平台
  const platforms = [
    { value: 'xiaohongshu', label: '小红书' },
    { value: 'douyin', label: '抖音' }
  ];

  // 处理导入内容
  const handleImportContent = () => {
    if (extractedContent && onContentExtracted) {
      onContentExtracted(extractedContent);
    }
  };

  // 处理链接解析
  const handleExtractContent = async () => {
    if (!videoUrl.trim()) {
      return;
    }

    setIsExtracting(true);
    setExtractedContent(null);

    try {
      let content: ExtractedContent;

      if (selectedPlatform === 'xiaohongshu') {
        // 小红书链接处理
        const noteId = extractNoteIdFromUrl(videoUrl);
        if (noteId) {
          content = await extractXiaohongshuContent({ note_id: noteId });
        } else {
          content = await extractXiaohongshuContent({ short_url: videoUrl });
        }
      } else if (selectedPlatform === 'douyin') {
        // 抖音链接处理
        content = await extractDouyinContent({});
      } else {
        throw new Error('不支持的平台');
      }

      setExtractedContent(content);

    } catch (error) {
      console.error('内容提取失败:', error);
      // 这里可以添加错误提示
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Label className="text-sm font-medium text-white/90">视频链接</Label>
          <Tooltip.Provider delayDuration={200}>
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <div>
                  <HelpCircle className="h-4 w-4 text-gray-400 hover:text-gray-300 cursor-help transition-colors" />
                </div>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content
                  className="bg-gray-800 text-white/90 text-xs px-2 py-1 rounded shadow-lg border border-gray-600"
                  sideOffset={5}
                >
                  支持小红书、抖音链接解析
                  <Tooltip.Arrow className="fill-gray-800" />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </Tooltip.Provider>
        </div>
        <div className="flex items-center space-x-2">
          {/* 平台选择 */}
          <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
            <SelectTrigger className="w-14 h-9 border-0 bg-transparent hover:bg-transparent focus:ring-0 focus:outline-none text-xs p-0 justify-start text-white/90">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {platforms.map((platform) => (
                <SelectItem key={platform.value} value={platform.value}>
                  {platform.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* 链接输入框（内嵌解析按钮） */}
          <div className="relative flex-1">
            <Input
              placeholder={`请输入${platforms.find(p => p.value === selectedPlatform)?.label}的视频链接`}
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="h-9 pl-2 pr-12 bg-white/5 border-white/20 text-white/90 placeholder:text-gray-400"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleExtractContent();
                }
              }}
            />
            {/* 内嵌解析按钮 */}
            <button
              onClick={handleExtractContent}
              disabled={!videoUrl.trim() || isExtracting}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 px-2 py-1 text-xs text-blue-300 hover:text-blue-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
            >
              {'解析'}
            </button>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="rounded-lg p-4 h-[28rem] bg-white/5 overflow-y-auto">
          {isExtracting ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex items-center space-x-2">
                <RefreshCw className="h-4 w-4 animate-spin text-blue-400" />
                <span className="text-sm text-gray-300">正在解析内容...</span>
              </div>
            </div>
          ) : extractedContent ? (
            <div className="space-y-3">
              {extractedContent.title && (
                <div>
                  <h4 className="text-sm font-medium text-white/90 mb-1">标题</h4>
                  <p className="text-sm text-gray-200">{extractedContent.title}</p>
                </div>
              )}
              {extractedContent.content && (
                <div>
                  <h4 className="text-sm font-medium text-white/90 mb-1">内容</h4>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{extractedContent.content}</p>
                </div>
              )}
              {extractedContent.video_script && (
                <div>
                  <h4 className="text-sm font-medium text-white/90 mb-1">视频文案</h4>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap text-justify">{extractedContent.video_script}</p>
                </div>
              )}
              {extractedContent.author && (
                <div>
                  <h4 className="text-sm font-medium text-white/90 mb-1">作者</h4>
                  <p className="text-sm text-gray-200">{extractedContent.author}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center mt-16">
              解析后的文案将在这里显示
            </p>
          )}
        </div>

        {/* 导入按钮 */}
        <Button
          onClick={handleImportContent}
          disabled={!extractedContent}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white/90 disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          <Download className="h-4 w-4 mr-2" />
          导入到文案生成
        </Button>
      </div>
    </div>
  );
}
