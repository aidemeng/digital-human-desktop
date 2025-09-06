'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Message, InputItem } from '@/types/chat';
import { useTranslations } from 'next-intl';

interface ChatMessageProps {
  id?: string;
  message: Message;
}

export default function ChatMessage({ id, message }: ChatMessageProps) {
  const t = useTranslations();
  const { role, type, timestamp } = message;
  const isAssistant = role === 'assistant';
  
  // 图片预览状态
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string>('');
  const [previewImageAlt, setPreviewImageAlt] = useState<string>('');

  // 处理图片点击
  const handleImageClick = (imageUrl: string, alt: string = '') => {
    setPreviewImageUrl(imageUrl);
    setPreviewImageAlt(alt);
    setIsImageModalOpen(true);
  };

  // 关闭模态框
  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setPreviewImageUrl('');
    setPreviewImageAlt('');
  };

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isImageModalOpen) {
        closeImageModal();
      }
    };

    if (isImageModalOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // 防止背景滚动
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isImageModalOpen]);

  // 图片预览模态框组件
  const ImagePreviewModal = () => (
    <AnimatePresence>
      {isImageModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={closeImageModal}
          style={{ margin: 0, padding: 0 }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 预览图片 */}
            <img
              src={previewImageUrl}
              alt={previewImageAlt}
              className="max-w-[70vw] max-h-[70vh] object-contain shadow-2xl"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // 渲染工作流输入内容
  const renderWorkflowInput = (inputs: InputItem[]) => {
    const imageInputs = inputs.filter(input => input.type === 'image');
    return (
      <div className="space-y-1.5 sm:space-y-2">
        <h3 className="text-[10px] sm:text-xs font-medium text-white/70 uppercase tracking-wider mb-1.5 sm:mb-2">
          {t('workflow.inputParams')}
        </h3>
        {/* 文本输入组 */}
        {inputs.some(input => input.type === 'text') && (
          <div className="space-y-1 sm:space-y-1.5 text-xs sm:text-sm">
            {inputs
              .filter(input => input.type === 'text')
              .map(input => (
                <div key={input.key} className="text-white/90 break-all">
                  <span className="font-medium">{input.text}：</span>
                  <span>{input.value}</span>
                </div>
              ))}
          </div>
        )}

        {/* 图片输入组 */}
        {inputs.some(input => input.type === 'image') && (
          <div
            className={`grid ${imageInputs.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2 sm:gap-3 md:gap-4`}
          >
            {imageInputs.map(input => (
              <div
                key={input.key}
                className="relative max-w-xs xl:max-w-sm aspect-square rounded-lg sm:rounded-xl md:rounded-[20px] overflow-hidden"
                onClick={() => handleImageClick(input.value, input.text)}
              >
                <img
                  src={input.value}
                  alt={input.text}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 right-0 m-1.5 sm:m-2">
                  <div className="py-1 px-2 sm:py-1.5 sm:px-2.5 rounded-md sm:rounded-lg md:rounded-[20px] bg-black/30 backdrop-blur-lg inline-block">
                    <p className="text-[10px] sm:text-xs text-white/90 truncate max-w-[80px] sm:max-w-[100px]">
                      {input.text}
                    </p>
                  </div>
                </div>
                {/* 放大镜图标提示 */}
                <div className="absolute top-2 right-2 opacity-0 hover:opacity-100 transition-opacity">
                  <div className="w-6 h-6 bg-black/30 backdrop-blur-lg rounded-full flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      className="w-3 h-3 text-white/80"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.35-4.35" />
                      <path d="M11 15v-4" />
                      <path d="M9 11h4" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // 渲染消息内容
  const renderContent = () => {
    switch (type) {
      case 'text':
        return <div className="whitespace-pre-wrap break-words">{message.content}</div>;

      case 'image':
        return (
          <div 
            className="max-w-xs xl:max-w-sm relative aspect-square rounded-lg sm:rounded-xl md:rounded-[20px] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity group"
            onClick={() => handleImageClick(message.imageUrl || '', 'AI Generated')}
          >
            <img src={message.imageUrl} alt="AI Generated" className="w-full h-full object-cover" />
            {/* 放大镜图标提示 */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-6 h-6 bg-black/30 backdrop-blur-lg rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className="w-3 h-3 text-white/80"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                  <path d="M11 15v-4" />
                  <path d="M9 11h4" />
                </svg>
              </div>
            </div>
          </div>
        );

      case 'video':
        return (
          <video controls className="w-full rounded-md sm:rounded-lg md:rounded-xl">
            <source src={message.videoUrl} type="video/mp4" />
          </video>
        );

      case 'code':
        return (
          <div className="mt-2 sm:mt-3 rounded-lg sm:rounded-xl bg-black/30 p-2.5 sm:p-3 md:p-4 font-mono text-xs sm:text-[13px] overflow-x-auto border border-white/[0.05]">
            <div className="flex items-center justify-between mb-1.5 sm:mb-2">
              <span className="text-[10px] sm:text-[12px] text-white/40">
                {message.codeLanguage || 'code'}
              </span>
              <button className="text-[10px] sm:text-[12px] text-white/40 hover:text-white/60 transition-colors">
                {t('chat.copyCode')}
              </button>
            </div>
            <pre className="text-white/80">{message.content}</pre>
          </div>
        );

      case 'error':
        return <div className="text-red-400/90">{message.content}</div>;

      case 'workflow_input':
        return renderWorkflowInput(message.inputs);

      default:
        return null;
    }
  };

  return (
    <>
      <motion.div
        id={id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`flex ${isAssistant ? 'justify-start' : 'justify-end'} items-start`}
      >
        {/* 助手头像 */}
        {isAssistant && (
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden flex-shrink-0 mr-2 sm:mr-3 md:mr-4 bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
              />
            </svg>
          </div>
        )}

        <div
          className={`relative max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-2xl group ${isAssistant ? 'pr-2 sm:pr-3 md:pr-4' : 'pl-2 sm:pl-3 md:pl-4'}`}
        >
          {/* 时间戳 */}
          {timestamp && (
            <div
              className={`absolute top-0 ${isAssistant ? 'left-0' : 'right-0'} transform -translate-y-full -mt-0.5 sm:-mt-1
              opacity-0 group-hover:opacity-100 transition-opacity text-[10px] sm:text-[11px] text-gray-400 whitespace-nowrap`}
            >
              <span>{timestamp}</span>
            </div>
          )}

          {/* 消息主体 */}
          {type === 'video' ? (
            renderContent()
          ) : (
            <div
              className={`${type === 'image' ? '' : 'rounded-lg sm:rounded-xl md:rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 md:py-3'} text-sm sm:text-[14px] leading-normal sm:leading-relaxed text-white/90 backdrop-blur-xl
              ${type === 'error' ? 'bg-red-500/10 border border-red-500/20' : ''}
              ${type === 'image' ? '' : 'bg-white/[0.03]'}`}
            >
              {renderContent()}
            </div>
          )}
        </div>

        {/* 用户头像 */}
        {!isAssistant && (
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden flex-shrink-0 ml-2 sm:ml-3 md:ml-4 bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="w-4 h-4 sm:w-5 sm:w-5 text-blue-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
              />
            </svg>
          </div>
        )}
      </motion.div>

      {/* 图片预览模态框 */}
      <ImagePreviewModal />
    </>
  );
}
