// 聊天相关类型
export type MessageRole = 'user' | 'assistant';
export type MessageType = 'text' | 'image' | 'video' | 'thinking' | 'code' | 'error';

export interface MessageMetadata {
  timestamp?: string;
  confidence?: number;
  processSteps?: string[];
  imageUrl?: string;
  videoUrl?: string;
  codeLanguage?: string;
  taskId?: string;
}

export interface Message {
  role: MessageRole;
  content: string;
  type?: MessageType;
  metadata?: MessageMetadata;
}

// API 响应接口
export interface ApiResponse<T> {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: T;
}

// 用户相关类型
export interface UserData {
  id: number;
  username: string;
  token: string | null;
  nickname: string;
  displayName: string | null;
  avatarUrl: string | null;
  email: string | null;
  mobile: string | null;
  role: string[] | null;
}

// 工作流相关类型
export interface WorkflowTemplate {
  id: string;
  flowVersion: string;
  description: string;
  backgroundUrl: string;
  title: string;
}

// 任务相关类型
export interface Task {
  id: number;
  gmtCreate: string;
  gmtModified: string;
  gmtFinished: string | null;
  taskId: string;
  bizName: string;
  subBizName: string;
  taskParam: string;
  status: number; // 0: waiting, 1: processing, 2: completed, 3: failed
  taskResult: string | null;
  progress: number;
  extra: string | null;
  userId: number;
  failReason: string | null;
}

export interface SubmitTaskParams {
  bizName: string;
  subBizName?: string;
  param: Record<string, unknown>;
  userId: number;
}
