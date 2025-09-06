'use client';

import { motion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';

// 假设有一些设计相关的图标或组件
import { Palette, Image as ImageIcon, LayoutDashboard, Scissors } from 'lucide-react'; // 示例图标库

export default function Home() {
  const t = useTranslations();

  // 示例工作流亮点数据 (实际应从 API 或配置获取，或直接硬编码)
  const workflowHighlights = [
    {
      key: 'logo_generation',
      icon: Palette, // 示例图标
      title: t('home.design.highlights.logo.title'), // "Logo 概念生成"
      description: t('home.design.highlights.logo.description'), // "输入品牌信息和风格偏好，快速获得多种 Logo 设计灵感。"
    },
    {
      key: 'style_transfer',
      icon: ImageIcon, // 示例图标
      title: t('home.design.highlights.style.title'), // "图像风格迁移"
      description: t('home.design.highlights.style.description'), // "将任意图片的艺术风格应用到您的照片或设计稿上。"
    },
    {
      key: 'ui_mockup',
      icon: LayoutDashboard, // 示例图标
      title: t('home.design.highlights.ui.title'), // "UI 界面草图"
      description: t('home.design.highlights.ui.description'), // "根据文本描述或简单线框图，生成多样化的 UI 界面设计方案。"
    },
    {
      key: 'background_removal',
      icon: Scissors, // 示例图标
      title: t('home.design.highlights.background.title'), // "智能背景移除"
      description: t('home.design.highlights.background.description'), // "一键移除图片背景，轻松抠图，适用于电商、海报等场景。"
    },
  ];

  return (
    <div className="relative">
      {/* New Hero Section - Design Focused */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center px-4 sm:px-6 md:px-10 lg:px-16 relative overflow-hidden">
        {/* 主标题 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 mb-8"
        >
          <h1 className="text-7xl 2xl:text-8xl font-semibold tracking-tight text-white/95">
            {t('home.design.title')} {/* "释放 AI 创意潜能" */}
            <br />
            <span className="inline-block leading-normal bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
              {t('home.design.subtitle')} {/* "赋能您的设计工作流" */}
            </span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl lg:text-2xl mb-12 max-w-2xl lg:max-w-4xl text-white/70 relative z-10 leading-relaxed"
        >
          {t('home.design.description')}{' '}
          {/* "探索一系列由 AI 驱动的设计工具，从概念构思到图像处理，助您提升效率，激发灵感。" */}
        </motion.p>

        {/* CTA 按钮 -> 指向 Workflows 页面 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="relative z-10"
        >
          <Link
            href="/workflows" // 直接链接到工作流页面
            className="px-8 py-3 lg:px-10 lg:py-4 lg:text-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition-opacity duration-300 inline-block"
          >
            {t('home.design.exploreButton')} {/* "探索设计工作流" */}
          </Link>
        </motion.div>
        {/* Optional: Add a subtle design-related background animation or graphic */}
      </section>

      {/* New Workflow Highlights Section */}
      <section
        id="workflow-highlights"
        className="h-[calc(100vh-100px)] pt-20 pb-16 xl:pt-24 px-6 bg-black/10"
      >
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-medium text-center text-white/90 mb-16 lg:mb-20 tracking-tight">
          {t('home.design.highlights.title')} {/* "精选设计工作流" */}
        </h2>
        <div className="max-w-8xl mx-auto xl:px-8 2xl:px-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {workflowHighlights.map((feature, index) => (
            <motion.div
              key={feature.key}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }} // Animate when in view
              viewport={{ once: true, amount: 0.3 }} // Trigger animation once
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="h-full bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 flex flex-col items-start" // Changed layout slightly
            >
              <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-lg mb-4 flex items-center justify-center bg-gradient-to-br from-white/10 to-transparent border border-white/10">
                <feature.icon className="w-6 h-6 lg:w-7 lg:h-7 text-blue-400" /> {/* 使用图标 */}
              </div>
              <h3 className="text-xl lg:text-2xl font-medium mb-3 text-white/90 tracking-tight">
                {feature.title}
              </h3>
              <p className="text-base lg:text-lg mb-4 text-white/60 flex-grow">
                {' '}
                {/* flex-grow to push button down */}
                {feature.description}
              </p>
              {/* Optional: Link to specific workflow if possible, otherwise link to the main workflows page */}
              <Link
                href="/workflows"
                className="text-sm lg:text-base text-blue-400 hover:text-blue-300 transition-colors mt-auto"
              >
                {t('home.design.highlights.viewButton')} {/* "查看详情" or "去使用" */} →
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-12 xl:mt-16">
          <Link
            href="/workflows" // Link to the main workflows page
            className="px-6 py-2 lg:px-8 lg:py-3 lg:text-lg bg-transparent border border-white/20 text-white/80 font-medium rounded-lg hover:bg-white/5 transition-colors duration-300 inline-flex items-center justify-center"
          >
            {t('home.design.viewAllButton')} {/* "查看所有工作流" */}
          </Link>
        </div>
      </section>

      {/* Footer (保持不变) */}
      <footer className="text-white/70 py-10 px-6">
        <div className="max-w-7xl mx-auto mt-0 pt-0">
          <p className="text-center text-white/50 text-sm">
            © {new Date().getFullYear()} {/* 保留年份 */}
            <a
              href="https://astrolabai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors ml-2 underline" // 添加一些样式
            >
              {t('footer.copyright')}
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
