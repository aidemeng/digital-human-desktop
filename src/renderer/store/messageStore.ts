import { Message } from '@/types/chat';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MessageState {
  // 状态
  currentMessages: Message[]; // 当前工作流的消息
  isProcessing: boolean;
  currentTaskId: string | null; // 添加当前任务ID
  currentFlowId: string | null; // 添加当前工作流ID
}

interface MessageActions {
  // 状态更新方法
  setCurrentMessages: (messages: Message[]) => void;
  addCurrentMessage: (message: Message) => void;
  clearCurrentMessages: () => void;
  setIsProcessing: (isProcessing: boolean) => void;
  setCurrentTaskId: (taskId: string | null) => void;
  setCurrentFlowId: (flowId: string | null) => void;
}

export type MessageStore = MessageState & MessageActions;

// 使用persist中间件来持久化状态
export const useMessageStore = create<MessageStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      currentMessages: [],
      isProcessing: false,
      currentTaskId: null,
      currentFlowId: null,

      // 状态更新方法
      setCurrentMessages: (messages: Message[]) => {
        set({ currentMessages: messages });
      },
      addCurrentMessage: (message: Message) => {
        set(state => ({
          currentMessages: [...state.currentMessages, message],
        }));
      },
      clearCurrentMessages: () => {
        set({ currentMessages: [] });
      },
      setIsProcessing: (isProcessing: boolean) => {
        set({ isProcessing });
      },
      setCurrentTaskId: (taskId: string | null) => {
        set({ currentTaskId: taskId });
      },
      setCurrentFlowId: (flowId: string | null) => {
        set({ currentFlowId: flowId });
      },
    }),
    {
      name: 'message-storage', // localStorage的键名
      partialize: state => ({
        isProcessing: state.isProcessing,
        currentTaskId: state.currentTaskId,
        currentFlowId: state.currentFlowId,
      }),
    }
  )
);
