import { get, post } from './http';

// 认证接口类型
interface LoginParams {
  email: string;
  password: string;
}

interface RegisterParams {
  email: string;
  password: string;
  username?: string;
}

// API返回类型
interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user_id?: number;
}

interface UserInfoResponse {
  success: boolean;
  user?: {
    id: number;
    email: string;
    username: string;
    balance: number;
    subscription_plan: string;
    subscription_end_date?: string;
    monthly_quota: number;
    used_quota: number;
    created_at?: string;
  };
  message?: string;
}

// 登录接口
export const login = (params: LoginParams): Promise<AuthResponse> => {
  return post<AuthResponse>('/api/v1/auth/login', params);
};

// 注册接口
export const register = (params: RegisterParams): Promise<AuthResponse> => {
  return post<AuthResponse>('/api/v1/auth/register', params);
};

// 获取用户信息
export const getUserInfo = (): Promise<UserInfoResponse> => {
  return get<UserInfoResponse>('/api/v1/auth/me');
};

// 登出接口
export const logout = (): Promise<{ success: boolean; message: string }> => {
  return post<{ success: boolean; message: string }>('/api/v1/auth/logout', {});
};
