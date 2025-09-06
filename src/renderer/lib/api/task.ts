import { get, post } from './http';
import {
  QueryTaskHistoryParams,
  QueryTaskHistoryRes,
  SubmitTaskParams,
  TaskDetailResponse,
  TaskResponse,
} from '@/types/task';

/**
 * 上传图片
 * @param {File} params 图片文件
 * @returns {Promise<string>} 图片URL
 */
export const upload = (params: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', params);
  return post(`/oss/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * 异步提交推理任务
 * @param {object} params 用于提交任务的传输对象
 * @param {string} params.bizName 业务名称
 * @param {object} params.param 任务参数（JSON格式）
 * @param {string} params.subBizName 子业务名称
 * @param {number} params.userId 用户ID
 * @returns
 */
export const submitTask = (params: SubmitTaskParams): Promise<TaskResponse> => {
  return post(`/task/submitTask`, params);
};

/**
 * 查询任务的详情
 * @param {string} taskId taskId
 * @returns
 */
export function queryTaskDetail(taskId: string): Promise<TaskDetailResponse> {
  return get(`/task/queryTaskDetail?taskId=${taskId}`);
}

/**
 * 查询任务提交的历史
 * @param {QueryTaskHistoryParams} params 查询参数
 * @returns {Promise<QueryTaskHistoryRes>} 任务历史记录
 */
export function queryTaskHistory(params: QueryTaskHistoryParams): Promise<QueryTaskHistoryRes> {
  return post<QueryTaskHistoryRes>('/task/queryTaskHistory', params);
}
