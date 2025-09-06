'use client';

import { useState } from 'react';
import { PaymentTemplate } from '@/types/payment';
import { useUserStore } from '@/store/userStore';
import { useTranslations } from 'next-intl';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: PaymentTemplate | null;
  onConfirm: (paymentType: string) => void;
  isLoading: boolean;
}

export default function PaymentModal({
  isOpen,
  onClose,
  template,
  onConfirm,
  isLoading,
}: PaymentModalProps) {
  const t = useTranslations();
  const [selectedPayment, setSelectedPayment] = useState<string>('ALIPAY');
  const { user } = useUserStore();

  if (!isOpen || !template) return null;

  // 格式化价格显示
  const formatPrice = (price: number): string => {
    return (price / 100).toFixed(1);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* 弹窗内容 */}
      <div className="relative w-full max-w-md bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/10 p-6 m-4">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white/90 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* 标题和金额 */}
        <div className="text-center mb-8">
          <h3 className="text-xl font-medium text-white/90 mb-2">{t('payment.confirmOrder')}</h3>
          <div className="text-3xl font-medium text-white/90">
            {t('payment.price', { price: formatPrice(template.price) })}
          </div>
        </div>

        {/* 订单信息 */}
        <div className="space-y-4 mb-8">
          <div className="flex justify-between items-center text-sm">
            <span className="text-white/60">{t('payment.productName')}</span>
            <span className="text-white/90">{template.title}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-white/60">{t('pricing.amount')}</span>
            <div className="flex items-center">
              <span className="text-white/90">{template.mount}</span>
              <img src="/gold-coin.png" alt="金币" className="h-5" />
            </div>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-white/60">{t('payment.account')}</span>
            <span className="text-white/90">{user?.email || user?.username}</span>
          </div>
        </div>

        {/* 支付方式选择 */}
        <div className="space-y-3 mb-8">
          <div className="text-sm text-white/60 mb-2">{t('payment.paymentMethod')}</div>
          <label className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/[0.02] cursor-pointer hover:bg-white/[0.04] transition-colors">
            <div className="flex items-center">
              <input
                type="radio"
                name="payment"
                value="ALIPAY"
                checked={selectedPayment === 'ALIPAY'}
                onChange={e => setSelectedPayment(e.target.value)}
                className="form-radio h-4 w-4 text-blue-500 border-white/20 bg-transparent focus:ring-blue-500/50"
              />
              <span className="ml-3 text-white/90">{t('payment.alipay')}</span>
            </div>
            <img src="/alipay-logo.png" alt="支付宝" className="h-6" />
          </label>
        </div>

        {/* 确认按钮 */}
        <button
          onClick={() => onConfirm(selectedPayment)}
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium rounded-xl
            hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
              {t('payment.processing')}
            </div>
          ) : (
            t('payment.confirm')
          )}
        </button>

        {/* 支付说明 */}
        <p className="mt-4 text-xs text-center text-white/40">{t('payment.agreement')}</p>
      </div>
    </div>
  );
}
