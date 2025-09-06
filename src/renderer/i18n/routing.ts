import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // 支持的语言列表
  locales: ['en', 'zh'],

  // 默认语言
  defaultLocale: 'zh',

  // 路由策略：仅在必要时（即非默认语言）添加前缀
  localePrefix: 'as-needed',
});
