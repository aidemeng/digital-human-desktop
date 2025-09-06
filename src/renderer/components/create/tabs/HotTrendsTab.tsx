'use client';

import { useState, useEffect } from 'react';
import { RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { getHotTrends, getHotTrendTitle, SUPPORTED_PLATFORMS, type HotTrend } from '@/lib/api/hotTrends';

interface HotTrendsTabProps {
  onHotTrendSelect: (trend: HotTrend) => void;
}

export function HotTrendsTab({ onHotTrendSelect }: HotTrendsTabProps) {
  const [selectedPlatform, setSelectedPlatform] = useState('douyin');
  const [hotTrends, setHotTrends] = useState<HotTrend[]>([]);
  const [isLoadingTrends, setIsLoadingTrends] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // 获取热点数据
  const fetchHotTrends = async (platform: string) => {
    setIsLoadingTrends(true);
    setCurrentPage(1);
    try {
      const data = await getHotTrends(platform);
      setHotTrends(data);
    } catch (error) {
      setHotTrends([]);
    } finally {
      setIsLoadingTrends(false);
    }
  };

  // 计算分页数据
  const totalPages = Math.ceil(hotTrends.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTrends = hotTrends.slice(startIndex, endIndex);

  // 当选择平台改变时获取热点数据
  useEffect(() => {
    fetchHotTrends(selectedPlatform);
  }, [selectedPlatform]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-white/90">选择平台</Label>
          <button
            onClick={() => fetchHotTrends(selectedPlatform)}
            disabled={isLoadingTrends}
            className="flex items-center space-x-1 text-xs text-blue-300 hover:text-blue-200 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3 w-3 ${isLoadingTrends ? 'animate-spin' : ''}`} />
            <span>刷新</span>
          </button>
        </div>
        <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
          <SelectTrigger className="h-9 bg-white/5 border-white/20 text-white/90">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SUPPORTED_PLATFORMS.map((platform) => (
              <SelectItem key={platform.value} value={platform.value}>
                {platform.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-white/90">热门话题</h3>
          {hotTrends.length > 0 && (
            <span className="text-xs text-gray-400">
              共 {hotTrends.length} 条
            </span>
          )}
        </div>

        {/* 热点话题词条 */}
        <div className="space-y-0 rounded-lg overflow-hidden bg-white/5">
          {isLoadingTrends ? (
            <div className="px-4 py-8 text-center">
              <div className="flex items-center justify-center space-x-2">
                <RefreshCw className="h-4 w-4 animate-spin text-blue-400" />
                <span className="text-sm text-gray-400">正在获取热点数据...</span>
              </div>
            </div>
          ) : currentTrends.length > 0 ? (
            currentTrends.map((trend, index, array) => {
              const globalIndex = startIndex + index;
              return (
                <button
                  key={globalIndex}
                  onClick={() => onHotTrendSelect(trend)}
                  className={`w-full text-left px-4 py-3 text-sm text-white/90 hover:bg-white/10 hover:text-blue-300 transition-colors ${
                    index !== array.length - 1 ? 'border-b border-white/5' : ''
                  }`}
                >
                  <div className="flex items-center">
                    <span className={`mr-3 font-medium flex-shrink-0 ${
                      globalIndex < 3 ? 'text-red-500' : globalIndex < 10 ? 'text-yellow-500' : 'text-gray-400'
                    }`}>
                      {String(globalIndex + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">
                      {getHotTrendTitle(trend)}
                    </span>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center">
              <span className="text-sm text-gray-400">暂无热点数据</span>
            </div>
          )}
        </div>

        {/* 分页控件 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="flex items-center space-x-1 px-3 py-1.5 text-xs text-gray-300 hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-3 w-3" />
              <span>上一页</span>
            </button>

            <span className="text-xs text-gray-400">
              {currentPage} / {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center space-x-1 px-3 py-1.5 text-xs text-gray-300 hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span>下一页</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
