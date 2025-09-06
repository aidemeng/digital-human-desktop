import { Toast } from '@/components/ui/toast';
import { login as apiLogin, register as apiRegister, getUserInfo, logout } from '../lib/api/auth';
import { useUserStore } from '../store/userStore';
import type { UserData } from '../store/userStore';

// 辅助函数：处理新的 API 响应
const handleAuthResponse = (
  response: any,
  defaultUsername = '',
  defaultNickname = ''
): {
  success: boolean;
  message?: string;
  data?: UserData;
} => {
  if (response.success && response.token) {
    // 保存token到localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', response.token);
    }

    // 构造用户数据
    const userData: UserData = {
      id: response.user_id || 0,
      username: defaultUsername,
      token: response.token,
      nickname: defaultNickname,
      displayName: null,
      avatarUrl: null,
      email: null,
      mobile: null,
      role: null,
    };
    // 更新用户状态
    useUserStore.getState().setUser(userData);
    return {
      success: true,
      data: userData,
    };
  } else {
    // 更新用户状态
    useUserStore.getState().setUser(null);
    return {
      success: false,
      message: response.message || '操作失败',
    };
  }
};

// 辅助函数：处理用户信息响应
const handleUserInfoResponse = (
  response: any
): {
  success: boolean;
  message?: string;
  data?: UserData;
} => {
  if (response.success && response.user) {
    const user = response.user;
    const userData: UserData = {
      id: user.id,
      username: user.username,
      token: useUserStore.getState().user?.token || null,
      nickname: user.username,
      displayName: null,
      avatarUrl: null,
      email: user.email,
      mobile: null,
      role: null,
    };
    // 更新用户状态
    useUserStore.getState().setUser(userData);
    return {
      success: true,
      data: userData,
    };
  } else {
    return {
      success: false,
      message: response.message || '获取用户信息失败',
    };
  }
};

// 辅助函数：处理 API 错误
const handleApiError = (
  error: any,
  errorMessage: string
): {
  success: boolean;
  message: string;
} => {
  // 更新用户状态
  useUserStore.getState().setUser(null);
  return {
    success: false,
    message: error.message || errorMessage,
  };
};

// 用户服务类 - 处理用户相关的业务逻辑
export const userService = {
  // 登录操作
  async login(
    email: string,
    password: string
  ): Promise<{
    success: boolean;
    message?: string;
    data?: UserData;
  }> {
    try {
      const response = await apiLogin({ email, password });
      const result = handleAuthResponse(response, email.split('@')[0], email.split('@')[0]);

      return result;
    } catch (error: any) {
      return handleApiError(error, '登录过程中发生错误');
    }
  },

  // 注册操作
  async register(
    email: string,
    password: string,
    username?: string
  ): Promise<{
    success: boolean;
    message?: string;
    data?: UserData;
  }> {
    try {
      const response = await apiRegister({ email, password, username });
      const result = handleAuthResponse(response, username || email.split('@')[0], username || email.split('@')[0]);

      return result;
    } catch (error: any) {
      return handleApiError(error, '注册过程中发生错误');
    }
  },

  // 登出操作
  async logout(): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      // 清除localStorage中的token
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
      }

      // 重置状态
      const response = await logout();
      useUserStore.getState().setUser(null);
      if (response.success) {
        Toast.success(response.message);
      } else {
        Toast.error(response.message);
      }
      return response;
    } catch (error: any) {
      return handleApiError(error, '登出过程中发生错误');
    }
  },

  // 获取用户信息
  async fetchUserInfo(): Promise<{
    success: boolean;
    message?: string;
    data?: UserData;
  }> {
    try {
      const response = await getUserInfo();
      const result = handleUserInfoResponse(response);

      return result;
    } catch (error: any) {
      return handleApiError(error, '获取用户信息过程中发生错误');
    }
  },
};
