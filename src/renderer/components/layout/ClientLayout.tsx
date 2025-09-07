import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import StarryBackground from '@/components/ui/StarryBackground';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isAuthPage = location.pathname.includes('/login') || location.pathname.includes('/register');
  const isWorkspacePage = location.pathname === '/create';
  const shouldHideSidebar = isAuthPage || isWorkspacePage;

  return (
    <div className="flex h-screen">
      {/* 侧边栏 - 在认证页面和工作台页面隐藏 */}
      {!shouldHideSidebar && <Sidebar />}

      {/* 主内容区域 */}
      <div className={`flex-1 ${!shouldHideSidebar ? 'ml-64' : ''}`}>
        <StarryBackground>{children}</StarryBackground>
      </div>
    </div>
  );
}
