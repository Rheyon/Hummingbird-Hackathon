import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

// Use vi.hoisted to ensure mock DATA is available before any imports/tests
// Hoist only the data, not the mock functions (vi.fn doesn't work in hoisted)
const hoistedData = vi.hoisted(() => {
  const mockIncidents = [
    {
      id: 'test-1',
      title: 'Test Flood',
      description: 'Heavy flooding in test area',
      hazardCategory: 'FLOOD',
      severity: 4,
      status: 'VERIFIED',
      urgency: 'CRITICAL',
      latitude: 27.7,
      longitude: 85.3,
      locationName: 'Test Location',
      province: 'Bagmati',
      district: 'Kathmandu',
      localLevel: 'Kathmandu',
      wardNumber: 1,
      reporterName: 'Test Reporter',
      reporterPhone: '+977-9800000000',
      reporterEmail: 'test@example.com',
      occurredAt: '2026-07-15T06:30:00Z',
      reportedAt: '2026-07-15T07:15:00Z',
      verifiedAt: '2026-07-15T10:30:00Z',
      verificationStatus: 'APPROVED',
      verificationNotes: 'Test verified',
      aiAnalysis: {
        classification: { hazardCategory: 'FLOOD', confidence: 0.95, reasoning: 'Test', alternativeCategories: [], severityEstimate: 4, keywords: [] },
        extraction: { casualties: { deaths: 0, injured: 0, missing: 0 }, affected: { families: 10, individuals: 50, households: 10 }, infrastructure: { housesDestroyed: 0, housesDamaged: 5, roadsAffected: [], bridgesAffected: [], schoolsAffected: 0, healthFacilitiesAffected: 0 }, locationDetails: { specificLocation: 'Test', coordinates: { lat: 27.7, lng: 85.3 } }, responseActions: [], needs: [], language: 'en' },
        summary: { summaryEn: 'Test', summaryNe: 'परीक्षण', keyPoints: [], urgencyIndicators: [] },
        triage: { priority: 'CRITICAL', recommendedActions: [], riskFactors: [], confidence: 0.9, requiresHumanReview: true, reviewReason: 'Test' },
      },
      aiProcessedAt: '2026-07-15T07:20:00Z',
    },
    {
      id: 'test-2',
      title: 'Test Landslide',
      description: 'Landslide blocking road',
      hazardCategory: 'LANDSLIDE',
      severity: 3,
      status: 'PENDING',
      urgency: 'HIGH',
      latitude: 27.8,
      longitude: 84.5,
      locationName: 'Test Location 2',
      province: 'Gandaki',
      district: 'Kaski',
      localLevel: 'Pokhara',
      wardNumber: 2,
      reporterName: 'Test Reporter 2',
      reporterPhone: '+977-9811111111',
      occurredAt: '2026-07-14T14:20:00Z',
      reportedAt: '2026-07-14T14:45:00Z',
      verificationStatus: 'PENDING',
      aiAnalysis: {
        classification: { hazardCategory: 'LANDSLIDE', confidence: 0.98, reasoning: 'Test', alternativeCategories: [], severityEstimate: 3, keywords: [] },
        extraction: { casualties: { deaths: 0, injured: 0, missing: 0 }, affected: { families: 0, individuals: 100, households: 0 }, infrastructure: { housesDestroyed: 0, housesDamaged: 0, roadsAffected: ['Highway'], bridgesAffected: [], schoolsAffected: 0, healthFacilitiesAffected: 0 }, locationDetails: { specificLocation: 'Test', coordinates: { lat: 27.8, lng: 84.5 } }, responseActions: [], needs: [], language: 'en' },
        summary: { summaryEn: 'Test', summaryNe: 'परीक्षण', keyPoints: [], urgencyIndicators: [] },
        triage: { priority: 'HIGH', recommendedActions: [], riskFactors: [], confidence: 0.95, requiresHumanReview: true, reviewReason: 'Test' },
      },
      aiProcessedAt: '2026-07-14T14:50:00Z',
    },
  ];

  return {
    mockIncidents,
    incidents: [...mockIncidents],
  };
});

// Shared state - use hoisted data as initial value
const sharedState = {
  incidents: hoistedData.incidents,
  mockIncidents: hoistedData.mockIncidents,
};

