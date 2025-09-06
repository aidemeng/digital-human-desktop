'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Loader } from 'lucide-react';
import { createAvatarTemplate, validateVideoFile } from '@/lib/api/avatarTemplates';
import { Toast } from '@/components/ui/toast';

interface CreateAvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateAvatarModal({ isOpen, onClose, onSuccess }: CreateAvatarModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [avatarName, setAvatarName] = useState('');
  const [avatarDescription, setAvatarDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleCreateAvatar = async () => {
    if (!selectedFile || !avatarName) return;

    // 验证文件
    const validation = validateVideoFile(selectedFile);
    if (!validation.valid) {
      Toast.error(validation.error || '文件验证失败');
      return;
    }

    setIsUploading(true);
    try {
      // 创建数字人模版（包含视频上传）
      const createResult = await createAvatarTemplate({
        file: selectedFile,
        name: avatarName,
        description: avatarDescription,
      });

      if (createResult.success) {
        // 重置表单
        setSelectedFile(null);
        setAvatarName('');
        setAvatarDescription('');
        onClose();
        onSuccess();
        Toast.success('数字人创建成功！');
      } else {
        throw new Error(createResult.message);
      }
    } catch (error: any) {
      console.error('创建数字人失败:', error);
      Toast.error(`创建失败: ${error.message || '未知错误'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (!isUploading) {
      setSelectedFile(null);
      setAvatarName('');
      setAvatarDescription('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-white/10 rounded-lg w-full max-w-md mx-4">
        <div className="p-6">
          <h3 className="text-lg font-medium text-white/90 mb-4">创建新的数字人</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/70 mb-2">数字人名称</label>
              <input
                type="text"
                value={avatarName}
                onChange={(e) => setAvatarName(e.target.value)}
                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white/90 focus:border-blue-500 focus:outline-none"
                placeholder="为您的数字人起个名字"
                disabled={isUploading}
              />
            </div>
            
            <div>
              <label className="block text-sm text-white/70 mb-2">描述（可选）</label>
              <textarea
                value={avatarDescription}
                onChange={(e) => setAvatarDescription(e.target.value)}
                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white/90 focus:border-blue-500 focus:outline-none resize-none"
                rows={3}
                placeholder="简单描述这个数字人的用途"
                disabled={isUploading}
              />
            </div>
            
            <div>
              <label className="block text-sm text-white/70 mb-2">上传视频（10秒左右）</label>
              <div className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center">
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="video-upload"
                  disabled={isUploading}
                />
                <label htmlFor="video-upload" className={`cursor-pointer ${isUploading ? 'pointer-events-none opacity-50' : ''}`}>
                  <Upload className="w-8 h-8 text-white/50 mx-auto mb-2" />
                  <p className="text-white/70 mb-1">点击上传视频文件</p>
                  <p className="text-xs text-white/50">支持 MP4, MOV, AVI 格式</p>
                </label>
                {selectedFile && (
                  <p className="text-sm text-blue-400 mt-2">
                    已选择：{selectedFile.name}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isUploading}
              className="flex-1 border-white/20 text-white/70 hover:bg-white/10"
            >
              取消
            </Button>
            <Button
              onClick={handleCreateAvatar}
              disabled={!selectedFile || !avatarName || isUploading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  创建中...
                </>
              ) : (
                '开始创建'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
