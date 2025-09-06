'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { userService } from '@/services/userService';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Toast } from '@/components/ui/toast';

export default function LoginForm() {
  const t = useTranslations();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const validateForm = () => {
    if (!email) {
      Toast.error('请输入邮箱');
      return false;
    }
    // 简单的邮箱格式验证
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      Toast.error('邮箱格式不正确');
      return false;
    }
    if (!password) {
      Toast.error(t('login.passwordRequired'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const result = await userService.login(email, password);

      if (result.success) {
        setLoginSuccess(true);
        Toast.success(t('login.loginSuccess'));
        router.push('/');
      } else {
        setErrors({
          ...errors,
          general: result.message || t('login.loginFailed'),
        });
      }
    } catch (error: any) {
      setErrors({
        ...errors,
        general: error.message || t('login.loginFailedGeneral'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 切换密码显示/隐藏
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="w-full max-w-md p-8 bg-white/5 backdrop-blur-md rounded-xl border border-white/10">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-medium tracking-tight text-white/90 mb-2">
          {t('login.welcomeBack')}
        </h2>
        <p className="text-white/60">{t('login.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6">
        <div className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-white/80 mb-1.5">
              邮箱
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
              disabled={loginSuccess}
            />
            {errors.email && <p className="mt-1 text-sm text-red-400/90">{errors.email}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-white/80">
                {t('login.password')}
              </label>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors({ ...errors, password: undefined });
                  }
                }}
                className={`w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all ${errors.password ? 'bg-white/8' : ''}`}
                placeholder={t('login.passwordPlaceholder')}
                disabled={loginSuccess}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/50 hover:text-white/80 transition-colors"
                onClick={togglePasswordVisibility}
                disabled={loginSuccess}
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
            {errors.password && <p className="mt-1 text-sm text-red-400/90">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || loginSuccess}
            className="w-full mt-6 py-2.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition-opacity duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-70"
          >
            {isSubmitting
              ? t('login.loggingIn')
              : loginSuccess
                ? t('login.loginSuccess')
                : t('login.login')}
          </button>
        </div>
      </form>

      <div className="pt-5 text-center">
        {loginSuccess ? (
          <p className="text-green-400 text-center">{t('login.loginSuccessRedirecting')}</p>
        ) : errors.general ? (
          <p className="text-red-400 text-center">{errors.general}</p>
        ) : (
          <p className="text-white/60">
            {t('login.noAccount')}{' '}
            <Link href="/register" className="text-blue-400 hover:text-blue-300 transition-colors">
              {t('login.register')}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
