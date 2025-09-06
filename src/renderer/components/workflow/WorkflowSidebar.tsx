'use client';

import { upload } from '@/lib/api/task';
import { WorkflowInfo, WorkflowInfoUnit } from '@/types/workflow';
import * as Tooltip from '@radix-ui/react-tooltip';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Toast } from '@/components/ui/toast';

interface WorkflowSidebarProps {
  flowInfo: WorkflowInfo | null;
  isLoading: boolean;
  onRun: (inputs: { [key: string]: string | File | null }) => void;
}

export default function WorkflowSidebar({
  flowInfo,
  isLoading,
  onRun,
}: WorkflowSidebarProps) {
  const t = useTranslations();
  const [inputValues, setInputValues] = useState<{ [key: string]: string }>({});
  const [imageUrls, setImageUrls] = useState<{ [key: string]: string }>({});

  const handleInputChange = (key: string, value: string) => {
    setInputValues(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const uploadImage = async (key: string, file?: File) => {
    if (!file) return;

    // 检查文件大小限制 (10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert(t('workflow.imageSizeError'));
      return;
    }

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      alert(t('workflow.imageTypeError'));
      return;
    }

    try {
      const imageUrl = await upload(file);
      if (imageUrl) {
        setImageUrls(prev => ({
          ...prev,
          [key]: imageUrl,
        }));
      }
    } catch (error) {
      Toast.error(t('workflow.uploadImageFailed'));
    }
  };

  const handleImageSelect = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    uploadImage(key, file);
  };

  const handleDrop = (key: string, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    uploadImage(key, file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleRun = () => {
    const inputs: { [key: string]: string | File | null } = {
      ...inputValues,
      ...imageUrls,
    };
    if (Object.keys(inputs).length === 0) {
      return;
    }
    setInputValues({});
    setImageUrls({});
    onRun(inputs);
  };

  return (
    <Tooltip.Provider delayDuration={100}>
      <div className="w-full flex-shrink-0 h-full flex flex-col">
        <div className="flex-1 overflow-y-auto scrollbar-none">
          {flowInfo ? (
            <div className="space-y-6">
              {/* 工作流信息卡片 */}
              <div className="flex-col items-center">
                <h1 className="text-lg 2xl:text-xl font-medium text-white/95 tracking-tight">
                  {flowInfo?.meta?.title}
                </h1>
                {flowInfo?.meta?.description && (
                  <div className="flex items-center gap-1 mt-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      className="w-3 h-3 text-blue-400"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"
                      />
                    </svg>
                    <p className="text-[13px] 2xl:text-sm text-white/75 leading-relaxed">
                      {flowInfo?.meta?.description}
                    </p>
                  </div>
                )}
              </div>

              {/* 输入区域 */}
              <div className="px-4 pt-4 pb-6 bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/[0.08] shadow-lg shadow-black/5">
                <h2 className="text-[11px] 2xl:text-xs font-medium text-white/70 uppercase tracking-wider mb-2.5">
                  {t('workflow.inputArea')}
                </h2>
                <div className="space-y-3">
                  {flowInfo?.body.input.map(input => (
                    <div key={input.key} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded bg-blue-500/10 flex-shrink-0 flex items-center justify-center">
                          {input.renderType === 'Input' && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              className="w-2.5 h-2.5 text-blue-400"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                              />
                            </svg>
                          )}
                          {input.renderType === 'image' && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              className="w-2.5 h-2.5 text-purple-400"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          )}
                        </div>
                        <p className="text-xs 2xl:text-sm text-white/90 font-medium">
                          {input.text}
                        </p>
                      </div>
                      {input.renderType === 'Input' && (
                        input.type === 'INT' ? (
                          <input
                            type="number"
                            value={inputValues[input.key] || ''}
                            onChange={e => handleInputChange(input.key, e.target.value)}
                            placeholder={input.describe}
                            className="w-full px-3 py-2 text-xs 2xl:text-sm text-white/90 bg-transparent border border-white/10
                              rounded-lg focus:outline-none focus:border-white/20 placeholder:text-white/30
                              [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                        ) : (
                          <textarea
                            value={inputValues[input.key] || ''}
                            onChange={e => handleInputChange(input.key, e.target.value)}
                            placeholder={input.describe}
                            rows={5}
                            className="w-full px-3 py-2 text-xs 2xl:text-sm text-white/90 bg-transparent border border-white/10
                              rounded-lg focus:outline-none focus:border-white/20 placeholder:text-white/30 resize-none"
                          />
                        )
                      )}
                      {input.renderType === 'image' ? (
                        <div
                          className="pb-2 relative group cursor-pointer"
                          onDrop={e => handleDrop(input.key, e)}
                          onDragOver={handleDragOver}
                        >
                          <input
                            type="file"
                            accept="image/*"
                            onChange={e => handleImageSelect(input.key, e)}
                            className="hidden"
                            id={`image-input-${input.key}`}
                          />
                          <label
                            htmlFor={`image-input-${input.key}`}
                            className="block w-full aspect-video rounded-lg border border-dashed border-white/20
                              hover:border-white/40 transition-colors bg-transparent"
                          >
                            {imageUrls[input.key] ? (
                              <img
                                src={imageUrls[input.key]}
                                alt="预览"
                                className="w-full h-full object-contain rounded-lg"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6 text-white/30"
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
                                <p className="mt-2 text-[11px] 2xl:text-xs text-white/40">
                                  {t('workflow.clickOrDragToUploadImage')}
                                </p>
                                <p className="mt-1 text-[10px] 2xl:text-xs text-white/30">
                                  {t('workflow.supportJpgPngFormatSizeLessThan10MB')}
                                </p>
                              </div>
                            )}
                          </label>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* 输出说明 */}
              <div className="px-4 pt-4 pb-6 bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/[0.08] shadow-lg shadow-black/5">
                <h2 className="text-[11px] 2xl:text-xs font-medium text-white/70 uppercase tracking-wider mb-2.5">
                  {t('workflow.outputDescription')}
                </h2>
                <div className="space-y-2">
                  {flowInfo?.body.output.map((output: WorkflowInfoUnit) => (
                    <div key={output.key} className="flex items-start gap-2.5">
                      <div className="w-4 h-4 mt-0.5 rounded bg-green-500/10 flex-shrink-0 flex items-center justify-center">
                        {output.renderType === 'STRING' ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 text-yellow-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 text-green-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs 2xl:text-sm text-white/90 font-medium mb-1">
                          {output.text}
                        </p>
                        <p className="text-[11px] 2xl:text-xs text-white/60 leading-relaxed">
                          {output.describe}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* 运行按钮 */}
        <div className="flex-shrink-0 pt-6">
          <button
            onClick={handleRun}
            disabled={isLoading}
            className="w-full h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-white text-sm 2xl:text-base font-medium
              hover:opacity-90 transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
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
                strokeWidth={2}
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {t('workflow.run')}
          </button>
        </div>
      </div>
    </Tooltip.Provider>
  );
}
