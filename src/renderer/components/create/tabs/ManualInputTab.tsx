'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';

interface ManualInputTabProps {
  onInputChange: (input: string) => void;
}

export function ManualInputTab({ onInputChange }: ManualInputTabProps) {
  const [prompt, setPrompt] = useState('');

  const handleInputChange = (value: string) => {
    setPrompt(value);
    onInputChange(value);
  };

  return (
    <div className="space-y-4">
      <Textarea
        placeholder="请描述您的视频主题或输入关键词，AI将为您生成完整文案"
        value={prompt}
        onChange={(e) => handleInputChange(e.target.value)}
        className="min-h-[8rem] resize-none"
      />

      <p className="text-xs text-gray-500">
        示例：健康生活方式、科技产品评测、美食制作教程等
      </p>
    </div>
  );
}
