'use client';

import { useState } from 'react';
import { Library, TrendingUp, Video } from 'lucide-react';
import { HotTrendsTab } from './tabs/HotTrendsTab';
import { VideoParseTab } from './tabs/VideoParseTab';
import { getHotTrendTitle, type HotTrend } from '@/lib/api/hotTrends';
import { type ExtractedContent } from '@/lib/api/contentExtract';
import { generateContent, type GenerateRequest } from '@/lib/api/contentGenerate';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ContentGenerationPanelProps {
  onScriptGenerated: (script: string, projectId?: number) => void;
}

export function ContentGenerationPanel({ onScriptGenerated }: ContentGenerationPanelProps) {
  // 抽屉状态
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeDrawerTab, setActiveDrawerTab] = useState('trending');

  // 内容状态
  const [inputContent, setInputContent] = useState<string>('');

  // 生成参数状态
  const [generationParams, setGenerationParams] = useState({
    style: '科普',
    duration: '3',
    contentType: '口播类',
    keyPoints: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);

  // 处理热点选择
  const handleHotTrendSelect = (trend: HotTrend) => {
    const trendTitle = getHotTrendTitle(trend);

    // 直接使用热点标题
    setInputContent(trendTitle);

    // 智能调整生成参数
    setGenerationParams(prev => ({
      ...prev,
      style: '解读',
      contentType: '热点爆款'
    }));

    // 关闭抽屉
    setIsDrawerOpen(false);
  };

  // 处理内容提取
  const handleContentExtracted = (content: ExtractedContent) => {
    // 只使用标题和视频文案
    let extractedText = '';
    if (content.video_script) {
      extractedText = content.video_script;
    } else if (content.title) {
      extractedText = content.title;
    }
    setInputContent(extractedText);

    // 智能调整生成参数
    setGenerationParams(prev => ({
      ...prev,
      style: '改写',
      contentType: '访谈+讲故事类'
    }));

    // 关闭抽屉
    setIsDrawerOpen(false);
  };

  // 处理手动输入
  const handleInputChange = (input: string) => {
    setInputContent(input);
  };

  // 统一生成处理
  const handleGenerate = async () => {
    if (isGenerating || !inputContent.trim()) return;

    setIsGenerating(true);
    try {
      // 构建请求数据
      const requestData: GenerateRequest = {
        title: '', // 可以从inputContent中提取标题，或者留空
        content: inputContent,
        content_type: generationParams.contentType,
        style: generationParams.style,
        duration: generationParams.duration,
        key_points: generationParams.keyPoints,
        model: 'gpt-5-chat-latest'
      };

      // 调用后端接口生成文案
      const result = await generateContent(requestData);

      if (onScriptGenerated) {
        onScriptGenerated(result.content, result.project_id);
      }
    } catch (error) {
      console.error('生成失败:', error);
      // 显示错误信息给用户
      if (onScriptGenerated) {
        onScriptGenerated(`生成失败：${error instanceof Error ? error.message : '未知错误'}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 标题和素材库按钮 */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white/90">
          获取灵感
        </h2>

        {/* 素材库抽屉触发器 */}
        <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              className="flex h-8 items-center space-x-2 bg-blue-400/20 border border-blue-300/50 text-blue-200 hover:bg-blue-400/30 hover:text-blue-100 hover:border-blue-300/70 transition-all duration-200 px-3 rounded-lg"
            >
              <Library className="h-4 w-4" />
              <span className="text-sm font-medium">素材库</span>
            </Button>
          </SheetTrigger>

          <SheetContent side="left" className="w-[30vw] sm:max-w-none bg-gray-900/95 backdrop-blur-md border-white/10">
            <SheetHeader>
              <SheetTitle className="flex items-center text-white/90">
                <Library className="h-5 w-5 mr-2" />
                素材库
              </SheetTitle>
            </SheetHeader>

            {/* 抽屉内选项卡 */}
            <Tabs value={activeDrawerTab} onValueChange={setActiveDrawerTab} className="mt-6">
              <TabsList className="grid w-full grid-cols-2 bg-white/10">
                <TabsTrigger value="trending" className="text-white/90 data-[state=active]:bg-white/20 data-[state=active]:text-white/90">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  热点选取
                </TabsTrigger>
                <TabsTrigger value="parse" className="text-white/90 data-[state=active]:bg-white/20 data-[state=active]:text-white/90">
                  <Video className="h-4 w-4 mr-2" />
                  解析视频
                </TabsTrigger>
              </TabsList>

              <TabsContent value="trending" className="mt-4">
                <HotTrendsTab onHotTrendSelect={handleHotTrendSelect} />
              </TabsContent>

              <TabsContent value="parse" className="mt-4">
                <VideoParseTab onContentExtracted={handleContentExtracted} />
              </TabsContent>
            </Tabs>
          </SheetContent>
        </Sheet>
      </div>

      {/* 内容输入区域 */}
      <div>
        <Label className="block text-sm font-medium text-white/90 mb-3">
          内容输入
        </Label>
        <Textarea
          placeholder="请描述您的视频主题或从素材库选择内容..."
          value={inputContent}
          onChange={(e) => handleInputChange(e.target.value)}
          className="min-h-[6rem] resize-none bg-white/5 border-white/20 text-white/90 placeholder:text-gray-400 hover:bg-white/10 focus:ring-blue-400/50 focus:border-blue-400"
        />
        <p className="text-xs text-gray-400 mt-2">
          💡 可手动输入或点击"素材库"选择热点/解析视频
        </p>
      </div>

      {/* 生成设置区域 */}
      <div className="pb-0.5">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-3">
              <Label className="text-sm font-medium text-white/90">文案风格</Label>
              <Select
                value={generationParams.style}
                onValueChange={(value) => setGenerationParams(prev => ({...prev, style: value}))}
              >
                <SelectTrigger className="h-9 bg-white/5 border-white/20 text-white/90 hover:bg-white/10 focus:ring-blue-400/50 focus:border-blue-400">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="科普">科普</SelectItem>
                  <SelectItem value="幽默">幽默</SelectItem>
                  <SelectItem value="严肃">严肃</SelectItem>
                  <SelectItem value="轻松">轻松</SelectItem>
                  <SelectItem value="专业">专业</SelectItem>
                  <SelectItem value="正式">正式</SelectItem>
                  <SelectItem value="解读">解读</SelectItem>
                  <SelectItem value="改写">改写</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium text-white/90">目标时长</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  value={generationParams.duration}
                  onChange={(e) => setGenerationParams(prev => ({...prev, duration: e.target.value}))}
                  className="w-20 h-9 bg-white/5 border-white/20 text-white/90 hover:bg-white/10 focus:ring-blue-400/50 focus:border-blue-400"
                  min="1"
                  max="10"
                />
                <span className="text-sm text-gray-400">分钟</span>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium text-white/90">内容类型</Label>
              <Select
                value={generationParams.contentType}
                onValueChange={(value) => setGenerationParams(prev => ({...prev, contentType: value}))}
              >
                <SelectTrigger className="h-9 bg-white/5 border-white/20 text-white/90 hover:bg-white/10 focus:ring-blue-400/50 focus:border-blue-400">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="访谈+讲故事类">访谈+讲故事类</SelectItem>
                  <SelectItem value="创业实战记录类">创业实战记录类</SelectItem>
                  <SelectItem value="访谈类">访谈类</SelectItem>
                  <SelectItem value="口播类">口播类</SelectItem>
                  <SelectItem value="商业获客类">商业获客类</SelectItem>
                  <SelectItem value="商业认知爆款类">商业认知爆款类</SelectItem>
                  <SelectItem value="热点爆款">热点爆款</SelectItem>
                  <SelectItem value="情绪型口播">情绪型口播</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium text-white/90">核心要点</Label>
            <Textarea
              placeholder="输入希望突出的核心要点或关键词..."
              value={generationParams.keyPoints}
              onChange={(e) => setGenerationParams(prev => ({...prev, keyPoints: e.target.value}))}
              className="min-h-[6rem] resize-none bg-white/5 border-white/20 text-white/90 placeholder:text-gray-400 hover:bg-white/10 focus:ring-blue-400/50 focus:border-blue-400"
            />
          </div>
        </div>
      </div>

      {/* 生成按钮 */}
      <Button
        onClick={handleGenerate}
        disabled={isGenerating || !inputContent.trim()}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white/90 border-0"
      >
        {isGenerating ? '正在生成中...' : 'AI生成文案草稿'}
      </Button>
    </div>
  );
}
