'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Task, TaskStatus } from '@/types/task';
import { WorkflowInfo } from '@/types/workflow';

interface TaskListProps {
  tasks: Task[];
  flowInfo: WorkflowInfo | null;
}

export default function TaskList({ tasks, flowInfo }: TaskListProps) {
  const t = useTranslations();
  const scrollToMessage = (taskId: string) => {
    const element = document.getElementById(`message-${taskId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const tasksEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    tasksEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [tasks]);

  if (tasks.length === 0) {
    return null;
  }

  const getTaskResult = (task: Task) => {
    if (task.taskResult) {
      try {
        return JSON.parse(task.taskResult);
      } catch {
        return null;
      }
    }
    return null;
  };

  // 渲染任务结果内容
  const renderTaskContent = (task: Task) => {
    const result = getTaskResult(task);
    const outputUnits = flowInfo?.body.output || [];

    return (
      <div className="space-y-2">
        {outputUnits.map((unit, index) => {
          const value = result?.[unit.key];

          if (!value) return null;

          switch (unit.renderType) {
            case 'image':
              return (
                <div key={index} className="h-20 rounded-lg overflow-hidden">
                  <img
                    src={value}
                    alt={unit.text || '预览'}
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            case 'STRING':
              return (
                <div key={index} className="text-[11px] text-white/70 line-clamp-2">
                  {value}
                </div>
              );
            default:
              return null;
          }
        })}
      </div>
    );
  };

  return (
    <div className="w-56 my-8 flex-shrink-0 h-[calc(100vh-10rem)] overflow-y-auto scrollbar-none">
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {tasks.map((task, index) => (
            <motion.div
              key={task.taskId}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{
                duration: 0.2,
                ease: 'easeOut',
                delay: index * 0.05,
              }}
              className="p-2.5 bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/[0.08]
                hover:bg-white/[0.06] transition-colors duration-200 cursor-pointer"
              onClick={() => scrollToMessage(task.taskId)}
            >
              {/* 状态指示器 */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${
                      task.status === TaskStatus.PROCESSING
                        ? 'bg-blue-400 animate-pulse'
                        : task.status === TaskStatus.COMPLETED
                          ? 'bg-green-400'
                          : 'bg-red-400'
                    }`}
                  ></div>
                  <span
                    className={`text-[10px] ${
                      task.status === TaskStatus.PROCESSING
                        ? 'text-blue-400'
                        : task.status === TaskStatus.COMPLETED
                          ? 'text-green-400'
                          : 'text-red-400'
                    }`}
                  >
                    {task.status === TaskStatus.PROCESSING
                      ? t('workflow.generating')
                      : task.status === TaskStatus.COMPLETED
                        ? t('workflow.generateSuccess')
                        : t('workflow.generateFailed')}
                  </span>
                </div>
                <span className="text-[9px] text-white/50">
                  {new Date(task.gmtCreate).toLocaleTimeString()}
                </span>
              </div>

              {/* 任务内容区域 */}
              {task.status === TaskStatus.COMPLETED ? (
                renderTaskContent(task)
              ) : task.status === TaskStatus.PROCESSING ? (
                <div className="h-20 flex items-center justify-center">
                  <svg
                    className="animate-spin h-4 w-4 text-white/30"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                </div>
              ) : task.status === TaskStatus.FAILED ? (
                <div className="h-20 flex flex-col items-center justify-center gap-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 text-red-400/70"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <span className="text-[10px] text-red-400/70">
                    {t('workflow.generateFailed')}
                  </span>
                </div>
              ) : (
                <div className="h-20 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 text-white/30"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={tasksEndRef} />
      </div>
    </div>
  );
}
