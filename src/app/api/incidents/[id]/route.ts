import { NextRequest, NextResponse } from 'next/server';
import {
  getIncidentByIdPublic,
  updateIncident,
  deleteIncident,
} from '@/lib/supabase/data-access';
import { requireAdminAuth } from '@/lib/admin-auth';
import { z } from 'zod';

const updateIncidentSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).optional(),
  hazardCategory: z.enum([
    'EARTHQUAKE', 'FLOOD', 'LANDSLIDE', 'FIRE', 'STORM', 'LIGHTNING', 'THUNDERBOLT',
    'HAILSTORM', 'COLD_WAVE', 'HEAT_WAVE', 'DROUGHT', 'EPIDEMIC', 'ANIMAL_ATTACK',
    'BOAT_CAPSIZE', 'ROAD_ACCIDENT', 'STRUCTURAL_COLLAPSE', 'CHEMICAL_SPILL',
    'RADIATION', 'AVALANCHE', 'GLACIAL_LAKE_OUTBURST', 'OTHER'
  ]).optional(),
  severity: z.number().int().min(1).max(5).optional(),
  status: z.enum(['PENDING', 'AI_PROCESSING', 'AI_COMPLETE', 'UNDER_VERIFICATION', 'VERIFIED', 'REJECTED', 'ARCHIVED']).optional(),
  urgency: z.enum(['CRITICAL', 'HIGH', 'MODERATE', 'LOW']).optional(),
  verificationStatus: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'NEEDS_MORE_INFO']).optional(),
  verificationNotes: z.string().optional(),
  verifiedAt: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const incident = await getIncidentByIdPublic(id);

    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }

    return NextResponse.json(incident);
  } catch (error) {
    console.error('Error fetching incident:', error);
    return NextResponse.json({ error: 'Failed to fetch incident' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Admin authorization required for updates
    const auth = requireAdminAuth(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const updates = updateIncidentSchema.parse(body);

    // If status is being set to VERIFIED, add verifiedAt timestamp
    if (updates.status === 'VERIFIED') {
      updates.verifiedAt = new Date().toISOString();
    }

    const updatedIncident = await updateIncident(id, updates);

    if (!updatedIncident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }

    return NextResponse.json(updatedIncident);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Error updating incident:', error);
    return NextResponse.json({ error: 'Failed to update incident' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Admin authorization required for deletion
    const auth = requireAdminAuth(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { id } = await params;
    const incident = await getIncidentByIdPublic(id);
    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }

    const deleted = await deleteIncident(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete incident' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting incident:', error);
    return NextResponse.json({ error: 'Failed to delete incident' }, { status: 500 });
  }
}