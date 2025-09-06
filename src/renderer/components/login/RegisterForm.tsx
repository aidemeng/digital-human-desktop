'use client';

import { useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { validatePassword, getPasswordStrength } from '../../lib/utils/passwordValidator';
import { userService } from '@/services/userService';
import { useTranslations } from 'next-intl';
import { Toast } from '@/components/ui/toast';
import { Link as I18nLink } from '@/i18n/navigation';

export default function RegisterForm() {
  const t = useTranslations('register');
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
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const router = useRouter();

  // 处理密码变更，同时更新密码强度
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);

    // 更新密码强度
    setPasswordStrength(getPasswordStrength(newPassword));

    // 清除密码错误
    if (errors.password) {
      setErrors({ ...errors, password: undefined });
    }
  };

  const validateForm = () => {
    const newErrors: {
      email?: string;
      username?: string;
      password?: string;
    } = {};

    // 邮箱验证
    if (!email) {
      newErrors.email = '请输入邮箱';
    } else {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        newErrors.email = '邮箱格式不正确';
      }
    }

    // 用户名验证（可选）
    if (username && username.length < 2) {
      newErrors.username = '用户名至少2个字符';
    }

    // 密码验证
    const passwordValidation = validatePassword(password, t);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.message;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setIsSubmitting(true);
      setErrors({});

      try {
        const result = await userService.register(email, password, username);

        if (result.success) {
          setRegisterSuccess(true);
          Toast.success(t('registerSuccess'));

          // 使用 router 进行导航，保持 SPA 体验
          setTimeout(() => {
            router.push('/');
          }, 1000);
        } else {
          setErrors({
            ...errors,
            general: result.message || t('registerFailed'),
          });
          Toast.error(t('registerFailed'));
        }
      } catch (error: any) {
        setErrors({
          ...errors,
          general: error.message || t('registerFailedGeneral'),
        });
        Toast.error(t('registerFailedGeneral'));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // 获取密码强度对应的颜色和文本
  const getPasswordStrengthInfo = () => {
    switch (passwordStrength) {
      case 0:
        return { color: 'text-red-500', text: t('passwordStrength.weak') };
      case 1:
        return { color: 'text-yellow-500', text: t('passwordStrength.medium') };
      case 2:
        return { color: 'text-green-500', text: t('passwordStrength.strong') };
      case 3:
        return { color: 'text-blue-500', text: t('passwordStrength.veryStrong') };
      default:
        return { color: 'text-white/50', text: '' };
    }
  };

  // 切换密码显示/隐藏
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const strengthInfo = getPasswordStrengthInfo();

  return (
    <div className="w-full max-w-md p-8 bg-white/5 backdrop-blur-md rounded-xl border border-white/10">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-medium tracking-tight text-white/90 mb-2">{t('title')}</h2>
        <p className="text-white/60">{t('subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6">
        <div className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-white/80 mb-1.5">
              邮箱 *
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors({ ...errors, email: undefined });
                }
              }}
              className={`w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all ${errors.email ? 'bg-white/8' : ''}`}
              placeholder="请输入邮箱"
              disabled={registerSuccess}
              required
            />
            {errors.email && <p className="mt-1 text-sm text-red-400/90">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-white/80 mb-1.5">
              用户名 (可选)
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={e => {
                setUsername(e.target.value);
                if (errors.username) {
                  setErrors({ ...errors, username: undefined });
                }
              }}
              className={`w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all ${errors.username ? 'bg-white/8' : ''}`}
              placeholder="不填写将使用邮箱前缀"
              disabled={registerSuccess}
            />
            {errors.username && <p className="mt-1 text-sm text-red-400/90">{errors.username}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-white/80 mb-1.5">
              {t('password')}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                className={`w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all ${errors.password ? 'bg-white/8' : ''}`}
                placeholder={t('passwordPlaceholder')}
                disabled={registerSuccess}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/50 hover:text-white/80 transition-colors"
                onClick={togglePasswordVisibility}
                disabled={registerSuccess}
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                )}
              </button>
            </div>
            <div className="mt-1 flex justify-between items-center">
              <p className={`text-xs ${errors.password ? 'text-red-400/90' : 'text-white/50'}`}>
                {errors.password ? errors.password : t('passwordStrength.passwordRequirement')}
              </p>
              {password && !errors.password && (
                <p className={`text-xs ${strengthInfo.color}`}>{strengthInfo.text}</p>
              )}
            </div>
            {/* 密码强度指示器 */}
            {password && !errors.password && (
              <div className="mt-1 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    passwordStrength === 1
                      ? 'bg-yellow-500'
                      : passwordStrength === 2
                        ? 'bg-green-500'
                        : passwordStrength === 3
                          ? 'bg-blue-500'
                          : 'bg-red-500'
                  }`}
                  style={{ width: `${(passwordStrength + 1) * 25}%` }}
                ></div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || registerSuccess}
            className="w-full mt-6 py-2.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition-opacity duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-70"
          >
            {isSubmitting
              ? t('registering')
              : registerSuccess
                ? t('registerSuccess')
                : t('register')}
          </button>
        </div>
      </form>

      <div className="pt-5 text-center">
        {registerSuccess ? (
          <p className="text-green-400 text-center">{t('registerSuccessRedirecting')}</p>
        ) : errors.general ? (
          <p className="text-red-400 text-center">{errors.general}</p>
        ) : (
          <p className="text-white/60">
            {t('hasAccount')}{' '}
            <I18nLink href="/login" className="text-blue-400 hover:text-blue-300 transition-colors">
              {t('login')}
            </I18nLink>
          </p>
        )}
      </div>
    </div>
  );
}
