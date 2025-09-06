'use client';

import { useState } from 'react';
import { Sparkles, Scissors, RotateCcw } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface ScriptEditorProps {
  title: string;
  script: string;
  onTitleChange: (title: string) => void;
  onScriptChange: (script: string) => void;
}

export function ScriptEditor({ title, script, onTitleChange, onScriptChange }: ScriptEditorProps) {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const maxLength = 800;

  const handleOptimize = async (type: 'polish' | 'shorten' | 'rewrite') => {
    if (!script.trim()) return;
    
    setIsOptimizing(true);
    try {
      // 模拟AI优化
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      let optimizedScript = script;
      switch (type) {
        case 'polish':
          optimizedScript = script + '\n\n[已润色优化]';
          break;
        case 'shorten':
          optimizedScript = script.substring(0, Math.floor(script.length * 0.7)) + '\n\n[已精简内容]';
          break;
        case 'rewrite':
          optimizedScript = '重新改写的文案内容：\n\n' + script.split('\n').reverse().join('\n');
          break;
      }
      
      onScriptChange(optimizedScript);
    } catch (error) {
      console.error('优化文案失败:', error);
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <div>
      {/* 视频标题区域 */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-white/90 mb-3">
          视频标题
        </Label>
        <Input
          placeholder="在此输入您的视频标题..."
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          className="text-sm font-medium h-9 bg-white/5 border-white/20 text-white/90 placeholder:text-gray-400"
        />
      </div>

      {/* 视频文案标题 */}
      <Label className="block text-sm font-medium text-white/90 mb-3">
        视频文案
      </Label>

      {/* 文案编辑区 */}
      <div className="relative">
        <Textarea
          placeholder="在此输入您的视频文案..."
          value={script}
          onChange={(e) => onScriptChange(e.target.value)}
          className="h-[30rem] text-sm leading-relaxed resize-none pb-16 overflow-y-auto bg-white/5 border-white/20 rounded-2xl text-white/90 placeholder:text-gray-400"
          style={{ lineHeight: '1.8' }}
        />

        {/* AI优化工具栏 - 编辑框内部底部 */}
        <div className="absolute bottom-3 right-20 flex items-center justify-center space-x-1">
          <button
            onClick={() => handleOptimize('polish')}
            disabled={!script.trim() || isOptimizing}
            className="flex items-center space-x-1 px-2 py-1 text-xs text-blue-300 hover:bg-white/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="润色文案"
          >
            <Sparkles className="h-3 w-3" />
            <span>润色</span>
          </button>

          <div className="w-px h-4 bg-white/20"></div>

          <button
            onClick={() => handleOptimize('shorten')}
            disabled={!script.trim() || isOptimizing}
            className="flex items-center space-x-1 px-2 py-1 text-xs text-blue-300 hover:bg-white/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="精简内容"
          >
            <Scissors className="h-3 w-3" />
            <span>精简</span>
          </button>

          <div className="w-px h-4 bg-white/20"></div>

          <button
            onClick={() => handleOptimize('rewrite')}
            disabled={!script.trim() || isOptimizing}
            className="flex items-center space-x-1 px-2 py-1 text-xs text-blue-300 hover:bg-white/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="改写段落"
          >
            <RotateCcw className="h-3 w-3" />
            <span>改写</span>
          </button>

          {isOptimizing && (
            <>
              <div className="w-px h-4 bg-white/20"></div>
              <div className="flex items-center space-x-1 px-2 py-1">
                <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs text-blue-300">优化中</span>
              </div>
            </>
          )}
        </div>

        {/* 字数统计 - 移到工具栏右侧 */}
        <div className="absolute bottom-3 right-3 text-xs text-gray-300 bg-black/50 backdrop-blur-sm px-2 py-1 rounded border border-white/20">
          <span className={script.length > maxLength ? 'text-red-400' : ''}>
            {script.length}
          </span>
          <span>/{maxLength}</span>
        </div>
      </div>

      {/* 编辑提示 */}
      {script.length > maxLength && (
        <div className="mt-3 text-sm text-red-400">
          文案长度超出建议范围，建议精简内容以获得更好的观看体验
        </div>
      )}


    </div>
  );
}
