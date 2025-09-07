'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Video, FileText, Mic } from 'lucide-react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateProjectModal({ isOpen, onClose, onSuccess }: CreateProjectModalProps) {
  const [selectedType, setSelectedType] = useState<'video' | 'audio' | 'script'>('video');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const projectTypes = [
    {
      type: 'video' as const,
      icon: Video,
      title: '视频项目',
      description: '创建数字人视频内容'
    },
    {
      type: 'audio' as const,
      icon: Mic,
      title: '音频项目',
      description: '生成语音音频内容'
    },
    {
      type: 'script' as const,
      icon: FileText,
      title: '文案草稿',
      description: '编写和管理文案内容'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      // 模拟创建项目API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 重置表单
      setTitle('');
      setDescription('');
      setSelectedType('video');
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error('创建项目失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal内容 */}
      <div className="relative w-full max-w-md mx-4">
        <div className="bg-gray-900/95 backdrop-blur-xl border border-gray-700/50 rounded-2xl shadow-2xl">
          <div className="p-6 relative">
            {/* 关闭按钮 */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center text-gray-400 rounded"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">
                新建项目
              </h2>
              <p className="text-gray-400 text-sm">选择项目类型并填写基本信息</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 项目类型选择 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  项目类型
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {projectTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.type}
                        type="button"
                        onClick={() => setSelectedType(type.type)}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          selectedType === type.type
                            ? 'border-blue-500/50 bg-blue-500/10 text-white'
                            : 'border-gray-600/50 bg-gray-800/50 text-gray-300 hover:border-gray-500/50'
                        }`}
                      >
                        <div className="flex items-center">
                          <Icon className="w-5 h-5 mr-3" />
                          <div>
                            <div className="font-medium text-sm">{type.title}</div>
                            <div className="text-xs opacity-70">{type.description}</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 项目标题 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  项目标题 *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-800/50 border border-gray-600/50 rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-transparent transition-all"
                  placeholder="请输入项目标题"
                  disabled={isSubmitting}
                  required
                />
              </div>

              {/* 项目描述 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  项目描述 (可选)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-800/50 border border-gray-600/50 rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-transparent transition-all resize-none"
                  placeholder="简单描述项目内容"
                  rows={3}
                  disabled={isSubmitting}
                />
              </div>

              {/* 创建按钮 */}
              <button
                type="submit"
                disabled={isSubmitting || !title.trim()}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                {isSubmitting ? '创建中...' : '创建项目'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
