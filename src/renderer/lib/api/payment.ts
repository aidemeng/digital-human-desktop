import { get, post } from './http';
import {
  PaymentTemplateResponse,
  TradePagePayParams,
  TradePagePayResponse,
  QueryUserPaymentDetailRes,
} from '@/types/payment';

// 获取支付模板列表
export const getPaymentTemplates = (type: string): Promise<PaymentTemplateResponse> => {
  return post<PaymentTemplateResponse>(`/api/template/listTemplateByParam`, { type });
};

// 创建支付订单并获取支付表单
export const tradePagePay = (params: TradePagePayParams): Promise<TradePagePayResponse> => {
  return post<TradePagePayResponse>('/api/ali-pay/trade/page/pay', params);
};

// 处理支付结果
export const handlePaymentResult = (formHtml: string): void => {
  // 创建一个临时的 div 元素
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = formHtml;

  // 将支付表单添加到页面并自动提交
  document.body.appendChild(tempDiv);
  const form = tempDiv.querySelector('form');
  if (form) {
    form.submit();
  }
};

/**
 * 查询当前用户的余额情况
 * @param {number} userId 用户ID
 * @returns {Promise<QueryUserPaymentDetailRes>} 用户余额详情
 */
export const queryUserPaymentDetail = (userId: number): Promise<QueryUserPaymentDetailRes> => {
  return post<QueryUserPaymentDetailRes>(`/api/payment/queryUserPaymentDetail?userId=${userId}`);
};