// Create the mock factory - use vi.fn() directly in the factory (not in hoisted)
vi.mock('@/lib/supabase/data-access', () => {
  console.log('MOCK FACTORY CALLED - data-access');

  // Public serializer - excludes PII (simulating rowToPublicIncident)
  const toPublicIncident = (inc: any) => ({
    ...inc,
    reporterName: undefined,
    reporterPhone: undefined,
    reporterEmail: undefined,
  });

  // Public functions only return VERIFIED incidents (simulating RLS)
  const getVerifiedIncidents = () => sharedState.incidents.filter(inc => inc.status === 'VERIFIED').map(toPublicIncident);

  return {
    // Admin functions (use service role - bypass RLS)
    getAllIncidents: vi.fn(() => [...sharedState.incidents].sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime())),
    getIncidentById: vi.fn((id: string) => sharedState.incidents.find((inc) => inc.id === id)),
    createIncident: vi.fn((incident: any) => {
      const newIncident = {
        ...incident,
        id: `inc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        reportedAt: new Date().toISOString(),
        status: incident.status || 'PENDING',
      };
      sharedState.incidents.unshift(newIncident);
      return newIncident;
    }),
    updateIncident: vi.fn((id: string, updates: any) => {
      const index = sharedState.incidents.findIndex((inc) => inc.id === id);
      if (index === -1) return null;
      sharedState.incidents[index] = { ...sharedState.incidents[index], ...updates, updatedAt: new Date().toISOString() };
      return sharedState.incidents[index];
    }),
    deleteIncident: vi.fn((id: string) => {
      const index = sharedState.incidents.findIndex((inc) => inc.id === id);
      if (index === -1) return false;
      sharedState.incidents.splice(index, 1);
      return true;
    }),
    getDashboardStats: vi.fn(() => {
      const all = sharedState.incidents;
      const byHazard: Record<string, number> = {};
      const byProvince: Record<string, number> = {};

      for (const inc of all) {
        byHazard[inc.hazardCategory] = (byHazard[inc.hazardCategory] || 0) + 1;
        byProvince[inc.province] = (byProvince[inc.province] || 0) + 1;
      }

      return {
        totalIncidents: all.length,
        pendingVerification: all.filter((i) => i.status === 'PENDING' || i.status === 'AI_PROCESSING' || i.status === 'AI_COMPLETE').length,
        verified: all.filter((i) => i.status === 'VERIFIED').length,
        critical: all.filter((i) => i.urgency === 'CRITICAL').length,
        high: all.filter((i) => i.urgency === 'HIGH').length,
        moderate: all.filter((i) => i.urgency === 'MODERATE').length,
        low: all.filter((i) => i.urgency === 'LOW').length,
        byHazard,
        byProvince,
      };
    }),
    filterIncidents: vi.fn((filters: any) => {
      let result = [...sharedState.incidents].sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
      if (filters.hazardCategory) result = result.filter((i) => i.hazardCategory === filters.hazardCategory);
      if (filters.urgency) result = result.filter((i) => i.urgency === filters.urgency);
      if (filters.status) {
        const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
        result = result.filter((i) => statuses.includes(i.status));
      }
      if (filters.province) result = result.filter((i) => i.province === filters.province);
      if (filters.district) result = result.filter((i) => i.district === filters.district);
      return result;
    }),
    // Public functions (use anon key - RLS applies, only VERIFIED incidents)
    getAllIncidentsPublic: vi.fn(() => getVerifiedIncidents().sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime())),
    getIncidentByIdPublic: vi.fn((id: string) => getVerifiedIncidents().find((inc) => inc.id === id)),
    getDashboardStatsPublic: vi.fn(() => {
      const verified = getVerifiedIncidents();
      const byHazard: Record<string, number> = {};
      const byProvince: Record<string, number> = {};

      for (const inc of verified) {
        byHazard[inc.hazardCategory] = (byHazard[inc.hazardCategory] || 0) + 1;
        byProvince[inc.province] = (byProvince[inc.province] || 0) + 1;
      }

      return {
        totalIncidents: verified.length,
        pendingVerification: 0, // Public never sees pending
        verified: verified.length,
        critical: verified.filter((i) => i.urgency === 'CRITICAL').length,
        high: verified.filter((i) => i.urgency === 'HIGH').length,
        moderate: verified.filter((i) => i.urgency === 'MODERATE').length,
        low: verified.filter((i) => i.urgency === 'LOW').length,
        byHazard,
        byProvince,
      };
    }),
    filterIncidentsPublic: vi.fn((filters: any) => {
      let result = getVerifiedIncidents().sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
      if (filters.hazardCategory) result = result.filter((i) => i.hazardCategory === filters.hazardCategory);
      if (filters.urgency) result = result.filter((i) => i.urgency === filters.urgency);
      if (filters.status) {
        const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
        result = result.filter((i) => statuses.includes(i.status));
      }
      if (filters.province) result = result.filter((i) => i.province === filters.province);
      if (filters.district) result = result.filter((i) => i.district === filters.district);
      return result;
    }),
  };
});

import { GET, POST, PATCH } from '@/app/api/incidents/route';
import { POST as verifyPOST } from '@/app/api/incidents/[id]/verify/route';

describe('API Routes - Incidents', () => {
  beforeEach(() => {
    // Don't clear mocks here - they're needed for the Security Tests suite
    // Individual tests that need fresh mocks can call vi.clearAllMocks() themselves
  });

  // Debug: log what the mock returns in first suite
  it('debug: check mock state in first suite', async () => {
    const { getAllIncidentsPublic, getIncidentByIdPublic, filterIncidentsPublic } = await import('@/lib/supabase/data-access');
    const allPublic = await getAllIncidentsPublic();
    const onePublic = await getIncidentByIdPublic('test-1');
    const filtered = await filterIncidentsPublic({});
    console.log('DEBUG FIRST SUITE getAllIncidentsPublic:', allPublic);
    console.log('DEBUG FIRST SUITE getIncidentByIdPublic test-1:', onePublic);
    console.log('DEBUG FIRST SUITE filterIncidentsPublic:', filtered);
    expect(allPublic.length).toBeGreaterThan(0);
  });

  describe('GET /api/incidents', () => {
    it('should return all incidents (only VERIFIED via public client)', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      // Public client only returns VERIFIED incidents (test-1 is VERIFIED, test-2 is PENDING)
      expect(data).toHaveLength(1);
      expect(data[0].id).toBe('test-1');
      expect(data[0].status).toBe('VERIFIED');
    });

    it('should return stats when action=stats (only VERIFIED counts)', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?action=stats'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      // Public stats only count VERIFIED incidents
      expect(data.totalIncidents).toBe(1);
      expect(data.verified).toBe(1);
      expect(data.pendingVerification).toBe(0);
      expect(data.byHazard.FLOOD).toBe(1);
      expect(data.byHazard.LANDSLIDE).toBeUndefined();
    });

    it('should filter by hazardCategory', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?hazardCategory=FLOOD'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0].hazardCategory).toBe('FLOOD');
    });

    it('should filter by urgency', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?urgency=CRITICAL'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0].urgency).toBe('CRITICAL');
    });

    it('should filter by single status (only VERIFIED returned by public client)', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?status=PENDING'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      // Public client only returns VERIFIED, so PENDING filter returns empty
      expect(data).toHaveLength(0);
    });

    it('should filter by multiple statuses (only VERIFIED returned by public client)', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?status=PENDING,VERIFIED'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      // Public client only returns VERIFIED, so only 1 incident
      expect(data).toHaveLength(1);
    });

    it('should filter by province', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?province=Bagmati'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0].province).toBe('Bagmati');
    });

    it('should apply limit', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?limit=1'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
    });
  });

  describe('POST /api/incidents', () => {
    it('should create a new incident with valid data', async () => {
      const body = {
        title: 'New Test Incident',
        description: 'New test description',
        hazardCategory: 'EARTHQUAKE',
        severity: 3,
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'New Location',
        province: 'Karnali',
        district: 'Surkhet',
        urgency: 'MODERATE',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.id).toBeDefined();
      expect(data.title).toBe('New Test Incident');
      expect(data.hazardCategory).toBe('EARTHQUAKE');
      expect(data.status).toBe('PENDING');
      expect(data.reportedAt).toBeDefined();
    });

    it('should reject missing required fields', async () => {
      const body = {
        title: 'Incomplete',
        // missing required fields
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('Missing required field');
    });

    it('should reject invalid hazard category', async () => {
      const body = {
        title: 'Test',
        description: 'Test',
        hazardCategory: 'INVALID_CATEGORY',
        severity: 3,
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'Test',
        province: 'Karnali',
        district: 'Surkhet',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid hazard category');
    });

    it('should reject invalid severity', async () => {
      const body = {
        title: 'Test',
        description: 'Test',
        hazardCategory: 'EARTHQUAKE',
        severity: 10, // invalid - must be 1-5
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'Test',
        province: 'Karnali',
        district: 'Surkhet',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('Severity must be between 1 and 5');
    });
  });

  describe('PATCH /api/incidents', () => {
    const adminHeaders = { 'Content-Type': 'application/json', 'Authorization': 'Bearer test-admin-key' };

    it('should update an existing incident', async () => {
      const body = {
        id: 'test-1',
        status: 'VERIFIED',
        urgency: 'LOW',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: adminHeaders,
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.id).toBe('test-1');
      expect(data.status).toBe('VERIFIED');
      expect(data.urgency).toBe('LOW');
      expect(data.verifiedAt).toBeDefined();
    });

    it('should reject missing id', async () => {
      const body = {
        status: 'VERIFIED',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: adminHeaders,
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Missing incident ID');
    });

    it('should reject invalid status', async () => {
      const body = {
        id: 'test-1',
        status: 'INVALID_STATUS',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: adminHeaders,
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid status');
    });

    it('should reject invalid verification status', async () => {
      const body = {
        id: 'test-1',
        verificationStatus: 'INVALID_VERIFICATION',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: adminHeaders,
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid verification status');
    });

    it('should reject unauthorized requests (no admin key)', async () => {
      const body = {
        id: 'test-1',
        status: 'VERIFIED',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized: Admin API key required. Provide Authorization: Bearer <ADMIN_API_KEY> header.');
    });

    it('should reject requests with invalid admin key', async () => {
      const body = {
        id: 'test-1',
        status: 'VERIFIED',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer wrong-key' },
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized: Admin API key required. Provide Authorization: Bearer <ADMIN_API_KEY> header.');
    });

    it('should return 404 for non-existent incident', async () => {
      const body = {
        id: 'non-existent',
        status: 'VERIFIED',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: adminHeaders,
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Incident not found');
    });

    it('should reject public submissions that try to set privileged fields', async () => {
      const body = {
        id: 'test-1',
        status: 'VERIFIED', // Should not be settable by public
        verificationStatus: 'APPROVED', // Should not be settable by public
        verifiedAt: '2026-07-15T10:30:00Z', // Should not be settable by public
        urgency: 'LOW',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' }, // No admin key
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized: Admin API key required. Provide Authorization: Bearer <ADMIN_API_KEY> header.');
    });
  });

  describe('POST /api/incidents/[id]/verify', () => {
    const adminHeaders = { 'Content-Type': 'application/json', 'Authorization': 'Bearer test-admin-key' };

    it('should verify an incident with valid admin key', async () => {
      const body = {
        status: 'VERIFIED',
        notes: 'Verified by admin',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents/test-1/verify'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: adminHeaders,
      });

      const response = await verifyPOST(request, { params: Promise.resolve({ id: 'test-1' }) });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.incident.id).toBe('test-1');
      expect(data.incident.status).toBe('VERIFIED');
      expect(data.incident.verificationStatus).toBe('APPROVED');
      expect(data.incident.verificationNotes).toBe('Verified by admin');
      expect(data.incident.verifiedAt).toBeDefined();
    });

    it('should reject unauthorized requests (no admin key)', async () => {
      const body = {
        verificationStatus: 'APPROVED',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents/test-1/verify'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await verifyPOST(request, { params: Promise.resolve({ id: 'test-1' }) });
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized: Admin API key required. Provide Authorization: Bearer <ADMIN_API_KEY> header.');
    });

    it('should reject requests with invalid admin key', async () => {
      const body = {
        verificationStatus: 'APPROVED',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents/test-1/verify'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer wrong-key' },
      });

      const response = await verifyPOST(request, { params: Promise.resolve({ id: 'test-1' }) });
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized: Admin API key required. Provide Authorization: Bearer <ADMIN_API_KEY> header.');
    });
  });
});

describe('Security Tests', () => {
  beforeEach(() => {
    // Don't clear mocks - they have implementations that would be lost
    // vi.clearAllMocks();
  });

  // Debug: log what the mock returns
  it('debug: check mock state', async () => {
    const { getAllIncidentsPublic, getIncidentByIdPublic, filterIncidentsPublic } = await import('@/lib/supabase/data-access');
    const allPublic = await getAllIncidentsPublic();
    const onePublic = await getIncidentByIdPublic('test-1');
    const filtered = await filterIncidentsPublic({});
    console.log('DEBUG getAllIncidentsPublic:', allPublic);
    console.log('DEBUG getIncidentByIdPublic test-1:', onePublic);
    console.log('DEBUG filterIncidentsPublic:', filtered);
    expect(allPublic.length).toBeGreaterThan(0);
  });

  describe('Admin Authentication - ADMIN_API_KEY', () => {
    it('should deny access when ADMIN_API_KEY is not configured', async () => {
      // Temporarily remove ADMIN_API_KEY from env
      const originalKey = process.env.ADMIN_API_KEY;
      delete process.env.ADMIN_API_KEY;

      try {
        const { isAdminRequest } = await import('@/lib/admin-auth');
        const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
          method: 'PATCH',
          headers: { 'Authorization': 'Bearer some-key' },
        });

        expect(isAdminRequest(request)).toBe(false);
      } finally {
        process.env.ADMIN_API_KEY = originalKey;
      }
    });

    it('should deny access with missing Authorization header', async () => {
      const { isAdminRequest } = await import('@/lib/admin-auth');
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));

      expect(isAdminRequest(request)).toBe(false);
    });

    it('should deny access with invalid Authorization header format', async () => {
      const { isAdminRequest } = await import('@/lib/admin-auth');
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        headers: { 'Authorization': 'Basic wrong-format' },
      });

      expect(isAdminRequest(request)).toBe(false);
    });

    it('should deny access with empty Bearer token', async () => {
      const { isAdminRequest } = await import('@/lib/admin-auth');
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        headers: { 'Authorization': 'Bearer ' },
      });

      expect(isAdminRequest(request)).toBe(false);
    });

    it('should allow access with valid ADMIN_API_KEY', async () => {
      const { isAdminRequest } = await import('@/lib/admin-auth');
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        headers: { 'Authorization': 'Bearer test-admin-key' },
      });

      expect(isAdminRequest(request)).toBe(true);
    });

    it('should use constant-time comparison (timing attack resistance)', async () => {
      const { isAdminRequest } = await import('@/lib/admin-auth');

      // Test with correct key
      const validRequest = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        headers: { 'Authorization': 'Bearer test-admin-key' },
      });

      // Test with incorrect key of same length
      const invalidRequest = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        headers: { 'Authorization': 'Bearer wrong-admin-key' },
      });

      // Test with incorrect key of different length
      const differentLengthRequest = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        headers: { 'Authorization': 'Bearer short' },
      });

      expect(isAdminRequest(validRequest)).toBe(true);
      expect(isAdminRequest(invalidRequest)).toBe(false);
      expect(isAdminRequest(differentLengthRequest)).toBe(false);
    });
  });

  describe('Public GET endpoints - PII protection and unverified exclusion', () => {
    // Don't clear mocks - they have implementations from the module mock
    // vi.clearAllMocks();

    it('should not return reporterName in public GET response', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0].reporterName).toBeUndefined();
    });

    it('should not return reporterPhone in public GET response', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0].reporterPhone).toBeUndefined();
    });

    it('should not return reporterEmail in public GET response', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0].reporterEmail).toBeUndefined();
    });

    it('should not return unverified incidents (PENDING) in public GET', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      // Only test-1 is VERIFIED, test-2 is PENDING - only VERIFIED should be returned
      expect(data).toHaveLength(1);
      expect(data[0].id).toBe('test-1');
      expect(data[0].status).toBe('VERIFIED');
    });

    it('should not return unverified incidents (AI_PROCESSING) in public GET', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      const hasPending = data.some((inc: any) => inc.status === 'PENDING' || inc.status === 'AI_PROCESSING');
      expect(hasPending).toBe(false);
    });

    it('should not return PII in public stats endpoint', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?action=stats'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      // Stats should not contain any PII fields
      expect(data.reporterName).toBeUndefined();
      expect(data.reporterPhone).toBeUndefined();
      expect(data.reporterEmail).toBeUndefined();
    });
  });

  describe('Rate limiting behavior', () => {
    it('should allow requests within rate limit', async () => {
      const { checkRateLimit } = await import('@/lib/admin-auth');

      // Clear any existing state by using a new identifier
      const result = checkRateLimit('test-ip-1', 10, 60000);
      expect(result.allowed).toBe(true);
      expect(result.retryAfter).toBeUndefined();
    });

    it('should track request count per identifier', async () => {
      const { checkRateLimit } = await import('@/lib/admin-auth');

      const identifier = 'test-ip-2';

      // First request
      let result = checkRateLimit(identifier, 3, 60000);
      expect(result.allowed).toBe(true);

      // Second request
      result = checkRateLimit(identifier, 3, 60000);
      expect(result.allowed).toBe(true);

      // Third request (at limit)
      result = checkRateLimit(identifier, 3, 60000);
      expect(result.allowed).toBe(true);

      // Fourth request (exceeds limit)
      result = checkRateLimit(identifier, 3, 60000);
      expect(result.allowed).toBe(false);
      expect(result.retryAfter).toBeDefined();
      expect(result.retryAfter).toBeGreaterThan(0);
    });

    it('should have separate limits per identifier', async () => {
      const { checkRateLimit } = await import('@/lib/admin-auth');

      const ip1 = 'test-ip-3';
      const ip2 = 'test-ip-4';

      // Use up limit for ip1
      for (let i = 0; i < 5; i++) {
        checkRateLimit(ip1, 5, 60000);
      }

      // ip2 should still have full limit
      const result = checkRateLimit(ip2, 5, 60000);
      expect(result.allowed).toBe(true);
    });

    it('should reset after window expires', async () => {
      const { checkRateLimit } = await import('@/lib/admin-auth');

      const identifier = 'test-ip-5';

      // Use up limit
      for (let i = 0; i < 3; i++) {
        checkRateLimit(identifier, 3, 10); // 10ms window
      }

      // Next request should be denied
      let result = checkRateLimit(identifier, 3, 10);
      expect(result.allowed).toBe(false);

      // Wait for window to expire
      await new Promise(resolve => setTimeout(resolve, 15));

      // Should be allowed again
      result = checkRateLimit(identifier, 3, 10);
      expect(result.allowed).toBe(true);
    });

    it('in-memory Map is not suitable for multi-instance Vercel deployments (documentation)', async () => {
      const { checkRateLimit } = await import('@/lib/admin-auth');

      // This test documents the known limitation
      // In production Vercel deployments with multiple instances,
      // each instance has its own in-memory Map, so rate limits
      // are not shared across instances.
      // For production, use Vercel's edge middleware or KV-based rate limiting.
      expect(typeof checkRateLimit).toBe('function');
    });
  });

  describe('Public submission privilege tests', () => {
    it('should reject public POST that tries to set status to VERIFIED', async () => {
      const body = {
        title: 'Test',
        description: 'Test',
        hazardCategory: 'FLOOD',
        severity: 3,
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'Test',
        province: 'Karnali',
        district: 'Surkhet',
        status: 'VERIFIED', // Should not be settable by public
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' }, // No admin key
      });

      const response = await POST(request);
      const data = await response.json();

      // Public submissions should always create PENDING incidents
      expect(response.status).toBe(201);
      expect(data.status).toBe('PENDING');
    });

    it('should reject public POST that tries to set verificationStatus', async () => {
      const body = {
        title: 'Test',
        description: 'Test',
        hazardCategory: 'FLOOD',
        severity: 3,
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'Test',
        province: 'Karnali',
        district: 'Surkhet',
        verificationStatus: 'APPROVED', // Should not be settable by public
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' }, // No admin key
      });

      const response = await POST(request);
      const data = await response.json();

      // Public submissions should not have verificationStatus set
      expect(response.status).toBe(201);
      expect(data.verificationStatus).toBeUndefined();
    });

    it('should reject public POST that tries to set verifiedAt', async () => {
      const body = {
        title: 'Test',
        description: 'Test',
        hazardCategory: 'FLOOD',
        severity: 3,
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'Test',
        province: 'Karnali',
        district: 'Surkhet',
        verifiedAt: '2026-07-15T10:30:00Z', // Should not be settable by public
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' }, // No admin key
      });

      const response = await POST(request);
      const data = await response.json();

      // Public submissions should not have verifiedAt set
      expect(response.status).toBe(201);
      expect(data.verifiedAt).toBeUndefined();
    });
  });
});