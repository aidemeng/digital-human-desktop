import { post } from './http';
import { WorkflowListResponse, WorkflowInfoResponse } from '@/types/workflow';

export const getComfyFlowInfo = (bizName: string): Promise<WorkflowListResponse> => {
  return post<WorkflowListResponse>('/comfy/flowInfos', { bizName });
};

export const getComfyFlowInfoDetail = (
  bizName: string,
  id: string
): Promise<WorkflowInfoResponse> => {
  return post<WorkflowInfoResponse>('/comfy/flowDetail', { bizName, id });
};
