'use client';

import { usePathname } from 'next/navigation';
import NavHeader from '@/components/header/NavHeader';
import StarryBackground from '@/components/ui/StarryBackground';
import ModeToggle from '@/components/ui/ModeToggle';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname.includes('/login') || pathname.includes('/register');

  return (
    <>
      {!isAuthPage && <NavHeader />}
      <StarryBackground>{children}</StarryBackground>
      <ModeToggle />
    </>
  );
}
