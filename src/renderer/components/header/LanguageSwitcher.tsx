'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';

export default function LanguageSwitcher() {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [currentLocale, setCurrentLocale] = useState('zh');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 检测当前语言
  useEffect(() => {
    // 从URL中获取当前语言
    const pathParts = window.location.pathname.split('/');
    if (pathParts[1] === 'en') {
      setCurrentLocale('en');
    } else {
      setCurrentLocale('zh');
    }
  }, [pathname]);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // 切换语言
  const switchLanguage = (locale: string) => {
    router.replace(pathname, { locale });
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center h-8 px-3 rounded-lg bg-white/10 hover:bg-white/15 transition-colors text-white/90 text-sm"
        title={t('language.switch')}
        aria-label={t('language.switch')}
      >
        <span className="mr-1">{currentLocale === 'zh' ? '中' : 'EN'}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-24 rounded-lg shadow-lg bg-white/10 backdrop-blur-lg border border-white/10 overflow-hidden z-50"
          >
            <div className="p-1 space-y-1">
              <button
                onClick={() => switchLanguage('zh')}
                className={`w-full text-left px-4 py-2 text-sm rounded-sm ${
                  currentLocale === 'zh'
                    ? 'bg-gradient-to-r from-blue-500/20 to-indigo-600/20 text-white'
                    : 'text-white/80 hover:bg-white/5'
                }`}
              >
                {t('language.zh')}
              </button>
              <button
                onClick={() => switchLanguage('en')}
                className={`w-full text-left px-4 py-2 text-sm rounded-sm ${
                  currentLocale === 'en'
                    ? 'bg-gradient-to-r from-blue-500/20 to-indigo-600/20 text-white'
                    : 'text-white/80 hover:bg-white/5'
                }`}
              >
                {t('language.en')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
