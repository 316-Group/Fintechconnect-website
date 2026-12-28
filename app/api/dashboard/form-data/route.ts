import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Prisma } from '@/lib/generated/prisma/client';

const isJsonObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const toJsonInput = (value: Record<string, unknown> | null) =>
  value === null ? Prisma.DbNull : (value as Prisma.InputJsonValue);

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, data: null }, { status: 401 });
    }

    const formData = await db.dashboardFormData.findUnique({
      where: { userId: user.id },
    });

    return NextResponse.json({
      authenticated: true,
      data: formData
        ? {
            businessIdentity: formData.businessIdentity ?? null,
            compliance: formData.compliance ?? null,
            beneficialOwnership: formData.beneficialOwnership ?? null,
            applicationSubmission: formData.applicationSubmission ?? null,
          }
        : {
            businessIdentity: null,
            compliance: null,
            beneficialOwnership: null,
            applicationSubmission: null,
          },
    });
  } catch (error) {
    console.error('Failed to fetch dashboard form data:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: 'A valid JSON request body is required.' }, { status: 400 });
    }

    if (!isJsonObject(body)) {
      return NextResponse.json({ message: 'A valid form-data request is required.' }, { status: 400 });
    }

    const {
      businessIdentity,
      compliance,
      beneficialOwnership,
      applicationSubmission,
    } = body;
    const fields = {
      businessIdentity,
      compliance,
      beneficialOwnership,
      applicationSubmission,
    };

    if (Object.values(fields).every((value) => value === undefined)) {
      return NextResponse.json({ message: 'At least one form-data field is required.' }, { status: 400 });
    }

    if (
      Object.values(fields).some(
        (value) => value !== undefined && value !== null && !isJsonObject(value)
      )
    ) {
      return NextResponse.json({ message: 'Form-data fields must be JSON objects.' }, { status: 400 });
    }

    const updatePayload: Prisma.DashboardFormDataUncheckedUpdateInput = {};
    const createPayload: Prisma.DashboardFormDataUncheckedCreateInput = {
      userId: user.id,
    };

    if (businessIdentity !== undefined) {
      updatePayload.businessIdentity = toJsonInput(businessIdentity as Record<string, unknown> | null);
      createPayload.businessIdentity = toJsonInput(businessIdentity as Record<string, unknown> | null);
    }
    if (compliance !== undefined) {
      updatePayload.compliance = toJsonInput(compliance as Record<string, unknown> | null);
      createPayload.compliance = toJsonInput(compliance as Record<string, unknown> | null);
    }
    if (beneficialOwnership !== undefined) {
      updatePayload.beneficialOwnership = toJsonInput(beneficialOwnership as Record<string, unknown> | null);
      createPayload.beneficialOwnership = toJsonInput(beneficialOwnership as Record<string, unknown> | null);
    }
    if (applicationSubmission !== undefined) {
      updatePayload.applicationSubmission = toJsonInput(applicationSubmission as Record<string, unknown> | null);
      createPayload.applicationSubmission = toJsonInput(applicationSubmission as Record<string, unknown> | null);
    }

    const result = await db.dashboardFormData.upsert({
      where: { userId: user.id },
      create: createPayload,
      update: updatePayload,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Failed to save dashboard form data:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}