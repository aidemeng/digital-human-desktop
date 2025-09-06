import { create } from 'zustand';

// 用户数据接口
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

// 用户状态接口 - 只包含状态，不包含操作
interface UserState {
  // 状态
  user: UserData | null;
  isAuthenticated: boolean;
}

// 用户操作接口 - 只包含操作方法
interface UserActions {
  // 状态更新方法
  setUser: (user: UserData | null) => void;
}

// 完整的用户存储类型
export type UserStore = UserState & UserActions;

// 创建用户状态存储 - 不再使用 persist 中间件
export const useUserStore = create<UserStore>(set => ({
  // 初始状态
  user: null,
  isAuthenticated: false,

  // 状态更新方法
  setUser: (user: UserData | null) => {
    set({
      user,
      isAuthenticated: !!user,
    });
  },
}));
