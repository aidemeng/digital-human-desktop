/**
 * 文件上传API
 */

import axios from 'axios';

export interface UploadResponse {
  success: boolean;
  url?: string;
  object_key?: string;
  file_size?: number;
  content_type?: string;
  message?: string;
  error?: string;
}

/**
 * 上传文件到OSS
 * 
 * @param file 要上传的文件
 * @param fileType 文件类型 (image/audio/video)
 * @param prefix 存储前缀，可选
 * @returns 上传结果
 */
export const uploadFile = async (
  file: File | Blob, 
  fileType: 'image' | 'audio' | 'video',
  prefix?: string
): Promise<UploadResponse> => {
  try {
    const formData = new FormData();
    
    // 如果是Blob，需要提供文件名
    if (file instanceof Blob && !(file instanceof File)) {
      const extension = fileType === 'audio' ? 'mp3' : fileType === 'video' ? 'mp4' : 'jpg';
      formData.append('file', file, `${Date.now()}.${extension}`);
    } else {
      formData.append('file', file);
    }
    
    formData.append('file_type', fileType);
    
    if (prefix) {
      formData.append('prefix', prefix);
    }

    const response = await axios.post('/api/v1/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.status !== 200) {
      throw new Error(`上传失败: ${response.status} ${response.statusText}`);
    }

    const result: UploadResponse = response.data;
    
    if (!result.success) {
      throw new Error(result.error || '上传失败');
    }

    return result;
  } catch (error) {
    console.error('文件上传失败:', error);
    throw error;
  }
};

/**
 * 上传图片文件
 */
export const uploadImage = async (file: File, prefix?: string): Promise<UploadResponse> => {
  return uploadFile(file, 'image', prefix);
};

/**
 * 上传音频文件
 */
export const uploadAudio = async (file: File, prefix?: string): Promise<UploadResponse> => {
  return uploadFile(file, 'audio', prefix);
};

/**
 * 上传视频文件
 */
export const uploadVideo = async (file: File, prefix?: string): Promise<UploadResponse> => {
  return uploadFile(file, 'video', prefix);
};

/**
 * 获取上传配置信息
 */
export const getUploadInfo = async () => {
  try {
    const response = await fetch('/api/v1/upload/info');
    
    if (!response.ok) {
      throw new Error(`获取上传配置失败: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('获取上传配置失败:', error);
    throw error;
  }
};
