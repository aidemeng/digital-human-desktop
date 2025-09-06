import { Task, TaskStatus } from '@/types/task';
import { queryTaskDetail } from '../api/task';
import { Toast } from '@/components/ui/toast';
import { useMessageStore } from '@/store/messageStore';
import { messageStorage } from './messageStorage';
import { Message } from '@/types/chat';
import { formatTime } from '@/lib/utils/date';
import { WorkflowInfo } from '@/types/workflow';

const TASKS_STORAGE_KEY = 'tasks';
const POLL_INTERVAL = 5000; // 5秒轮询间隔，适合ComfyUI工作流
const MAX_POLL_ATTEMPTS = 60; // 最多尝试60次 (60 * 5s = 5分钟)

class TaskManager {
  private static instance: TaskManager;
  private pollingTasks: Set<string> = new Set();

  private constructor() {
    // 在初始化时清理已完成的任务
    this.cleanupCompletedTasks();
  }

  // 清理所有已完成的任务
  private cleanupCompletedTasks(): void {
    const tasks = this.getTasks();
    const runningTasks = tasks.filter(
      task => task.status === TaskStatus.PROCESSING || task.status === TaskStatus.WAITING
    );

    // 如果有运行中的任务，只保留这些任务；否则清空所有任务
    if (runningTasks.length > 0) {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(runningTasks));
    } else {
      localStorage.removeItem(TASKS_STORAGE_KEY);
    }
  }

  public static getInstance(): TaskManager {
    if (!TaskManager.instance) {
      TaskManager.instance = new TaskManager();
    }
    return TaskManager.instance;
  }

  // 获取所有任务
  public getTasks(): Task[] {
    try {
      const tasksJson = localStorage.getItem(TASKS_STORAGE_KEY);
      return tasksJson ? JSON.parse(tasksJson) : [];
    } catch {
      return [];
    }
  }

  // 保存任务
  public saveTask(task: Task): void {
    const tasks = this.getTasks();
    const index = tasks.findIndex(t => t.taskId === task.taskId);

    if (index === -1) {
      tasks.push(task);
    } else {
      tasks[index] = task;
    }

    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }

  // 清除指定任务
  public clearTask(taskId: string): void {
    const tasks = this.getTasks().filter(t => t.taskId !== taskId);
    if (tasks.length === 0) {
      localStorage.removeItem(TASKS_STORAGE_KEY);
    } else {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    }
  }

  // 清除所有任务
  public clearAllTasks(): void {
    localStorage.removeItem(TASKS_STORAGE_KEY);
  }

  // 检查是否有任务正在处理中
  public isAnyTaskProcessing(): boolean {
    const tasks = this.getTasks();
    return tasks.some(
      task => task.status === TaskStatus.PROCESSING || task.status === TaskStatus.WAITING
    );
  }

  // 开始轮询任务
  public async startPolling(
    taskId: string,
    t: Function,
    flowId?: string,
    flowInfo?: WorkflowInfo
  ): Promise<void> {
    if (this.pollingTasks.has(taskId)) return;

    // 更新全局状态
    const messageStore = useMessageStore.getState();
    messageStore.setIsProcessing(true);
    messageStore.setCurrentTaskId(taskId);
    if (flowId) {
      messageStore.setCurrentFlowId(flowId);
    }

    this.pollingTasks.add(taskId);
    await this.pollTask(taskId, t, flowInfo);
  }

  // 停止轮询任务
  public stopPolling(taskId: string): void {
    this.pollingTasks.delete(taskId);

    // 如果没有正在轮询的任务，重置isProcessing状态
    // 但不立即清除currentTaskId，让页面有机会读取最新消息
    if (this.pollingTasks.size === 0) {
      const messageStore = useMessageStore.getState();
      messageStore.setIsProcessing(false);

      // 延迟清除currentTaskId，确保页面有足够时间更新
      setTimeout(() => {
        // 再次检查是否有新任务开始，如果没有才清除
        if (this.pollingTasks.size === 0) {
          messageStore.setCurrentTaskId(null);
        }
      }, 1000);
    }
  }

  // 轮询任务状态
  private async pollTask(taskId: string, t: Function, flowInfo?: WorkflowInfo): Promise<void> {
    let attempts = 0; // 初始化尝试次数计数器

    while (this.pollingTasks.has(taskId)) {
      // 在循环开始时检查尝试次数
      if (attempts >= MAX_POLL_ATTEMPTS) {
        // 使用 t 函数获取翻译后的错误消息
        Toast.error(t('toast.taskPollingTimeout', { maxAttempts: MAX_POLL_ATTEMPTS }));
        const task = this.getTasks().find(t => t.taskId === taskId);
        if (task) {
          task.status = TaskStatus.FAILED;
          this.saveTask(task);
          // 保存任务结果到消息存储
          this.saveTaskResult(task, t, flowInfo);

          // 超时失败后也清理任务
          setTimeout(() => {
            this.clearTask(taskId);
          }, 2000); // 延迟2秒清理，确保其他操作完成
        }
        this.stopPolling(taskId);
        break; // 跳出 while 循环
      }
      attempts++; // 增加尝试次数

      try {
        const response = await queryTaskDetail(taskId);
        if (!response.success) {
          await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
          continue;
        }

        const task = response.data;
        this.saveTask(task);

        if (task.status === TaskStatus.COMPLETED || task.status === TaskStatus.FAILED) {
          // 保存任务结果到消息存储
          this.saveTaskResult(task, t, flowInfo);

          // 任务完成后立即清理，因为历史记录可以从后端读取
          setTimeout(() => {
            this.clearTask(taskId);
          }, 2000); // 延迟2秒清理，确保其他操作完成

          this.stopPolling(taskId);
          // 显示提醒
          if (task.status === TaskStatus.COMPLETED) {
            Toast.success(t('toast.taskCompleted'));
          } else {
            Toast.error(t('toast.taskFailed'));
          }
          break;
        }

        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
      } catch (error) {
        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
      }
    }
  }

  // 保存任务结果到消息存储
  private saveTaskResult(task: Task, t: Function, flowInfo?: WorkflowInfo): void {
    try {
      // 获取当前任务所属的工作流ID
      const flowId = task.subBizName;
      const messageStore = useMessageStore.getState();

      // 如果当前没有设置工作流ID，则使用任务的subBizName
      if (!messageStore.currentFlowId && flowId) {
        messageStore.setCurrentFlowId(flowId);
      }

      // 获取当前存储的消息
      const storedMessages = messageStorage.getFlowMessages(flowId);

      // 过滤掉生成中的消息
      const filteredMessages = storedMessages.filter(
        msg =>
          !(
            msg.taskId === task.taskId &&
            msg.type === 'text' &&
            msg.content === t('workflow.generating')
          )
      );

      // 准备要添加的新消息
      let finalMessagesToAdd: Message[] = [];

      if (task.status === TaskStatus.COMPLETED) {
        // 解析任务结果
        let results = null;
        try {
          results = JSON.parse(task.taskResult || '{}');
        } catch (error) {
          results = null;
        }

        if (results && typeof results === 'object' && flowInfo?.body.output) {
          // 根据 body.output 的定义来解析结果
          const outputUnits = flowInfo.body.output;

          outputUnits.forEach(outputUnit => {
            const value = results[outputUnit.key];
            if (value !== undefined && value !== null) {
              let newMessage: Message | undefined;

              // 根据 renderType 来确定消息类型
              if (outputUnit.renderType === 'image' && typeof value === 'string') {
                newMessage = {
                  taskId: task.taskId,
                  role: 'assistant',
                  type: 'image',
                  imageUrl: value,
                  timestamp: formatTime(task.gmtFinished),
                };
              } else if (
                outputUnit.renderType === 'STRING' &&
                typeof value === 'string' &&
                value.trim() !== ''
              ) {
                newMessage = {
                  taskId: task.taskId,
                  role: 'assistant',
                  type: 'text',
                  content: value,
                  timestamp: formatTime(task.gmtFinished),
                };
              } else if (typeof value === 'string' && value.trim() !== '') {
                // 兜底处理：如果 renderType 不匹配但有值，根据内容判断
                if (value.startsWith('http://') || value.startsWith('https://')) {
                  newMessage = {
                    taskId: task.taskId,
                    role: 'assistant',
                    type: 'image',
                    imageUrl: value,
                    timestamp: formatTime(task.gmtFinished),
                  };
                } else {
                  newMessage = {
                    taskId: task.taskId,
                    role: 'assistant',
                    type: 'text',
                    content: value,
                    timestamp: formatTime(task.gmtFinished),
                  };
                }
              }

              if (newMessage) {
                finalMessagesToAdd.push(newMessage);
              }
            }
          });
        } else if (results && typeof results === 'object') {
          // 如果没有 body.output 定义，使用原来的逻辑作为兜底
          Object.values(results).forEach(value => {
            let newMessage: Message | undefined;

            if (typeof value === 'string') {
              if (value.startsWith('http://') || value.startsWith('https://')) {
                newMessage = {
                  taskId: task.taskId,
                  role: 'assistant',
                  type: 'image',
                  imageUrl: value,
                  timestamp: formatTime(task.gmtFinished),
                };
              } else if (value.trim() !== '') {
                newMessage = {
                  taskId: task.taskId,
                  role: 'assistant',
                  type: 'text',
                  content: value,
                  timestamp: formatTime(task.gmtFinished),
                };
              }
            }

            if (newMessage) {
              finalMessagesToAdd.push(newMessage);
            }
          });
        }

        if (finalMessagesToAdd.length === 0) {
          finalMessagesToAdd.push({
            taskId: task.taskId,
            role: 'assistant',
            type: 'text',
            content: t('workflow.generateSuccess'),
            timestamp: formatTime(task.gmtFinished),
          });
        }
      } else {
        // 任务失败
        const failMessage: Message = {
          taskId: task.taskId,
          role: 'assistant',
          type: 'error',
          content: task.failReason || t('workflow.generateFailed'),
          timestamp: formatTime(task.gmtFinished),
        };
        finalMessagesToAdd.push(failMessage);
      }

      // 合并消息并保存到 localStorage 和 store
      const finalMessagesState = [...filteredMessages, ...finalMessagesToAdd];
      messageStorage.saveFlowMessages(flowId, finalMessagesState);

      // 只有当前工作流ID匹配时才更新 store 中的消息
      if (messageStore.currentFlowId === flowId) {
        messageStore.setCurrentMessages(finalMessagesState);
      }
    } catch (error) {
      console.error('Error saving task result to message storage:', error);
    }
  }

  // 根据条件查询任务
  public queryTasks(keyword?: string): Task[] {
    let tasks = this.getTasks();

    if (keyword) {
      const searchText = keyword.toLowerCase();
      tasks = tasks.filter(task => {
        const paramMatch = task.taskParam.toLowerCase().includes(searchText);
        const statusText = TaskStatus[task.status].toLowerCase();
        const statusMatch = statusText.includes(searchText);
        const flowMatch = task.subBizName.toLowerCase().includes(searchText);

        return paramMatch || statusMatch || flowMatch;
      });
    }

    return tasks.sort((a, b) => new Date(b.gmtCreate).getTime() - new Date(a.gmtCreate).getTime());
  }
}

export const taskManager = TaskManager.getInstance();
