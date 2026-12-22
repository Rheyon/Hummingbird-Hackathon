import { NextRequest, NextResponse } from 'next/server';
import { getAllIncidents, createIncident, getDashboardStats, filterIncidents, Incident } from '@/lib/data';
import { HazardCategory, IncidentStatus, UrgencyLevel } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'stats') {
      const stats = getDashboardStats();
      return NextResponse.json(stats);
    }

    // Filter parameters
    const hazardCategory = searchParams.get('hazardCategory') as HazardCategory | null;
    const urgency = searchParams.get('urgency') as UrgencyLevel | null;
    const statusParam = searchParams.get('status') as string | null;
    const province = searchParams.get('province');
    const district = searchParams.get('district');
    const limit = searchParams.get('limit');

    // Split comma-separated status values (e.g., "PENDING,UNDER_VERIFICATION,AI_PROCESSING")
    const statusFilter = statusParam ? statusParam.split(',').map(s => s.trim() as IncidentStatus) : undefined;

    let incidents = filterIncidents({
      hazardCategory: hazardCategory || undefined,
      urgency: urgency || undefined,
      status: statusFilter?.length === 1 ? statusFilter[0] : undefined, // Single status for simple filter
      province: province || undefined,
      district: district || undefined,
    });

    // Apply multi-status filter separately if multiple statuses provided
    if (statusFilter && statusFilter.length > 1) {
      incidents = incidents.filter(inc => statusFilter.includes(inc.status as IncidentStatus));
    }

    if (limit) {
      incidents = incidents.slice(0, parseInt(limit, 10));
    }

    return NextResponse.json(incidents);
  } catch (error) {
    console.error('Error fetching incidents:', error);
    return NextResponse.json({ error: 'Failed to fetch incidents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const requiredFields = ['title', 'description', 'hazardCategory', 'severity', 'latitude', 'longitude', 'locationName', 'province', 'district'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Validate hazard category
    const validHazardCategories: string[] = [
      'EARTHQUAKE', 'FLOOD', 'LANDSLIDE', 'FIRE', 'STORM', 'LIGHTNING',
      'HAILSTORM', 'COLD_WAVE', 'HEAT_WAVE', 'DROUGHT', 'EPIDEMIC', 'ANIMAL_ATTACK',
      'BOAT_CAPSIZE', 'ROAD_ACCIDENT', 'STRUCTURAL_COLLAPSE', 'CHEMICAL_SPILL',
      'RADIATION', 'AVALANCHE', 'GLACIAL_LAKE_OUTBURST', 'OTHER'
    ];

    if (!validHazardCategories.includes(body.hazardCategory)) {
      return NextResponse.json({ error: 'Invalid hazard category' }, { status: 400 });
    }

    // Validate severity (1-5)
    if (body.severity < 1 || body.severity > 5) {
      return NextResponse.json({ error: 'Severity must be between 1 and 5' }, { status: 400 });
    }

    const incident = createIncident({
      title: body.title,
      description: body.description,
      hazardCategory: body.hazardCategory,
      severity: body.severity,
      status: body.status || 'PENDING',
      urgency: body.urgency || 'MODERATE',
      latitude: body.latitude,
      longitude: body.longitude,
      locationName: body.locationName,
      province: body.province,
      district: body.district,
      localLevel: body.localLevel,
      wardNumber: body.wardNumber,
      reporterName: body.reporterName,
      reporterPhone: body.reporterPhone,
      reporterEmail: body.reporterEmail,
      occurredAt: body.occurredAt || new Date().toISOString(),
    });

    return NextResponse.json(incident, { status: 201 });
  } catch (error) {
    console.error('Error creating incident:', error);
    return NextResponse.json({ error: 'Failed to create incident' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing incident ID' }, { status: 400 });
    }

    // Validate status if provided
    const validStatuses = ['PENDING', 'AI_PROCESSING', 'AI_COMPLETE', 'UNDER_VERIFICATION', 'VERIFIED', 'REJECTED'];
    if (updates.status && !validStatuses.includes(updates.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Validate verification status if provided
    const validVerificationStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'NEEDS_MORE_INFO'];
    if (updates.verificationStatus && !validVerificationStatuses.includes(updates.verificationStatus)) {
      return NextResponse.json({ error: 'Invalid verification status' }, { status: 400 });
    }

    // If status is being set to VERIFIED, add verifiedAt timestamp
    if (updates.status === 'VERIFIED') {
      updates.verifiedAt = new Date().toISOString();
    }

    // Import updateIncident function
    const { updateIncident } = await import('@/lib/data');
    const updatedIncident = updateIncident(id, updates);

    if (!updatedIncident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }

    return NextResponse.json(updatedIncident);
  } catch (error) {
    console.error('Error updating incident:', error);
    return NextResponse.json({ error: 'Failed to update incident' }, { status: 500 });
  }
}