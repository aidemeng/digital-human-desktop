export enum TaskStatus {
  WAITING = 0,
  PROCESSING = 1,
  FAILED = 2,
  COMPLETED = 3,
}

export interface Task {
  id: number;
  gmtCreate: string; // ISO 格式带时区，如: "2025-04-02T17:43:19.000+00:00"
  gmtModified: string;
  gmtFinished: string | null;
  taskId: string;
  bizName: string;
  subBizName: string;
  taskParam: string; // JSON 字符串
  taskType: string; // 任务类型，用于区分不同的输入输出格式
  status: TaskStatus; // 任务状态
  taskResult: string | null; // JSON 字符串，包含 image URL
  progress: number; // 0-100
  extra: string | null;
  userId: number;
  failReason: string | null;
}

// 任务结果的类型定义
export interface TaskResult {
  image: string;
}

export interface SubmitTaskParams {
  bizName: string;
  subBizName?: string;
  param: Record<string, unknown>;
  userId: number;
}

// API 响应接口
export interface TaskResponse {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: string;
}

export interface TaskDetailResponse {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: Task;
}

// 任务历史查询参数接口
export interface QueryTaskHistoryParams {
  bizName?: string;
  gmtCreate?: Record<string, unknown>;
  gmtEnd?: Record<string, unknown>;
  id?: number;
  pageIndex?: number;
  pageSize?: number;
  status?: number;
  subBizName?: string;
  userId?: number;
}

// 任务历史查询响应接口
export interface QueryTaskHistoryRes {
  data: Task[];
  paginator: {
    items: number;
    itemsPerPage: number;
    page: number;
    pages: number;
  };
  success: boolean;
  errorMessage?: string;
}
