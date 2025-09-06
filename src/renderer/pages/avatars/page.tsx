'use client';

import { useState, useEffect } from 'react';
import {
  AvatarTemplate,
  getAvatarTemplates,
  deleteAvatarTemplate
} from '@/lib/api/avatarTemplates';
import {
  AvatarPageHeader,
  AvatarGrid,
  CreateAvatarModal,
  LoadingState
} from '@/components/avatars';
import { Toast } from '@/components/ui/toast';

export default function AvatarsPage() {
  const [avatars, setAvatars] = useState<AvatarTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // 加载数字人模版列表
  useEffect(() => {
    loadAvatars();
  }, []);

  const loadAvatars = async () => {
    try {
      setLoading(true);
      const data = await getAvatarTemplates();
      setAvatars(data);
    } catch (error) {
      console.error('加载数字人模版失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAvatar = async (id: number) => {
    if (confirm('确定要删除这个数字人吗？此操作不可恢复。')) {
      try {
        await deleteAvatarTemplate(id);
        setAvatars(avatars.filter(avatar => avatar.id !== id));
        Toast.success('删除成功');
      } catch (error: any) {
        console.error('删除失败:', error);
        Toast.error(`删除失败: ${error.message || '未知错误'}`);
      }
    }
  };

  const handleCreateSuccess = async () => {
    await loadAvatars();
  };

  return (
    <div className="min-h-screen pt-20 p-6">
      <div className="max-w-7xl mx-auto">
        <AvatarPageHeader onCreateClick={() => setShowUploadModal(true)} />

        {loading ? (
          <LoadingState />
        ) : (
          <AvatarGrid
            avatars={avatars}
            onDeleteAvatar={handleDeleteAvatar}
          />
        )}

        <CreateAvatarModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onSuccess={handleCreateSuccess}
        />
      </div>
    </div>
  );
}
