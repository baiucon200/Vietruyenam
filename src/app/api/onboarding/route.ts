import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

const VALID_LANGUAGES = ['vi', 'en', 'other'];
const VALID_GENDERS = ['male', 'female', 'other'];
const VALID_AUDIENCES = ['kids', 'teens', 'young_adults', 'adults', 'other'];
const VALID_AI_USAGES = ['none', 'little', 'often'];

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!profile) {
      return NextResponse.json({
        onboardingCompleted: false,
        language: 'vi',
        displayName: null,
        gender: null,
        targetAudience: null,
        aiUsage: null,
      });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error fetching onboarding profile:', error);
    return NextResponse.json({ error: 'Lỗi khi lấy hồ sơ onboarding' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { skip, language, displayName, gender, targetAudience, aiUsage } = body;

    // Validate enum values if provided
    if (language !== undefined && language !== null && !VALID_LANGUAGES.includes(language)) {
      return NextResponse.json({ error: 'Giá trị language không hợp lệ' }, { status: 400 });
    }
    if (gender !== undefined && gender !== null && !VALID_GENDERS.includes(gender)) {
      return NextResponse.json({ error: 'Giá trị gender không hợp lệ' }, { status: 400 });
    }
    if (targetAudience !== undefined && targetAudience !== null && !VALID_AUDIENCES.includes(targetAudience)) {
      return NextResponse.json({ error: 'Giá trị targetAudience không hợp lệ' }, { status: 400 });
    }
    if (aiUsage !== undefined && aiUsage !== null && !VALID_AI_USAGES.includes(aiUsage)) {
      return NextResponse.json({ error: 'Giá trị aiUsage không hợp lệ' }, { status: 400 });
    }

    const updateData: any = {
      onboardingCompleted: true,
    };

    if (skip) {
      // If skipping, we can preserve existing values or set defaults if new
      // Per requirements: "luôn đặt onboardingCompleted: true (kể cả khi skip: true)"
    } else {
      if (language !== undefined) updateData.language = language;
      if (displayName !== undefined) updateData.displayName = displayName;
      if (gender !== undefined) updateData.gender = gender;
      if (targetAudience !== undefined) updateData.targetAudience = targetAudience;
      if (aiUsage !== undefined) updateData.aiUsage = aiUsage;
    }

    const profile = await prisma.userProfile.upsert({
      where: { userId: session.userId },
      update: updateData,
      create: {
        userId: session.userId,
        language: language || 'vi',
        displayName: displayName || null,
        gender: gender || null,
        targetAudience: targetAudience || null,
        aiUsage: aiUsage || null,
        onboardingCompleted: true,
      },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error updating onboarding profile:', error);
    return NextResponse.json({ error: 'Lỗi khi lưu hồ sơ onboarding' }, { status: 500 });
  }
}
