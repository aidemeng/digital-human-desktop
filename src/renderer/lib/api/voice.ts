/**
 * 语音生成API调用
 */

import { post } from './http';

// 请求类型定义
export interface VoiceGenerateRequest {
  project_id?: number;  // 项目ID
  text?: string;  // 可选，如果有project_id则可以不提供
  voice?: string;
  model?: string;
  speed?: number;
  vol?: number;
  pitch?: number;
  emotion?: string;
  language?: string;
}

export interface VoiceListRequest {
  language?: string;
  gender?: string;
}

export interface VoiceCloneRequest {
  project_id?: number;  // 项目ID
  text?: string;  // 可选，如果有project_id则可以不提供
  voice_id: string;  // 音色ID
}

// 响应类型定义
export interface VoiceSettings {
  voice: string;
  speed: number;
  vol: number;
  pitch: number;
  emotion: string;
  language: string;
}

export interface ProjectResponse {
  project_id: number;
  audio_url: string;
  voice_settings: VoiceSettings;
}

export interface VoiceGenerateResponse {
  success: boolean;
  message: string;
  data?: ProjectResponse;
}

export interface VoiceInfo {
  id: number;
  voice_id: string;
  name: string;
  description: string;
  preview_url?: string;
  gender?: string;
  language?: string;
  created_at?: string;
  has_preview: boolean;
  is_system: boolean;  // 是否为系统音色
}

export interface VoiceListResponse {
  success: boolean;
  message: string;
  data?: {
    voices: VoiceInfo[];
    total: number;
    success: boolean;
    message: string;
  };
}

/**
 * 生成语音
 */
export const generateVoice = async (request: VoiceGenerateRequest): Promise<ProjectResponse> => {
  // 构建请求参数
  const requestData: VoiceGenerateRequest = {
    text: request.text,
    voice: request.voice || 'male-qn-qingse',
    model: request.model || 'speech-02-hd',
    speed: request.speed || 1.0,
    vol: request.vol || 1.0,
    pitch: request.pitch || 0,
    emotion: request.emotion || 'calm',
    language: request.language || 'auto'
  };

  // 如果有项目ID，则使用项目模式
  if (request.project_id) {
    requestData.project_id = request.project_id;
  }

  const response = await post<VoiceGenerateResponse>('/api/v1/voice/generate', requestData);

  if (!response.success) {
    throw new Error(response.message || '语音生成失败');
  }

  if (!response.data?.audio_url) {
    throw new Error('未获取到音频URL');
  }

  return response.data;
};

/**
 * 声音复刻生成音频
 */
export const cloneVoice = async (request: VoiceCloneRequest): Promise<ProjectResponse> => {
  // 构建请求参数
  const requestData: VoiceCloneRequest = {
    text: request.text,
    voice_id: request.voice_id
  };

  // 如果有项目ID，则使用项目模式
  if (request.project_id) {
    requestData.project_id = request.project_id;
  }

  const response = await post<VoiceGenerateResponse>('/api/v1/voice/clone', requestData);

  if (!response.success) {
    throw new Error(response.message || '声音复刻失败');
  }

  if (!response.data?.audio_url) {
    throw new Error('未获取到音频URL');
  }

  return response.data;
};

/**
 * 获取音色列表
 */
export const getVoiceList = async (options?: { language?: string; gender?: string }): Promise<VoiceInfo[]> => {
  const response = await post<VoiceListResponse>('/api/v1/voice/voices', {
    language: options?.language,
    gender: options?.gender
  });

  if (!response.success) {
    throw new Error(response.message || '获取音色列表失败');
  }

  // 返回音色列表
  return response.data?.voices || [];
};

/**
 * 语音生成工具类
 */
export class VoiceGenerator {
  private currentAudio: HTMLAudioElement | null = null;

  /**
   * 生成并播放语音
   */
  async generateAndPlay(request: VoiceGenerateRequest): Promise<void> {
    try {
      // 停止当前播放的音频
      this.stop();

      // 生成语音
      const data = await generateVoice(request);

      // 播放音频
      this.currentAudio = new Audio(data.audio_url);
      await this.currentAudio.play();
    } catch (error) {
      console.error('语音生成播放失败:', error);
      throw error;
    }
  }

  /**
   * 停止当前播放的音频
   */
  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  /**
   * 检查是否正在播放
   */
  isPlaying(): boolean {
    return this.currentAudio !== null && !this.currentAudio.paused;
  }
}

// 创建全局实例
export const voiceGenerator = new VoiceGenerator();
