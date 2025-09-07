'use client';

export default function LoadingState() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {Array.from({ length: 15 }).map((_, index) => (
        <div key={index} className="bg-white/5 backdrop-blur-sm rounded-lg border border-white/10 overflow-hidden animate-pulse">
          {/* 缩略图骨架 */}
          <div className="aspect-video bg-gray-700/50" />

          {/* 内容骨架 */}
          <div className="p-3">
            <div className="h-4 bg-gray-700/50 rounded mb-2" />
            <div className="flex justify-between mt-2">
              <div className="h-3 bg-gray-700/30 rounded w-20" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
