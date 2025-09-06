import { get, post } from './http';

// 视频生成请求参数
export interface GenerateVideoRequest {
  project_id: number;
  avatar_id: number;
}

// 视频生成响应（极简队列版本）
export interface GenerateVideoResponse {
  success: boolean;
  task_id: string;
  status: 'queued';
  position: number;
}

// 视频状态响应（极简队列版本）
export interface VideoStatusResponse {
  success: boolean;
  task_id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  position?: number;        // 排队位置（仅queued状态）
  video_url?: string;       // 视频链接（仅completed状态）
  error?: string;           // 错误信息（仅failed状态）
}

// 视频下载响应
export interface VideoDownloadResponse {
  success: boolean;
  video_url: string;
  project_id: number;
  message: string;
}

// 队列状态响应
export interface QueueStatusResponse {
  success: boolean;
  active_tasks: number;
  pending_tasks: number;
  message: string;
}

/**
 * 提交视频生成任务
 */
export async function generateVideo(params: GenerateVideoRequest): Promise<GenerateVideoResponse> {
  return post('/api/v1/video/create', params);
}

/**
 * 查询视频生成状态
 */
export async function getVideoStatus(taskId: string): Promise<VideoStatusResponse> {
  return get(`/api/v1/video/status/${taskId}`);
}

/**
 * 下载视频
 */
export async function downloadVideo(projectId: number): Promise<VideoDownloadResponse> {
  return get(`/api/v1/video/download/${projectId}`);
}

/**
 * 轮询视频生成状态
 * @param taskId 任务ID
 * @param onProgress 进度回调
 * @param onComplete 完成回调
 * @param onError 错误回调
 * @param interval 轮询间隔（毫秒），默认5秒
 */
export function pollVideoStatus(
  taskId: string,
  onProgress: (status: VideoStatusResponse) => void,
  onComplete: (videoUrl: string) => void,
  onError: (error: string) => void,
  interval: number = 5000
): () => void {
  let isPolling = true;

  const poll = async () => {
    if (!isPolling) return;

    try {
      const status = await getVideoStatus(taskId);

      if (status.success) {
        onProgress(status);

        if (status.status === 'completed' && status.video_url) {
          isPolling = false;
          onComplete(status.video_url);
        } else if (status.status === 'failed') {
          isPolling = false;
          onError(status.error || '视频生成失败');
        } else {
          // 继续轮询（queued 或 processing 状态）
          setTimeout(poll, interval);
        }
      } else {
        isPolling = false;
        onError('获取状态失败');
      }
    } catch (error) {
      isPolling = false;
      onError(error instanceof Error ? error.message : '网络错误');
    }
  };

  // 开始轮询
  poll();

  // 返回停止轮询的函数
  return () => {
    isPolling = false;
  };
}

/**
 * 完整的视频生成流程
 * @param params 生成参数
 * @param onProgress 进度回调
 * @param onComplete 完成回调
 * @param onError 错误回调
 */
export async function generateVideoWithPolling(
  params: GenerateVideoRequest,
  onProgress: (status: VideoStatusResponse) => void,
  onComplete: (videoUrl: string) => void,
  onError: (error: string) => void
): Promise<() => void> {
  try {
    // 1. 提交生成任务
    const generateResult = await generateVideo(params);

    if (!generateResult.success) {
      onError('提交任务失败');
      return () => {};
    }

    // 2. 开始轮询状态
    return pollVideoStatus(
      generateResult.task_id,
      onProgress,
      onComplete,
      onError
    );

  } catch (error) {
    onError(error instanceof Error ? error.message : '提交任务失败');
    return () => {};
  }
}
