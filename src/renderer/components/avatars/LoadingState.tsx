'use client';

import { Loader } from 'lucide-react';

export default function LoadingState() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader className="w-8 h-8 text-blue-400 animate-spin" />
      <span className="ml-2 text-white/60">加载中...</span>
    </div>
  );
}
