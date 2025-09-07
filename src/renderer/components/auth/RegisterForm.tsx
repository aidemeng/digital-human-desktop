import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { userService } from '@/services/userService';
import { useTranslation } from 'react-i18next';
import { Toast } from '@/components/ui/toast';
import { getPasswordStrength } from '@/lib/utils/passwordValidator';

interface RegisterFormProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
  onClose: () => void;
}

export default function RegisterForm({ onSuccess, onSwitchToLogin, onClose }: RegisterFormProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    username?: string;
    password?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const validateForm = () => {
    const newErrors: typeof errors = {};

    // 邮箱验证
    if (!email.trim()) {
      newErrors.email = '请输入邮箱';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = '请输入有效的邮箱地址';
    }

    // 用户名验证（可选）
    if (username.trim() && username.length < 2) {
      newErrors.username = '用户名至少需要2个字符';
    }

    // 密码验证
    if (!password.trim()) {
      newErrors.password = '请输入密码';
    } else if (password.length < 6) {
      newErrors.password = '密码至少需要6个字符';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setPasswordStrength(getPasswordStrength(newPassword));
    
    if (errors.password) {
      setErrors({ ...errors, password: undefined });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const result = await userService.register(email, password, username || undefined);

      if (result.success) {
        Toast.success('注册成功！');
        onSuccess();
      } else {
        setErrors({
          general: result.message || '注册失败，请重试',
        });
        Toast.error(result.message || '注册失败，请重试');
      }
    } catch (error: any) {
      const errorMessage = error.message || '注册失败，请重试';
      setErrors({
        general: errorMessage,
      });
      Toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStrengthColor = (strength: number) => {
    if (strength < 2) return 'bg-red-500';
    if (strength < 3) return 'bg-yellow-500';
    if (strength < 4) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthText = (strength: number) => {
    if (strength < 2) return '弱';
    if (strength < 3) return '中等';
    if (strength < 4) return '强';
    return '很强';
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
          创建账户
        </h2>
        <p className="text-gray-400 text-sm">注册新账户开始使用</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 邮箱输入 */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
            邮箱 *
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
            required
          />
          {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
        </div>

        {/* 用户名输入 */}
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
            用户名 (可选)
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errors.username) {
                setErrors({ ...errors, username: undefined });
              }
            }}
            className={`w-full px-3 py-2.5 bg-gray-800/50 border rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-transparent transition-all ${
              errors.username ? 'border-red-500/50 bg-red-500/5' : 'border-gray-600/50'
            }`}
            placeholder="不填写将使用邮箱前缀"
            disabled={isSubmitting}
          />
          {errors.username && <p className="mt-1 text-sm text-red-400">{errors.username}</p>}
        </div>

        {/* 密码输入 */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
            密码 *
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={handlePasswordChange}
              className={`w-full px-3 py-2.5 pr-10 bg-gray-800/50 border rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-transparent transition-all ${
                errors.password ? 'border-red-500/50 bg-red-500/5' : 'border-gray-600/50'
              }`}
              placeholder="请输入密码"
              disabled={isSubmitting}
              required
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
          
          {/* 密码强度指示器 */}
          {password && (
            <div className="mt-2">
              <div className="flex items-center space-x-2">
                <div className="flex-1 h-1 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${getStrengthColor(passwordStrength)}`}
                    style={{ width: `${(passwordStrength / 4) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-gray-400">
                  {getStrengthText(passwordStrength)}
                </span>
              </div>
            </div>
          )}
          
          {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password}</p>}
        </div>

        {/* 通用错误信息 */}
        {errors.general && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-sm text-red-400">{errors.general}</p>
          </div>
        )}

        {/* 注册按钮 */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed mt-6"
        >
          {isSubmitting ? '注册中...' : '注册'}
        </button>

        {/* 切换到登录 */}
        <div className="text-center pt-4 border-t border-gray-700/50 mt-5">
          <p className="text-gray-400 text-sm">
            已有账户？{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-blue-400"
              disabled={isSubmitting}
            >
              立即登录
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}
