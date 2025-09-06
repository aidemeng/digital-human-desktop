'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { PaymentTemplate } from '@/types/payment';
import { getPaymentTemplates, tradePagePay, handlePaymentResult } from '@/lib/api/payment';
import { useUserStore } from '@/store/userStore';
import { Toast } from '@/components/ui/toast';
import PricingCard from '@/components/pricing/PricingCard';
import PaymentModal from '@/components/payment/PaymentModal';

export default function PricingPage() {
  const router = useRouter();
  const t = useTranslations();
  const { user } = useUserStore();
  const [templates, setTemplates] = useState<PaymentTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<PaymentTemplate | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await getPaymentTemplates('COMFYUI');
        if (res.success) {
          setTemplates(res.data);
        } else {
          Toast.error(t('toast.getPricingFailed'));
        }
      } catch (error) {
        Toast.error(t('toast.getPricingFailed'));
      }
    };
    fetchTemplates();
  }, [t]);

  const handlePurchase = (template: PaymentTemplate) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSelectedTemplate(template);
    setIsModalOpen(true);
  };

  const handlePaymentConfirm = async (paymentType: string) => {
    if (!selectedTemplate || !user) return;

    setIsLoading(true);
    try {
      const res = await tradePagePay({
        paymentType,
        templateId: selectedTemplate.id,
        userId: user.id,
      });

      if (res.success && res.data) {
        handlePaymentResult(res.data);
      } else {
        Toast.error(t('toast.paymentFailed'));
      }
    } catch (error) {
      Toast.error(t('toast.paymentFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="text-center mb-12 md:mb-16 lg:mb-20">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {t('pricing.title')}
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-white/60">{t('pricing.subtitle')}</p>
        </div>

        {/* 定价卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {templates.slice(0, 3).map((template, index) => (
            <PricingCard
              key={template.id}
              template={template}
              isPopular={index === 1} // 中间的卡片设为热门
              onPurchase={handlePurchase}
            />
          ))}
        </div>

        {/* 支付弹窗 */}
        <PaymentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          template={selectedTemplate}
          onConfirm={handlePaymentConfirm}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
