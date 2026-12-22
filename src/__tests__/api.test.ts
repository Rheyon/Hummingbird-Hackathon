import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

// Mock the data module
vi.mock('@/lib/data', () => {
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

  let incidents = [...mockIncidents];

  return {
    getAllIncidents: vi.fn(() => [...incidents].sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime())),
    getIncidentById: vi.fn((id: string) => incidents.find((inc) => inc.id === id)),
    createIncident: vi.fn((incident: any) => {
      const newIncident = {
        ...incident,
        id: `inc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        reportedAt: new Date().toISOString(),
        status: incident.status || 'PENDING',
      };
      incidents.unshift(newIncident);
      return newIncident;
    }),
    updateIncident: vi.fn((id: string, updates: any) => {
      const index = incidents.findIndex((inc) => inc.id === id);
      if (index === -1) return null;
      incidents[index] = { ...incidents[index], ...updates, updatedAt: new Date().toISOString() };
      return incidents[index];
    }),
    deleteIncident: vi.fn((id: string) => {
      const index = incidents.findIndex((inc) => inc.id === id);
      if (index === -1) return false;
      incidents.splice(index, 1);
      return true;
    }),
    getDashboardStats: vi.fn(() => {
      const all = incidents;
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
      let result = [...incidents].sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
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
    vi.clearAllMocks();
  });

  describe('GET /api/incidents', () => {
    it('should return all incidents', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(2);
      expect(data[0].id).toBe('test-1');
    });

    it('should return stats when action=stats', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?action=stats'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.totalIncidents).toBe(2);
      expect(data.byHazard.FLOOD).toBe(1);
      expect(data.byHazard.LANDSLIDE).toBe(1);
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

    it('should filter by single status', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?status=PENDING'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0].status).toBe('PENDING');
    });

    it('should filter by multiple statuses', async () => {
      const request = new NextRequest(new URL('http://localhost:3000/api/incidents?status=PENDING,VERIFIED'));
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(2);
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
    it('should update an existing incident', async () => {
      const body = {
        id: 'test-1',
        status: 'VERIFIED',
        urgency: 'LOW',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents'), {
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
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
        headers: { 'Content-Type': 'application/json' },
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
        headers: { 'Content-Type': 'application/json' },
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
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await PATCH(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid verification status');
    });
  });
});

describe('API Routes - Verification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/incidents/[id]/verify', () => {
    it('should verify an incident as VERIFIED', async () => {
      const body = {
        status: 'VERIFIED',
        notes: 'Confirmed by authorities',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents/test-1/verify'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await verifyPOST(request, { params: Promise.resolve({ id: 'test-1' }) });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.incident.status).toBe('VERIFIED');
      expect(data.incident.verificationStatus).toBe('APPROVED');
      expect(data.incident.verificationNotes).toBe('Confirmed by authorities');
      expect(data.incident.verifiedAt).toBeDefined();
    });

    it('should reject an incident as REJECTED', async () => {
      const body = {
        status: 'REJECTED',
        notes: 'False report',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents/test-1/verify'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await verifyPOST(request, { params: Promise.resolve({ id: 'test-1' }) });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.incident.status).toBe('REJECTED');
      expect(data.incident.verificationStatus).toBe('REJECTED');
    });

    it('should return 404 for non-existent incident', async () => {
      const body = {
        status: 'VERIFIED',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents/non-existent/verify'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await verifyPOST(request, { params: Promise.resolve({ id: 'non-existent' }) });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Incident not found');
    });

    it('should reject invalid status', async () => {
      const body = {
        status: 'INVALID',
      };

      const request = new NextRequest(new URL('http://localhost:3000/api/incidents/test-1/verify'), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await verifyPOST(request, { params: Promise.resolve({ id: 'test-1' }) });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });
  });
});