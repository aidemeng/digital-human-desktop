import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUserStore } from '@/store/userStore';
import { userService } from '@/services/userService';
import { queryUserPaymentDetail } from '@/lib/api/payment';
import {
  Home,
  Briefcase,
  User,
  LayoutTemplate,
  Cloud,
  LogOut
} from 'lucide-react';
import AuthModal from '@/components/auth/AuthModal';

interface NavItem {
  key: string;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  requireAuth?: boolean;
}

export default function Sidebar() {
  const { user, isAuthenticated } = useUserStore();
  const location = useLocation();
  const pathname = location.pathname;
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [balance, setBalance] = useState(0);

  // 获取用户余额
  useEffect(() => {
    const fetchBalance = async () => {
      if (user && isAuthenticated) {
        const res = await queryUserPaymentDetail(user.id);
        if (res.success) {
          setBalance(res.data?.mount || 0);
        }
      }
    };
    fetchBalance();
  }, [user, isAuthenticated]);

  // 退出登录
  const handleLogout = async () => {
    await userService.logout();
  };

  const navItems: NavItem[] = [
    {
      key: 'home',
      label: '首页',
      path: '/',
      icon: Home,
    },
    {
      key: 'templates',
      label: '模板',
      path: '/templates',
      icon: LayoutTemplate,
    },
    {
      key: 'cloud',
      label: '我的云空间',
      path: '/workspace',
      icon: Cloud,
      requireAuth: true,
    },
    {
      key: 'workspace',
      label: '工作台',
      path: '/create',
      icon: Briefcase,
    },
  ];

  // 判断导航项是否选中
  const isNavItemActive = (path: string) => {
    if (path === '/') {
      return pathname === path;
    }
    return pathname.startsWith(path);
  };

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 flex flex-col z-50">


      {/* 用户区域 */}
      <div className="px-4 mb-6 mt-6">
        <div className="bg-gray-800/50 rounded-xl p-4 backdrop-blur-sm border border-gray-700/50">
          {isAuthenticated && user ? (
            <div className="flex items-center justify-between mb-4">
              {/* 左侧：头像 + 昵称和余额 */}
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-300" />
                </div>
                <div className="flex flex-col">
                  <p className="text-white text-sm font-medium">
                    {user.nickname || user.username || user.email}
                  </p>
                  <div className="flex items-center">
                    <img src="/gold-coin.png" alt="金币" className="w-3 h-3 mr-1" />
                    <span className="text-gray-400 text-xs">{balance || 0}</span>
                  </div>
                </div>
              </div>

              {/* 右侧：退出按钮 */}
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 rounded-lg"
                title="退出登录"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="flex items-center space-x-3 mb-4 w-full text-left"
            >
              <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center">
                <User className="w-5 h-5 text-gray-300" />
              </div>
              <span className="text-gray-300 text-sm">点击登录账户</span>
            </button>
          )}

          {/* 渐变按钮 */}
          <Link
            to="/pricing"
            className="block w-full py-2 px-4 rounded-lg bg-gradient-to-r from-cyan-400 to-pink-400 text-black text-sm font-medium text-center hover:opacity-90 transition-opacity"
          >
            开通会员，享新人福利
          </Link>
        </div>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 px-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isNavItemActive(item.path);

            // 如果需要认证但用户未登录，则不显示
            if (item.requireAuth && !isAuthenticated) {
              return null;
            }

            return (
              <li key={item.key}>
                <Link
                  to={item.path}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* 认证弹窗 */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </div>
  );
}
