export type PlanType = 'FREE' | 'PRO';

export interface PlanDetails {
  name: PlanType;
  displayName: string;
  maxSeries: number;
  snapshotHistory: 'basic' | 'unlimited';
  canExportEbook: boolean;
  canLinkCrossSeries: boolean;
}

export const PLANS: Record<PlanType, PlanDetails> = {
  FREE: {
    name: 'FREE',
    displayName: 'Gói Miễn Phí (Free)',
    maxSeries: 3,
    snapshotHistory: 'basic',
    canExportEbook: false,
    canLinkCrossSeries: false,
  },
  PRO: {
    name: 'PRO',
    displayName: 'Gói Chuyên Nghiệp (Pro)',
    maxSeries: 999,
    snapshotHistory: 'unlimited',
    canExportEbook: true,
    canLinkCrossSeries: true,
  },
};

/**
 * Kiểm tra xem gói Pro của người dùng còn hiệu lực hay không.
 * @param plan Chuỗi gói hiện tại ('FREE' | 'PRO')
 * @param proExpiresAt Thời điểm hết hạn Pro (Date hoặc string hoặc null)
 */
export function isProActive(plan?: string | null, proExpiresAt?: Date | string | null): boolean {
  if (!plan || plan !== 'PRO') return false;
  if (!proExpiresAt) {
    // Nếu là PRO nhưng không có thời hạn (vĩnh viễn hoặc admin set)
    return true;
  }
  const expiryDate = new Date(proExpiresAt);
  if (isNaN(expiryDate.getTime())) return false;
  return expiryDate.getTime() > Date.now();
}
