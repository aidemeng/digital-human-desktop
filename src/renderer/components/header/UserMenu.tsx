'use client';

import { useState, useRef, useEffect } from 'react';
import { Link } from '@/i18n/navigation';
import { useUserStore } from '@/store/userStore';
import { userService } from '@/services/userService';
import { queryUserPaymentDetail } from '@/lib/api/payment';
import { useTranslations } from 'next-intl';

export default function UserMenu() {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [balance, setBalance] = useState(0);
  const { user } = useUserStore();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await userService.logout();
  };

  const handleClickUserMenu = async () => {
    setIsOpen(!isOpen);
    if (user && !isOpen) {
      const res = await queryUserPaymentDetail(user.id);
      if (res.success) {
        setBalance(res.data?.mount);
      }
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        onClick={() => handleClickUserMenu()}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8 text-white/90"
        >
          <path
            fillRule="evenodd"
            d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white/[0.1] backdrop-blur-3xl border border-white/10 rounded-2xl shadow-lg z-50">
          {/* 用户信息区域 */}
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-6 h-6 text-white/70"
                >
                  <path
                    fillRule="evenodd"
                    d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-sm text-white/70">{user?.nickname || user?.username}</div>
                <div className="text-sm text-white/70">
                  {t('user.id')}: {user?.id}
                </div>
              </div>
            </div>

            {/* 余额区域 */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-white/70 mb-1">{t('user.balance')}</div>
                <div className="flex items-center">
                  <span className="text-sm text-white/70">{balance || 0}</span>
                  <img src="/gold-coin.png" alt="金币" className="w-5 h-5 ml-1" />
                </div>
              </div>
              <Link
                href="/pricing"
                className="flex items-center h-7 px-3 text-sm text-white/90 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 rounded-2xl transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {t('user.recharge')}
              </Link>
            </div>
          </div>

          {/* 菜单选项 */}
          <div className="border-t border-white/[0.08] mt-1">
            <a
              href="https://t.me/your_contact"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center h-11 px-4 text-sm text-white/70 hover:bg-white/[0.08] transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 mr-3 text-white/70"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              {t('auth.contact')}
            </a>
            <button
              className="flex items-center w-full h-11 px-4 text-sm text-white/70 hover:bg-white/[0.08] transition-colors"
              onClick={() => {
                setIsOpen(false);
                handleLogout();
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 mr-3 text-white/50"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              {t('auth.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
