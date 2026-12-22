import { NextRequest, NextResponse } from 'next/server';
import { getIncidentById, updateIncident } from '@/lib/supabase/data-access';
import { notifyCriticalIncident } from '@/lib/openclaw';
import { z } from 'zod';
import { requireAdminAuth } from '@/lib/admin-auth';

const verifySchema = z.object({
  status: z.enum(['VERIFIED', 'REJECTED']),
  notes: z.string().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Admin authorization required for verification
    const auth = requireAdminAuth(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, notes } = verifySchema.parse(body);

    const incident = await getIncidentById(id);

    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }

    // Update incident status and verification status
    // Map VERIFIED to APPROVED for verificationStatus, REJECTED stays REJECTED
    const verificationStatus = status === 'VERIFIED' ? 'APPROVED' : 'REJECTED';
    const updated = await updateIncident(id, {
      status,
      verificationStatus,
      verificationNotes: notes,
      verifiedAt: new Date().toISOString(),
    });

    if (!updated) {
      return NextResponse.json({ error: 'Failed to update incident' }, { status: 500 });
    }

    // Send OpenClaw/Discord notification for verified critical/high urgency incidents
    if (status === 'VERIFIED') {
      // Use the updated incident data for notification
      const incidentForNotification = { ...incident, ...updated };
      const notificationResult = await notifyCriticalIncident(incidentForNotification);

      // Log notification result (don't fail verification if notification fails)
      console.log('OpenClaw notification:', notificationResult);
    }

    return NextResponse.json({ success: true, incident: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}