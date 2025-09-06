// 支付模板类型
export interface PaymentTemplate {
  id: number;
  createTime: string;
  updateTime: string;
  type: string;
  actionType: string;
  title: string;
  price: number;
  mount: number;
  remark: string; // JSON string of string array
  extra: string; // JSON string of object
}

// 支付模板响应类型
export interface PaymentTemplateResponse {
  code: number;
  success: boolean;
  message: string;
  failed: boolean;
  data: PaymentTemplate[];
}

// 支付参数类型
export interface TradePagePayParams {
  paymentType: string;
  templateId: number;
  userId: number;
}

// 支付响应类型
export interface TradePagePayResponse {
  code: number;
  success: boolean;
  message: string;
  failed: boolean;
  data: string; // HTML form string
}

// 用户余额详情
export interface UserPaymentDetail {
  id: number;
  createTime: string;
  updateTime: string;
  userId: number;
  paymentType: number;
  mount: number;
  delayTime: string | null;
  bizNames: string; // JSON string array
  subBizNames: string; // JSON string array
}

// 用户余额查询响应
export interface QueryUserPaymentDetailRes {
  code: number;
  success: boolean;
  message: string;
  fail: boolean;
  data: UserPaymentDetail;
}
