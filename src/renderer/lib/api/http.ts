import axios from 'axios';

// 创建一个 axios 实例
const http = axios.create({
  // baseURL: 'https://api.astrolabai.com',
  baseURL: 'http://127.0.0.1:8000', // 测试
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
  // 确保请求时携带 credentials (cookies)
  withCredentials: true,
});

// 请求拦截器 - 添加认证token
http.interceptors.request.use(
  config => {
    // 从localStorage获取token
    if (typeof window !== 'undefined') {
      // 直接从localStorage获取token
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
http.interceptors.response.use(
  response => {
    return response.data;
  },
  error => {
    // 处理错误响应
    if (error.response) {
      return Promise.reject(error.response.data);
    } else if (error.request) {
      return Promise.reject({ message: '网络错误，请稍后重试' });
    } else {
      return Promise.reject({ message: '请求配置错误' });
    }
  }
);

// 封装GET请求
export const get = <T = any>(url: string, params?: any, config?: any): Promise<T> => {
  return http.get(url, { params, ...config });
};

// 封装POST请求
export const post = <T = any>(url: string, data?: any, config?: any): Promise<T> => {
  return http.post(url, data, config);
};

export default http;
