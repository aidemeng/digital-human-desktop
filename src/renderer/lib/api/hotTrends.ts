/**
 * 热点数据接口
 */

import { get } from './http';

export interface HotTrend {
  title?: string;
  content?: string;
  question?: string;
  url?: string;
  hot_value?: number;
  rank?: number;
  [key: string]: any;
}

export interface HotTrendsResponse {
  data: HotTrend[];
  total: number;
  platform: string;
}

/**
 * 获取指定平台的热点数据
 */
export async function getHotTrends(platform: string): Promise<HotTrend[]> {
  try {
    const data = await get(`/api/v1/hot_trends/${platform}`);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error(`获取${platform}热点数据失败:`, error);
    throw error;
  }
}

/**
 * 获取所有平台的热点数据
 */
export async function getAllPlatformsHotTrends(): Promise<Record<string, HotTrend[]>> {
  try {
    const result = await get('/api/v1/hot_trends');
    return result.data || {};
  } catch (error) {
    console.error('获取所有平台热点数据失败:', error);
    throw error;
  }
}

/**
 * 支持的平台列表
 */
export const SUPPORTED_PLATFORMS = [
  { value: 'douyin', label: '抖音' },
  { value: 'xiaohongshu', label: '小红书' },
  { value: 'zhihu', label: '知乎' }
];

/**
 * 获取热点标题文本
 */
export function getHotTrendTitle(trend: HotTrend): string {
  return trend.title || trend.content || trend.question || '未知话题';
}
