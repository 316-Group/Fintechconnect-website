import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: 'A valid JSON request body is required.' }, { status: 400 });
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ message: 'A valid onboarding request is required.' }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    const {
      businessType,
      goals,
      industries,
      buildOption,
      currentStep,
      completed,
    } = payload;
    const action = payload.action ?? 'save';

    if (action !== 'get' && action !== 'save') {
      return NextResponse.json({ message: 'Unsupported onboarding action.' }, { status: 400 });
    }

    if (
      action === 'save' &&
      (
        (businessType !== undefined && businessType !== null && typeof businessType !== 'string') ||
        (goals !== undefined && !isStringArray(goals)) ||
        (industries !== undefined && !isStringArray(industries)) ||
        (buildOption !== undefined && buildOption !== null && typeof buildOption !== 'string') ||
        (currentStep !== undefined &&
          (typeof currentStep !== 'number' || !Number.isInteger(currentStep) || currentStep < 1 || currentStep > 6)) ||
        (completed !== undefined && typeof completed !== 'boolean')
      )
    ) {
      return NextResponse.json({ message: 'Onboarding data contains invalid field values.' }, { status: 400 });
    }

    if (
      action === 'save' &&
      [businessType, goals, industries, buildOption, currentStep, completed].every((value) => value === undefined)
    ) {
      return NextResponse.json({ message: 'At least one onboarding field is required.' }, { status: 400 });
    }

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { authenticated: false, onboarding: null, message: 'Authentication required' },
        { status: 401 }
      );
    }

    if (action === 'get') {
      return NextResponse.json({
        authenticated: true,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
        },
        onboarding: user.onboardingProfile,
      });
    }

    const updatedProfile = await db.onboardingProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        businessType: typeof businessType === 'string' ? businessType : null,
        goals: isStringArray(goals) ? goals : [],
        industries: isStringArray(industries) ? industries : [],
        buildOption: typeof buildOption === 'string' ? buildOption : null,
        currentStep: typeof currentStep === 'number' ? currentStep : 1,
        completed: typeof completed === 'boolean' ? completed : false,
      },
      update: {
        ...(businessType !== undefined && { businessType }),
        ...(Array.isArray(goals) && { goals }),
        ...(Array.isArray(industries) && { industries }),
        ...(buildOption !== undefined && { buildOption }),
        ...(typeof currentStep === 'number' && { currentStep }),
        ...(typeof completed === 'boolean' && { completed }),
      },
    });

    return NextResponse.json({
      success: true,
      onboarding: updatedProfile,
    });
  } catch (error) {
    console.error('Failed to process onboarding request:', error);
    return NextResponse.json(
      { message: 'Internal server error processing onboarding data' },
      { status: 500 }
    );
  }
}
