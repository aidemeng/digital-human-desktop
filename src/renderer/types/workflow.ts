export interface WorkflowTemplate {
  id: string;
  flowVersion: string;
  description: string;
  backgroundUrl: string;
  title: string;
  type: string; // 工作流类型，用于区分不同的输入输出格式
}

export interface WorkflowInfoUnit {
  key: string;
  type: string;
  text: string;
  describe: string;
  renderType: string;
  extra?: {
    [key: string]: string;
  };
}

export interface WorkflowInfoBody {
  input: WorkflowInfoUnit[];
  output: WorkflowInfoUnit[];
}

export interface WorkflowInfo {
  schemaVersion: string;
  meta: WorkflowTemplate;
  body: WorkflowInfoBody;
}

// API 响应接口
export interface WorkflowResponse {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: WorkflowTemplate[];
}

export interface WorkflowListResponse {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: WorkflowInfo[];
}

export interface WorkflowInfoResponse {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: WorkflowInfo;
}
