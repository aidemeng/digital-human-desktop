import { post } from './http';

// 生成请求接口
export interface GenerateRequest {
  title: string;
  content: string;
  content_type: string;
  style: string;
  duration: string;
  key_points: string;
  model?: string;
}

// 项目创建响应接口
export interface ProjectResponse {
  project_id: number;
  content: string;
}

// 生成响应接口
export interface GenerateResponse {
  success: boolean;
  data: ProjectResponse;
  message?: string;
}

// 调用后端生成接口
export const generateContent = async (requestData: GenerateRequest): Promise<ProjectResponse> => {
  const response = await post<GenerateResponse>('/api/v1/content/generate', {
    ...requestData,
    model: requestData.model || 'gpt-4'
  });

  if (!response.success) {
    throw new Error(response.message || '生成失败');
  }

  // 现在后端总是返回项目信息
  return response.data as ProjectResponse;
};