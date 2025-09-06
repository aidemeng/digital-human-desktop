'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { getComfyFlowInfoDetail } from '@/lib/api/workflow';
import { WorkflowInfo } from '@/types/workflow';
import WorkflowSidebar from '@/components/workflow/WorkflowSidebar';
import ChatArea from '@/components/workflow/ChatArea';
import { useUserStore } from '@/store/userStore';
import { useMessageStore } from '@/store/messageStore';
import { submitTask } from '@/lib/api/task';
import { TaskStatus } from '@/types/task';
import { Message, InputItem } from '@/types/chat';
import { messageStorage } from '@/lib/utils/messageStorage';
import { taskManager } from '@/lib/utils/taskManager';
import { formatTime } from '@/lib/utils/date';
import { Toast } from '@/components/ui/toast';

export default function WorkflowPage() {
  const t = useTranslations();
  const params = useParams();
  const { user } = useUserStore();
  // 使用全局消息状态
  const {
    isProcessing,
    currentTaskId,
    setCurrentTaskId,
    setCurrentFlowId,
    currentMessages,
    setCurrentMessages,
    addCurrentMessage,
  } = useMessageStore();
  const [flowInfo, setFlowInfo] = useState<WorkflowInfo | null>(null);
  const [inputMessage, setInputMessage] = useState('');

  // 获取工作流ID，确保类型安全
  const workflowId = params.id as string;

  // 统一的消息加载逻辑
  useEffect(() => {
    if (!workflowId) return;

    // 从 messageStorage 加载消息到 store
    const storedMessages = messageStorage.getFlowMessages(workflowId);
    setCurrentMessages(storedMessages);

    // 设置当前工作流ID（只在工作流ID变化时设置）
    setCurrentFlowId(workflowId);
  }, [workflowId, setCurrentFlowId, setCurrentMessages]);

  useEffect(() => {
    if (!workflowId) return;

    const fetchFlowInfo = async () => {
      try {
        const res = await getComfyFlowInfoDetail('COMFYUI', workflowId);
        if (res.success) {
          setFlowInfo(res.data);
        } else {
          console.error(res.message || t('toast.getComfyFlowInfoFailed'));
          Toast.error(res.message || t('toast.getComfyFlowInfoFailed'));
        }
      } catch (err) {
        console.error(t('toast.getComfyFlowInfoFailed'), err);
        Toast.error(t('toast.getComfyFlowInfoFailed'));
      }
    };
    fetchFlowInfo();
  }, [workflowId, t]);

  const handleRun = async (inputs: { [key: string]: string | File | null }) => {
    // 检查是否有任务正在处理中
    if (Object.keys(inputs).length === 0 || isProcessing || !workflowId) {
      // 如果有任务正在处理，显示提示
      if (isProcessing) {
        Toast.error(t('workflow.taskAlreadyRunning'));
      }
      return;
    }

    const inputUnits = flowInfo?.body.input || [];
    const inputItems: InputItem[] = [];
    const taskParams: { [key: string]: string | number } = {};

    for (const unit of inputUnits) {
      const value = inputs[unit.key];
      if (!value) continue;

      if (unit.renderType === 'image' && typeof value === 'string') {
        inputItems.push({
          key: unit.key,
          text: unit.text,
          value,
          type: 'image',
        });
        taskParams[unit.key] = value;
      } else if (typeof value === 'string') {
        // 数字类型验证和转换
        if (unit.type === 'INT') {
          const numValue = parseInt(value, 10);
          if (isNaN(numValue)) {
            return;
          }
          taskParams[unit.key] = numValue;
        } else {
          taskParams[unit.key] = value;
        }
        
        inputItems.push({
          key: unit.key,
          text: unit.text,
          value,
          type: 'text',
        });
      }
    }

    // 添加输入消息
    const inputMessage: Message = {
      role: 'user',
      type: 'workflow_input',
      inputs: inputItems,
      timestamp: formatTime(new Date()),
    };
    addCurrentMessage(inputMessage);
    messageStorage.addFlowMessage(flowInfo?.meta.id || (workflowId as string), inputMessage);

    try {
      const res = await submitTask({
        bizName: 'COMFYUI',
        subBizName: workflowId as string,
        param: taskParams,
        userId: user?.id || 0,
      });

      if (!res.success || typeof res.data !== 'string') {
        const errorMessage: Message = {
          role: 'assistant',
          type: 'error',
          content: res.message || t('toast.submitTaskFailed'),
          timestamp: formatTime(new Date()),
        };

        addCurrentMessage(errorMessage);
        messageStorage.addFlowMessage(flowInfo?.meta.id || (workflowId as string), errorMessage);
        return;
      }

      const taskId = res.data;
      const generatingMessage: Message = {
        role: 'assistant',
        type: 'text',
        content: t('workflow.generating'),
        taskId,
        timestamp: formatTime(new Date()),
      };

      addCurrentMessage(generatingMessage);
      messageStorage.addFlowMessage(flowInfo?.meta.id || (workflowId as string), generatingMessage);

      // 设置当前任务ID到全局状态
      setCurrentTaskId(taskId);

      // 开始轮询任务状态，传入当前工作流ID
      await taskManager.startPolling(taskId, t, workflowId as string, flowInfo || undefined);
    } catch (error) {
      console.error('Failed to submit task:', error);
      const errorMessage: Message = {
        role: 'assistant',
        type: 'error',
        content: error instanceof Error ? error.message : t('workflow.runWorkflowFailed'),
        timestamp: formatTime(new Date()),
      };

      addCurrentMessage(errorMessage);
      messageStorage.addFlowMessage(flowInfo?.meta.id || (workflowId as string), errorMessage);
    }
  };

  // 在挂载时恢复运行中任务的轮询 (单任务优化)
  useEffect(() => {
    const tasks = taskManager.getTasks();
    const runningTask = tasks.find(
      task => (task.status === TaskStatus.PROCESSING || task.status === TaskStatus.WAITING) 
        && task.subBizName === workflowId
    );

    if (runningTask) {
      const taskId = runningTask.taskId;
      // 使用全局状态管理，不需要手动设置isProcessing
      // 传入当前工作流ID
      taskManager.startPolling(taskId, t, workflowId as string, flowInfo || undefined);
    }
  }, [workflowId, t, setCurrentTaskId, flowInfo]);

  // 空的消息发送函数，因为在工作流模式下不需要
  const handleSendMessage = () => {
    // 在工作流模式下不执行任何操作
  };

  // 如果没有工作流ID，显示错误
  if (!workflowId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-medium text-white/90 mb-2">
            {t('workflow.invalidWorkflowId')}
          </h1>
          <p className="text-white/60">{t('workflow.workflowNotFound')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="h-[calc(100vh-7rem)] mt-12 max-w-8xl mx-auto">
        <div className="flex flex-col md:flex-row gap-6 h-full">
          {/* 左侧边栏 */}
          <div className="w-[16rem] xl:w-[20rem] 2xl:w-[24rem]">
            <WorkflowSidebar
              flowInfo={flowInfo}
              isLoading={isProcessing}
              onRun={handleRun}
            />
          </div>

          {/* 主要内容区域 */}
          <div className="flex-1 min-h-[500px] backdrop-blur-xs rounded-2xl md:rounded-[48px] border border-white/[0.08] bg-white/[0.03]">
            <ChatArea
              messages={currentMessages}
              inputMessage={inputMessage}
              setInputMessage={setInputMessage}
              isLoading={isProcessing}
              onSendMessage={handleSendMessage}
              mode="flow"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
