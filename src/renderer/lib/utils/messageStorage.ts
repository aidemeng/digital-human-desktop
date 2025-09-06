import { Message } from '@/types/chat';

const MESSAGES_STORAGE_KEY_PREFIX = 'messages_flow_';

export const messageStorage = {
  // 获取指定工作流的所有消息
  getFlowMessages(flowId: string): Message[] {
    try {
      const messagesJson = localStorage.getItem(MESSAGES_STORAGE_KEY_PREFIX + flowId);
      return messagesJson ? JSON.parse(messagesJson) : [];
    } catch {
      return [];
    }
  },

  // 保存指定工作流的所有消息
  saveFlowMessages(flowId: string, messages: Message[]): void {
    localStorage.setItem(MESSAGES_STORAGE_KEY_PREFIX + flowId, JSON.stringify(messages));
  },

  // 添加消息到指定工作流
  addFlowMessage(flowId: string, message: Message): void {
    const messages = this.getFlowMessages(flowId);
    messages.push(message);
    this.saveFlowMessages(flowId, messages);
  },

  // 添加多条消息到指定工作流
  addFlowMessages(flowId: string, newMessages: Message[]): void {
    const messages = this.getFlowMessages(flowId);
    messages.push(...newMessages);
    this.saveFlowMessages(flowId, messages);
  },

  // 清除指定工作流的所有消息
  clearFlowMessages(flowId: string): void {
    localStorage.removeItem(MESSAGES_STORAGE_KEY_PREFIX + flowId);
  },

  // 清除所有工作流的消息
  clearAllFlowMessages(): void {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(MESSAGES_STORAGE_KEY_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  },

  // 获取指定工作流中某个任务的消息
  getTaskMessages(flowId: string, taskId: string): Message[] {
    const messages = this.getFlowMessages(flowId);
    return messages.filter(message => message.taskId === taskId);
  },

  // 清除指定工作流中某个任务的消息
  clearTaskMessages(flowId: string, taskId: string): void {
    const messages = this.getFlowMessages(flowId);
    const filteredMessages = messages.filter(message => message.taskId !== taskId);
    this.saveFlowMessages(flowId, filteredMessages);
  },
};
