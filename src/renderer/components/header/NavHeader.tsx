'use client';

import { useState, useEffect, useMemo } from 'react';
import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { useUserStore } from '@/store/userStore';
import { userService } from '@/services/userService';
import { useTranslations } from 'next-intl';
import UserMenu from '@/components/header/UserMenu';
import LanguageSwitcher from '@/components/header/LanguageSwitcher';

export default function NavHeader() {
  const t = useTranslations();
  const { user, isAuthenticated } = useUserStore();
  const pathname = usePathname();
  const [scrollY, setScrollY] = useState(0);

  const navbarOpacity = useMemo(() => {
    return Math.min(0.8, scrollY / 500);
  }, [scrollY]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 在组件挂载时检查用户信息
  useEffect(() => {
    const checkUserInfo = async () => {
      if (user) return;
      try {
        await userService.fetchUserInfo();
      } catch (_) {}
    };

    checkUserInfo();
  }, [user]);

  // 判断导航项是否选中
  const isNavItemActive = (path: string) => {
    if (path === '/') {
      return pathname === path;
    }
    return pathname.startsWith(path);
  };

  // 判断是否是功能页面
  const isFeaturePage = useMemo(() => {
    return pathname.startsWith('/workflows');
  }, [pathname]);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 transition-all duration-300"
      style={{ backgroundColor: `rgba(0, 0, 0, ${navbarOpacity})` }}
    >
      {/* 功能页面logo */}
      {isFeaturePage ? (
        <Link href="/workflows">
          <img src="/logo.svg" className="w-8 h-8" alt="" />
        </Link>
      ) : (
        <Link href="/">
          <img src="/logo.svg" className="w-8 h-8" alt="" />
        </Link>
      )}
      {/* 导航栏 */}
      <ul className="h-8 absolute left-1/2 -translate-x-1/2 flex items-center space-x-10 text-white/80">
        <li>
          <Link
            href="/"
            className={`md:text-md lg:text-lg transition-colors relative ${
              isNavItemActive('/') ? 'text-white font-medium' : 'text-white/80 hover:text-white'
            }`}
          >
            {t('nav.home')}
          </Link>
        </li>
        <li>
          <Link
            href="/pricing"
            className={`md:text-md lg:text-lg transition-colors relative ${
              isNavItemActive('/pricing')
                ? 'text-white font-medium'
                : 'text-white/80 hover:text-white'
            }`}
          >
            {t('nav.pricing')}
          </Link>
        </li>
        <li>
          <Link
            href="/create"
            className={`md:text-md lg:text-lg transition-colors relative ${
              isNavItemActive('/create')
                ? 'text-white font-medium'
                : 'text-white/80 hover:text-white'
            }`}
          >
            创作工作台
          </Link>
        </li>
        <li>
          <Link
            href="/avatars"
            className={`md:text-md lg:text-lg transition-colors relative ${
              isNavItemActive('/avatars')
                ? 'text-white font-medium'
                : 'text-white/80 hover:text-white'
            }`}
          >
            数字人
          </Link>
        </li>
        <li>
          <Link
            href="/records"
            className={`md:text-md lg:text-lg transition-colors relative ${
              isNavItemActive('/records')
                ? 'text-white font-medium'
                : 'text-white/80 hover:text-white'
            }`}
          >
            {t('nav.records')}
          </Link>
        </li>
      </ul>
      {/* 用户菜单和语言切换 */}
      <div className="h-8 flex items-center space-x-3">
        {/* 语言切换按钮 */}
        <LanguageSwitcher />

        {/* 用户菜单/登录按钮 */}
        {isAuthenticated && user ? (
          <UserMenu />
        ) : (
          <Link
            href="/login"
            className={`h-full flex px-3 items-center rounded-lg md:text-sm lg:text-md transition-all ${
              isNavItemActive('/register')
                ? 'bg-white text-black hover:bg-white/90'
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:opacity-90'
            }`}
          >
            {t('auth.login')}
          </Link>
        )}
      </div>
    </nav>
  );
}
