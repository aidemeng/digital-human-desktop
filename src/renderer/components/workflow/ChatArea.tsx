'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import ChatMessage from '@/components/chat/ChatMessage';
import { Message } from '@/types/chat';
import { Toast } from '@/components/ui/toast';

interface ChatAreaProps {
  messages: Message[];
  inputMessage: string;
  setInputMessage: (message: string) => void;
  isLoading: boolean;
  onSendMessage: () => void;
  onImageUpload?: (file: File) => void;
  mode: 'flow' | 'agent';
}

export default function ChatArea({
  messages,
  inputMessage,
  setInputMessage,
  isLoading,
  onSendMessage,
  onImageUpload,
  mode,
}: ChatAreaProps) {
  const t = useTranslations();
  // 创建消息容器的引用
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 滚动到底部的函数
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 处理图片上传
  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      Toast.error(t('chat.imageTypeError'));
      return;
    }

    // 验证文件大小（限制为 10MB）
    if (file.size > 10 * 1024 * 1024) {
      Toast.error(t('chat.imageSizeError'));
      return;
    }

    onImageUpload?.(file);

    // 清除文件输入，这样同一个文件可以重复选择
    e.target.value = '';
  };

  // 监听消息变化,自动滚动到底部
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 监听图片加载完成后再次滚动到底部
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const handleImageLoad = () => {
      scrollToBottom();
    };

    const images = scrollContainer.getElementsByTagName('img');
    for (const img of images) {
      if (!img.complete) {
        img.addEventListener('load', handleImageLoad);
      }
    }

    return () => {
      for (const img of images) {
        img.removeEventListener('load', handleImageLoad);
      }
    };
  }, [messages]);

  return (
    <div className="flex-1 h-full flex flex-col">
      {/* 聊天消息区域 */}
      <div
        ref={scrollContainerRef}
        className={`flex-1 overflow-y-auto px-8 pt-8 pb-4 relative scroll-smooth scrollbar-none ${
          mode === 'flow' ? 'pb-8' : ''
        }`}
      >
        {/* 顶部渐变遮罩 */}
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>

        <div className="space-y-8">
          {messages.map((message, index) => (
            <ChatMessage
              key={index}
              id={message.taskId ? `message-${message.taskId}` : undefined}
              message={message}
            />
          ))}
          {/* 用于滚动的空白元素 */}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 底部工具栏 */}
      {mode === 'agent' && (
        <div className="flex-shrink-0 px-12 pb-8">
          <div className="bg-white/[0.04] backdrop-blur-xl rounded-[24px] p-1.5">
            <div className="relative flex items-center">
              {/* 隐藏的文件输入 */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* 图片上传按钮 */}
              <button
                onClick={handleImageClick}
                className="flex-shrink-0 w-10 h-10 flex items-center justify-center text-white/60 hover:text-white/90 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </button>

              <input
                type="text"
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                onKeyPress={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    onSendMessage();
                  }
                }}
                placeholder={t('chat.inputPlaceholder')}
                className="flex-1 h-10 bg-transparent pl-2 pr-20 text-[14px] text-white/90
                  placeholder-white/40 focus:outline-none"
              />
              <div className="absolute right-0">
                <button
                  onClick={onSendMessage}
                  disabled={isLoading || !inputMessage.trim()}
                  className="w-10 h-10 bg-white/90 backdrop-blur-sm text-gray-700 rounded-full
                    shadow-sm hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed
                    flex items-center justify-center transition-colors duration-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M5 10l7-7m0 0l7 7m-7-7v18"
                      transform="rotate(90 12 12)"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
