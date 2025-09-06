export interface UserData {
  id: number;
  username: string;
  token: string | null;
  nickname: string;
  displayName: string | null;
  avatarUrl: string | null;
  email: string | null;
  mobile: string | null;
  role: string[] | null;
}

// API 响应接口
export interface UserResponse {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: UserData;
}
