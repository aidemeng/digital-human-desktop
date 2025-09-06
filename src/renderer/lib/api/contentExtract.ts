/**
 * 内容提取接口
 */

import { post, get } from './http';

export interface XiaohongshuExtractParams {
  short_url?: string;
  note_id?: string;
}

export interface DouyinExtractParams {
  // 抖音相关参数后续添加
}

export interface ContentExtractRequest {
  platform: 'xiaohongshu' | 'douyin';
  xiaohongshu?: XiaohongshuExtractParams;
  douyin?: DouyinExtractParams;
}

export interface ExtractedContent {
  title?: string;
  content?: string;
  author?: string;
  video_script?: string;
  images?: string[];
  tags?: string[];
  note_id?: string;
  url?: string;
  video_url?: string;
  cover_url?: string;
  [key: string]: any;
}

export interface ContentExtractResponse {
  success: boolean;
  platform: string;
  data?: ExtractedContent;
  error?: string;
}

export interface PlatformInfo {
  name: string;
  required_params: string[];
  description: string;
}

export interface SupportedPlatformsResponse {
  platforms: string[];
  details: Record<string, PlatformInfo>;
}

/**
 * 提取小红书内容
 */
export async function extractXiaohongshuContent(params: XiaohongshuExtractParams): Promise<ExtractedContent> {
  const request: ContentExtractRequest = {
    platform: 'xiaohongshu',
    xiaohongshu: params
  };

  try {
    const result: ContentExtractResponse = await post('/api/v1/content_extract/extract', request);

    if (!result.success) {
      throw new Error(result.error || '提取失败');
    }

    return result.data || {};
  } catch (error) {
    console.error('提取小红书内容失败:', error);
    throw error;
  }
}

/**
 * 提取抖音内容
 */
export async function extractDouyinContent(params: DouyinExtractParams): Promise<ExtractedContent> {
  const request: ContentExtractRequest = {
    platform: 'douyin',
    douyin: params
  };

  try {
    const result: ContentExtractResponse = await post('/api/v1/content_extract/extract', request);

    if (!result.success) {
      throw new Error(result.error || '提取失败');
    }

    return result.data || {};
  } catch (error) {
    console.error('提取抖音内容失败:', error);
    throw error;
  }
}

/**
 * 通用内容提取函数
 */
export async function extractContent(request: ContentExtractRequest): Promise<ExtractedContent> {
  try {
    const result: ContentExtractResponse = await post('/api/v1/content_extract/extract', request);

    if (!result.success) {
      throw new Error(result.error || '提取失败');
    }

    return result.data || {};
  } catch (error) {
    console.error('内容提取失败:', error);
    throw error;
  }
}

/**
 * 获取支持的平台列表
 */
export async function getSupportedPlatforms(): Promise<SupportedPlatformsResponse> {
  try {
    return await get('/api/v1/content_extract/platforms');
  } catch (error) {
    console.error('获取支持平台列表失败:', error);
    throw error;
  }
}

/**
 * 从小红书分享链接中提取note_id
 */
export function extractNoteIdFromUrl(url: string): string | null {
  try {
    // 小红书分享链接格式示例：
    // Web链接: https://www.xiaohongshu.com/explore/67ff51380000000007034d30?source=webshare&xhsshare=pc_web&xsec_token=ABPUabp0FgwXe7vJQ3OYnVA3c-yuuDWmVfDYN_zfHG9KQ=&xsec_source=pc_share
    // 旧格式: https://www.xiaohongshu.com/discovery/item/64a1b2c3d4e5f6789
    // 短链接: https://xhslink.com/m/35nJrBoP1K8

    // 处理新的explore链接格式
    const exploreMatch = url.match(/\/explore\/([a-f0-9]+)/i);
    if (exploreMatch) {
      return exploreMatch[1];
    }

    // 处理旧的discovery/item链接格式
    const itemMatch = url.match(/\/item\/([a-f0-9]+)/i);
    if (itemMatch) {
      return itemMatch[1];
    }

    // 处理短链接（需要通过short_url参数处理）
    if (url.includes('xhslink.com')) {
      return null; // 需要通过short_url参数处理
    }

    return null;
  } catch (error) {
    console.error('提取note_id失败:', error);
    return null;
  }
}

/**
 * 验证小红书链接格式
 */
export function isValidXiaohongshuUrl(url: string): boolean {
  const patterns = [
    /xiaohongshu\.com\/explore\/[a-f0-9]+/i,        // 新格式: explore
    /xiaohongshu\.com\/discovery\/item\/[a-f0-9]+/i, // 旧格式: discovery/item
    /xhslink\.com\/\w+/i                             // 短链接
  ];

  return patterns.some(pattern => pattern.test(url));
}

/**
 * 验证抖音链接格式
 */
export function isValidDouyinUrl(url: string): boolean {
  const patterns = [
    /douyin\.com\/video\/\d+/i,
    /v\.douyin\.com\/\w+/i,
    /iesdouyin\.com\/share\/video\/\d+/i
  ];
  
  return patterns.some(pattern => pattern.test(url));
}
