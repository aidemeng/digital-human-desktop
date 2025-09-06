export type MessageRole = 'user' | 'assistant';
export type ContentType = 'text' | 'image' | 'video' | 'code' | 'error' | 'workflow_input';

// 基础消息接口
interface BaseMessage {
  taskId?: string;
  role: MessageRole;
  type: ContentType;
  timestamp?: string;
}

// 工作流输入项
export interface InputItem {
  key: string;
  text: string; // 输入项的描述/标签
  value: string; // 文本或图片URL
  type: 'text' | 'image' | 'number';
}

// 工作流输入消息
interface WorkflowInputMessage extends BaseMessage {
  type: 'workflow_input';
  inputs: InputItem[]; // 所有输入项
}

// 文本消息
interface TextMessage extends BaseMessage {
  type: 'text';
  content: string;
}

// 图片消息
interface ImageMessage extends BaseMessage {
  type: 'image';
  imageUrl: string;
}

// 视频消息
interface VideoMessage extends BaseMessage {
  type: 'video';
  videoUrl: string;
}

// 代码消息
interface CodeMessage extends BaseMessage {
  type: 'code';
  content: string;
  codeLanguage?: string;
}

// 错误消息
interface ErrorMessage extends BaseMessage {
  type: 'error';
  content: string;
}

// 联合类型
export type Message =
  | TextMessage
  | ImageMessage
  | VideoMessage
  | CodeMessage
  | ErrorMessage
  | WorkflowInputMessage;
