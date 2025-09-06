import { get, post } from './http';

// 数字人模版数据类型定义
export interface AvatarTemplate {
  id: number;
  user_id?: number | null;
  name: string;
  description?: string | null;
  video_path: string;
  gender?: 'male' | 'female' | null;
  style?: string | null;
  status: 'active' | 'training' | 'failed';
  sort_order: number;
  created_at?: string;
}

// 创建数字人模版请求参数
export interface CreateAvatarTemplateRequest {
  file: File;
  name: string;
  description?: string;
  gender?: 'male' | 'female';
  style?: string;
  sort_order?: number;
}

// 创建数字人模版响应
export interface CreateAvatarTemplateResponse {
  success: boolean;
  message: string;
  data?: {
    template_id: number;
    name: string;
  };
}



// API 函数

/**
 * 获取数字人模版列表
 */
export const getAvatarTemplates = async (): Promise<AvatarTemplate[]> => {
  return get<AvatarTemplate[]>('/api/v1/avatars/templates');
};

/**
 * 根据ID获取单个数字人模版
 * @param template_id 模版ID
 */
export const getAvatarTemplate = async (template_id: number): Promise<AvatarTemplate> => {
  return get<AvatarTemplate>(`/api/v1/avatars/template/${template_id}`);
};

/**
 * 创建数字人模版（包含视频上传）
 * @param data 创建请求参数
 */
export const createAvatarTemplate = async (data: CreateAvatarTemplateRequest): Promise<CreateAvatarTemplateResponse> => {
  const formData = new FormData();
  formData.append('file', data.file);
  formData.append('name', data.name);

  if (data.description) {
    formData.append('description', data.description);
  }
  if (data.gender) {
    formData.append('gender', data.gender);
  }
  if (data.style) {
    formData.append('style', data.style);
  }
  if (data.sort_order !== undefined) {
    formData.append('sort_order', data.sort_order.toString());
  }

  return post<CreateAvatarTemplateResponse>('/api/v1/avatars/create', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * 删除数字人模版
 * @param template_id 模版ID
 */
export const deleteAvatarTemplate = async (template_id: number): Promise<{ success: boolean; message: string }> => {
  return post<{ success: boolean; message: string }>(`/api/v1/avatars/delete/${template_id}`, {});
};

// 辅助函数

/**
 * 获取状态显示文本
 */
export const getStatusText = (status: string): string => {
  switch (status) {
    case 'active':
      return '可用';
    case 'training':
      return '训练中';
    case 'failed':
      return '训练失败';
    default:
      return '未知状态';
  }
};

/**
 * 获取性别显示文本
 */
export const getGenderText = (gender?: string | null): string => {
  switch (gender) {
    case 'male':
      return '男性';
    case 'female':
      return '女性';
    default:
      return '未设置';
  }
};

/**
 * 验证视频文件
 */
export const validateVideoFile = (file: File): { valid: boolean; error?: string } => {
  // 检查文件类型
  if (!file.type.startsWith('video/')) {
    return { valid: false, error: '请选择视频文件' };
  }

  // 检查文件大小（限制为100MB）
  const maxSize = 100 * 1024 * 1024; // 100MB
  if (file.size > maxSize) {
    return { valid: false, error: '视频文件大小不能超过100MB' };
  }

  // 检查文件格式
  const allowedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: '支持的视频格式：MP4, MOV, AVI, WebM' };
  }

  return { valid: true };
};
