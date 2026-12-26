import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Tính đầu ngày theo giờ Việt Nam (Asia/Ho_Chi_Minh)
export function getVietnamStartOfDay(): Date {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const dateStr = formatter.format(new Date()); // YYYY-MM-DD
    const [y, m, d] = dateStr.split('-').map(Number);
    // Tạo Date object UTC hoặc local tương ứng với 00:00:00 giờ VN
    // VN là UTC+7. Đầu ngày VN (00:00:00 VN) tương ứng với (00:00 - 7h) UTC trong ngày đó.
    // Hoặc cách đơn giản và chính xác với timezone: dùng Date.UTC(y, m - 1, d, -7, 0, 0)
    return new Date(Date.UTC(y, m - 1, d, -7, 0, 0));
  } catch {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  }
}

// Hạn mức ngày mặc định cho user (Free: 30 lần gọi/ngày, có thể tinh chỉnh hoặc kiểm tra UserPlan)
const DEFAULT_DAILY_LIMIT = 30;
const PRO_DAILY_LIMIT = 150;

export async function checkAiRateLimit(userId: string): Promise<{
  allowed: boolean;
  warning: boolean;
  usedCount: number;
  limit: number;
  response?: NextResponse;
}> {
  try {
    const startOfDay = getVietnamStartOfDay();

    // Kiểm tra gói của user (FREE / PRO)
    const userPlan = await prisma.userPlan.findUnique({
      where: { userId },
      select: { plan: true, proExpiresAt: true },
    });

    let limit = DEFAULT_DAILY_LIMIT;
    if (userPlan?.plan === 'PRO') {
      if (!userPlan.proExpiresAt || new Date(userPlan.proExpiresAt) > new Date()) {
        limit = PRO_DAILY_LIMIT;
      }
    }

    const usedCount = await prisma.aiUsageLog.count({
      where: {
        userId,
        createdAt: {
          gte: startOfDay,
        },
      },
    });

    const ratio = usedCount / limit;

    if (usedCount >= limit) {
      return {
        allowed: false,
        warning: true,
        usedCount,
        limit,
        response: NextResponse.json(
          {
            error: 'RATE_LIMIT_EXCEEDED',
            message: `Bạn đã vượt quá hạn mức gọi AI trong ngày (${usedCount}/${limit} lượt). Vui lòng quay lại vào ngày mai hoặc nâng cấp tài khoản Pro.`,
          },
          { status: 429 }
        ),
      };
    }

    const warning = ratio >= 0.8; // Từ 80% đến 100% hạn mức ngày: cảnh báo mềm

    return {
      allowed: true,
      warning,
      usedCount,
      limit,
    };
  } catch (err) {
    console.error('[AI_USAGE] checkAiRateLimit error:', err);
    // Fallback an toàn nếu lỗi DB
    return { allowed: true, warning: false, usedCount: 0, limit: DEFAULT_DAILY_LIMIT };
  }
}

interface LogAiUsageParams {
  userId: string;
  seriesId?: string | null;
  action: string;
  inputText?: string;
  outputText?: string;
  promptTokens?: number;
  completionTokens?: number;
  estimated?: boolean;
}

export async function logAiUsage(params: LogAiUsageParams): Promise<void> {
  const {
    userId,
    seriesId = null,
    action,
    inputText = '',
    outputText = '',
    promptTokens = 0,
    completionTokens = 0,
    estimated = true,
  } = params;

  const inputChars = inputText ? inputText.length : 0;
  const outputChars = outputText ? outputText.length : 0;
  const pTokens = promptTokens > 0 ? promptTokens : Math.ceil(inputChars / 4);
  const cTokens = completionTokens > 0 ? completionTokens : Math.ceil(outputChars / 4);
  const totalTokens = pTokens + cTokens;

  console.info(
    `[AI_USAGE] action=${action} userId=${userId} seriesId=${seriesId || 'N/A'} inChars=${inputChars} outChars=${outputChars} tokens=${totalTokens} estimated=${estimated}`
  );

  prisma.aiUsageLog
    .create({
      data: {
        userId,
        seriesId: seriesId || null,
        action,
        inputChars,
        outputChars,
        promptTokens: pTokens,
        completionTokens: cTokens,
        totalTokens,
        estimated,
      },
    })
    .catch((err) => {
      console.error('[AI_USAGE] Failed to save AiUsageLog to database:', err);
    });
}

