'use client';

import { Link } from '@/i18n/navigation';
import RegisterForm from '@/components/login/RegisterForm';
import { useTranslations } from 'next-intl';

export default function RegisterPage() {
  const t = useTranslations();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      {/* 导航栏 */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3">
        <Link href="/">
          <img src="/logo.svg" className="w-8 h-8" alt="" />
        </Link>
      </nav>

      {/* 注册表单 */}
      <div className="w-full max-w-md">
        <RegisterForm />
      </div>

      {/* 页脚 */}
      <footer className="mt-8 text-center text-white/50 text-sm">
        <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
      </footer>
    </div>
  );
}
