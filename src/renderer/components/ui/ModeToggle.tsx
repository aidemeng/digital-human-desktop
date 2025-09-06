'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function ModeToggle() {
  const pathname = usePathname();
  
  // 只在workflows和agents页面显示
  const shouldShow = pathname.includes('/workflows') || pathname.includes('/agents');
  
  if (!shouldShow) {
    return null;
  }

  const isFlowActive = pathname.includes('/workflows');
  const isAgentActive = pathname.includes('/agents');

  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex p-1 bg-black/60 backdrop-blur-xl rounded-full border border-white/[0.15] shadow-lg shadow-black/20">
        <Link
          href="/workflows"
          className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
            isFlowActive
              ? 'bg-gradient-to-r from-blue-500/90 to-indigo-500/90 text-white shadow-sm'
              : 'text-white/60 hover:text-white/80'
          }`}
        >
          Flow
        </Link>
        <Link
          href="/agents"
          className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
            isAgentActive
              ? 'bg-gradient-to-r from-purple-500/90 to-pink-500/90 text-white shadow-sm'
              : 'text-white/60 hover:text-white/80'
          }`}
        >
          Agent
        </Link>
      </div>
    </div>
  );
} 