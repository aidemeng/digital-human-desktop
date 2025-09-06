import toast, { ToastOptions } from 'react-hot-toast';

interface ToastStyle {
  fontSize?: string;
  padding?: string;
  background?: string;
  color?: string;
  borderRadius?: string;
  border?: string;
  boxShadow?: string;
  backdropFilter?: string;
}

// 修改默认样式
const defaultStyle: ToastStyle = {
  fontSize: '12px',
  padding: '5px 10px',
  background: 'rgba(20, 20, 20, 0.85)',
  color: '#ffffff',
  borderRadius: '8px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(4px)',
};

// 默认配置
const defaultOptions: ToastOptions = {
  duration: 2000,
  position: 'top-center',
  style: defaultStyle,
};

// 合并配置
const mergeOptions = (options?: Partial<ToastOptions>): ToastOptions => ({
  ...defaultOptions,
  ...options,
  style: {
    ...defaultStyle,
    ...(options?.style || {}),
  },
});

// Toast 工具类
export const Toast = {
  success(message: string, options?: Partial<ToastOptions>) {
    return toast.success(message, mergeOptions(options));
  },

  error(message: string, options?: Partial<ToastOptions>) {
    return toast.error(message, mergeOptions(options));
  },

  loading(message: string, options?: Partial<ToastOptions>) {
    return toast.loading(message, mergeOptions(options));
  },

  custom(message: string, options?: Partial<ToastOptions>) {
    return toast(message, mergeOptions(options));
  },

  dismiss(toastId?: string) {
    toast.dismiss(toastId);
  },
};
