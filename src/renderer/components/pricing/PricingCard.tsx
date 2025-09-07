import { PaymentTemplate } from '@/types/payment';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface PricingCardProps {
  template: PaymentTemplate;
  isPopular?: boolean;
  onPurchase: (template: PaymentTemplate) => void;
}

export default function PricingCard({ template, isPopular, onPurchase }: PricingCardProps) {
  const { t } = useTranslation();

  // 格式化价格显示
  const formatPrice = (price: number): string => {
    return (price / 100).toFixed(1);
  };

  // 解析备注信息
  const getFeatures = (remark: string): string[] => {
    try {
      return JSON.parse(remark);
    } catch {
      return [];
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`relative p-4 md:p-6 rounded-2xl backdrop-blur-xl border ${
        isPopular
          ? 'bg-gradient-to-b from-blue-500/10 to-indigo-500/10 border-blue-500/20'
          : 'bg-white/[0.02] border-white/[0.1]'
      }`}
    >
      {/* 热门标签 */}
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <div className="px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg">
            {t('pricing.popular')}
          </div>
        </div>
      )}

      {/* 标题和描述 */}
      <div className="text-center mb-4 md:mb-6">
        <h3
          className={`text-lg md:text-xl font-medium mb-2 ${
            isPopular ? 'text-white' : 'text-white/90'
          }`}
        >
          {template.title}
        </h3>
      </div>

      {/* 价格 */}
      <div className="text-center mb-4 md:mb-6">
        <div className="flex items-center justify-center">
          <span className="mt-1 md:mt-2 mr-1 text-2xl md:text-3xl font-bold text-white">
            {t('pricing.currency')}
          </span>
          <span className="text-4xl md:text-5xl font-bold text-white">
            {formatPrice(template.price)}
          </span>
        </div>
        <div className="flex items-center justify-center mt-1 md:mt-2 space-x-1">
          <span className="text-xs md:text-sm text-white/60">{t('pricing.amount')}</span>
          <span className="text-xs md:text-sm text-white/90 font-medium">{template.mount}</span>
          <img src="/gold-coin.png" alt="金币" className="h-3 md:h-4" />
        </div>
      </div>

      {/* 分割线 */}
      <div
        className={`h-px w-full my-4 md:my-6 ${
          isPopular
            ? 'bg-gradient-to-r from-transparent via-blue-500/20 to-transparent'
            : 'bg-gradient-to-r from-transparent via-white/10 to-transparent'
        }`}
      />

      {/* 功能列表 */}
      <ul className="space-y-3 md:space-y-4 mb-6 md:mb-8">
        {getFeatures(template.remark).map((feature, index) => (
          <li key={index} className="flex items-start">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-4 w-4 md:h-5 md:w-5 mr-2 md:mr-3 flex-shrink-0 ${
                isPopular ? 'text-blue-400' : 'text-white/60'
              }`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-xs md:text-sm text-white/80">{feature}</span>
          </li>
        ))}
      </ul>

      {/* 购买按钮 */}
      <button
        onClick={() => onPurchase(template)}
        className={`w-full py-2 md:py-3 rounded-xl text-xs md:text-sm font-medium transition-all duration-200 ${
          isPopular
            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:opacity-90'
            : 'bg-white/5 text-white/90 hover:bg-white/10 border border-white/10'
        }`}
      >
        {t('pricing.buyNow')}
      </button>
    </motion.div>
  );
}
