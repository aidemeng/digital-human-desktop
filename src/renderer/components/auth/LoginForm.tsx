import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { userService } from '@/services/userService';
import { useTranslation } from 'react-i18next';
import { Toast } from '@/components/ui/toast';

interface LoginFormProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
  onClose: () => void;
}

export default function LoginForm({ onSuccess, onSwitchToRegister, onClose }: LoginFormProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!email.trim()) {
      newErrors.email = '请输入邮箱';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = '请输入有效的邮箱地址';
    }

    if (!password.trim()) {
      newErrors.password = '请输入密码';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const result = await userService.login(email, password);

      if (result.success) {
        Toast.success(t('login.loginSuccess'));
        onSuccess();
      } else {
        setErrors({
          general: result.message || t('login.loginFailed'),
        });
        Toast.error(result.message || t('login.loginFailed'));
      }
    } catch (error: any) {
      const errorMessage = error.message || t('login.loginFailedGeneral');
      setErrors({
        general: errorMessage,
      });
      Toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 relative">
      {/* 关闭按钮 */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center text-gray-400 rounded"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="text-center mb-6">
        <h2 className="text-xl font-semibold text-white mb-2">
          欢迎回来
        </h2>
        <p className="text-gray-400 text-sm">登录您的账户继续使用</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 邮箱输入 */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
            邮箱
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors({ ...errors, email: undefined });
              }
            }}
            className={`w-full px-3 py-2.5 bg-gray-800/50 border rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-transparent transition-all ${
              errors.email ? 'border-red-500/50 bg-red-500/5' : 'border-gray-600/50'
            }`}
            placeholder="请输入邮箱"
            disabled={isSubmitting}
          />
          {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
        </div>

        {/* 密码输入 */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
            密码
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors({ ...errors, password: undefined });
                }
              }}
              className={`w-full px-3 py-2.5 pr-10 bg-gray-800/50 border rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-transparent transition-all ${
                errors.password ? 'border-red-500/50 bg-red-500/5' : 'border-gray-600/50'
              }`}
              placeholder="请输入密码"
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isSubmitting}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password}</p>}
        </div>

        {/* 通用错误信息 */}
        {errors.general && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-sm text-red-400">{errors.general}</p>
          </div>
        )}

        {/* 登录按钮 */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed mt-6"
        >
          {isSubmitting ? '登录中...' : '登录'}
        </button>

        {/* 切换到注册 */}
        <div className="text-center pt-4 border-t border-gray-700/50 mt-5">
          <p className="text-gray-400 text-sm">
            还没有账户？{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-blue-400"
              disabled={isSubmitting}
            >
              立即注册
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}
