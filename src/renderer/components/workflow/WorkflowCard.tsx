'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { WorkflowTemplate } from '@/types/workflow';
import { useState } from 'react';
import { useTranslations } from 'next-intl';

interface WorkflowCardProps {
  template: WorkflowTemplate;
}

export default function WorkflowCard({ template }: WorkflowCardProps) {
  const t = useTranslations();
  const [showDefaultBg, setShowDefaultBg] = useState(false);

  // 格式化版本显示
  const getFormattedVersion = () => {
    const versionString = template.flowVersion;

    if (versionString.startsWith('v')) {
      return versionString;
    } else if (versionString.match(/^\d{14}$/)) {
      // 格式为 YYYYMMDDHHMMSS
      const month = versionString.substring(4, 6);
      const day = versionString.substring(6, 8);
      return `${month}/${day}`;
    } else {
      return versionString;
    }
  };

  return (
    <Link href={`/workflows/${template?.id}`} className="block group h-80 sm:h-96">
      <div
        className="relative w-full h-full rounded-xl overflow-hidden transition-all duration-200 
        hover:shadow-[0_8px_30px_rgba(120,120,255,0.4)] hover:scale-[1.02]"
      >
        {/* 背景图片或默认背景 */}
        {template?.backgroundUrl && !showDefaultBg ? (
          <Image
            src={template?.backgroundUrl}
            alt=""
            fill
            priority
            className="object-cover"
            onError={() => setShowDefaultBg(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-indigo-500/20" />
        )}

        {/* 遮罩渐变 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10"></div>

        {/* 内容容器 */}
        <div className="absolute inset-0 p-4 sm:p-5 md:p-6 flex flex-col justify-end">
          {/* 底部内容 */}
          <div className="space-y-3 sm:space-y-4">
            {/* 标题和描述 */}
            <div className="space-y-1.5 sm:space-y-2">
              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight leading-tight">
                {template?.title}
              </h3>

              <p className="text-white/70 text-xs sm:text-sm line-clamp-2">
                {template?.description}
              </p>
            </div>

            {/* 作者和版本信息 */}
            <div className="flex items-center justify-between">
              {/* 作者信息 */}
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <div className="w-6 h-6 sm:w-7 sm:h-7 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-white"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9.504 1.132a1 1 0 01.992 0l1.75 1a1 1 0 11-.992 1.736L10 3.152l-1.254.716a1 1 0 11-.992-1.736l1.75-1zM5.618 4.504a1 1 0 01-.372 1.364L5.016 6l.23.132a1 1 0 11-.992 1.736L4 7.723V8a1 1 0 01-2 0V6a.996.996 0 01.52-.878l1.734-.99a1 1 0 011.364.372zm8.764 0a1 1 0 011.364-.372l1.733.99A1.002 1.002 0 0118 6v2a1 1 0 11-2 0v-.277l-.254.145a1 1 0 11-.992-1.736l.23-.132-.23-.132a1 1 0 01-.372-1.364zm-7 4a1 1 0 011.364-.372L10 8.848l1.254-.716a1 1 0 11.992 1.736L11 10.58V12a1 1 0 11-2 0v-1.42l-1.246-.712a1 1 0 01-.372-1.364zM3 11a1 1 0 011 1v1.42l1.246.712a1 1 0 11-.992 1.736l-1.75-1A1 1 0 012 14v-2a1 1 0 011-1zm14 0a1 1 0 011 1v2a1 1 0 01-.504.868l-1.75 1a1 1 0 11-.992-1.736L16 13.42V12a1 1 0 011-1zm-9.618 5.504a1 1 0 011.364-.372l.254.145V16a1 1 0 112 0v.277l.254-.145a1 1 0 11.992 1.736l-1.735.992a.995.995 0 01-1.022 0l-1.735-.992a1 1 0 01-.372-1.364z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="text-white/80 text-xs sm:text-sm">{t('workflow.author')}</div>
              </div>

              {/* 版本信息 */}
              <div className="bg-black/40 backdrop-blur-md text-white/90 text-xs font-medium px-2.5 py-1 rounded-full border border-white/10">
                {getFormattedVersion()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
