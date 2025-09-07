import { NavigateFunction } from 'react-router-dom';

// 替代 next/navigation 的 useRouter
export const createRouter = (navigate: NavigateFunction) => ({
  push: (path: string) => navigate(path),
  replace: (path: string) => navigate(path, { replace: true }),
  back: () => navigate(-1),
  forward: () => navigate(1),
});

// 替代 next/navigation 的 useSearchParams
export const parseSearchParams = (search: string) => {
  return new URLSearchParams(search);
};

// 替代 next-intl/navigation 的 Link 组件
export { Link } from 'react-router-dom';
