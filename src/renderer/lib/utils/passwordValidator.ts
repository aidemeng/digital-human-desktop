/**
 * 密码强度验证工具
 */

// 检查密码是否包含字母
export const hasLetter = (password: string): boolean => {
  return /[a-zA-Z]/.test(password);
};

// 检查密码是否包含数字
export const hasNumber = (password: string): boolean => {
  return /[0-9]/.test(password);
};

// 检查密码是否包含特殊符号
export const hasSymbol = (password: string): boolean => {
  return /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
};

/**
 * 验证密码强度
 * @param password 密码
 * @returns 包含验证结果和错误信息的对象
 */
export const validatePassword = (
  password: string,
  t: Function
): { isValid: boolean; message?: string } => {
  // 检查密码长度
  if (!password || password.length < 6) {
    return {
      isValid: false,
      message: t('passwordTooShort'),
    };
  }

  // 检查密码复杂度
  const conditions = [hasLetter(password), hasNumber(password), hasSymbol(password)];

  // 计算满足的条件数量
  const conditionsMet = conditions.filter(Boolean).length;

  // 至少满足两个条件
  if (conditionsMet < 2) {
    return {
      isValid: false,
      message: t('passwordStrength.passwordRequirement'),
    };
  }

  return { isValid: true };
};

/**
 * 获取密码强度评级
 * @param password 密码
 * @returns 密码强度评级（0-3）
 */
export const getPasswordStrength = (password: string): number => {
  if (!password || password.length < 6) {
    return 0; // 弱
  }

  const conditions = [hasLetter(password), hasNumber(password), hasSymbol(password)];

  const conditionsMet = conditions.filter(Boolean).length;

  if (conditionsMet === 1) {
    return 1; // 中等
  } else if (conditionsMet === 2) {
    return 2; // 强
  } else if (conditionsMet === 3 && password.length >= 8) {
    return 3; // 非常强
  }

  return 2; // 默认为强
};
