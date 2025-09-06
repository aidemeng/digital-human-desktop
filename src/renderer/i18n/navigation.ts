import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// 创建导航工具，包装 Next.js 的导航 API
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
