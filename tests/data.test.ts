import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Incident, HazardCategory, IncidentStatus, UrgencyLevel } from '@/types';

// Mock fs module
vi.mock('fs', () => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn(),
  writeFileSync: vi.fn(),
  mkdirSync: vi.fn(),
  default: {
    existsSync: vi.fn(),
    readFileSync: vi.fn(),
    writeFileSync: vi.fn(),
    mkdirSync: vi.fn(),
  },
}));

// Mock path module
vi.mock('path', () => ({
  join: (...args: string[]) => args.join('/'),
  resolve: (...args: string[]) => args.join('/'),
  cwd: () => '/mock/cwd',
  default: {
    join: (...args: string[]) => args.join('/'),
    resolve: (...args: string[]) => args.join('/'),
    cwd: () => '/mock/cwd',
  },
}));

import fs from 'fs';

// Use vi.mocked to get typed mocks
const mockFsModule = vi.mocked(fs);

describe('Data Layer - Incident Persistence', () => {
  const mockIncidents: Incident[] = [
    {
      id: 'test-1',
      title: 'Test Flood',
      description: 'Heavy flooding in test area',
      hazardCategory: 'FLOOD',
      severity: 4,
      status: 'VERIFIED' as IncidentStatus,
      urgency: 'CRITICAL' as UrgencyLevel,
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
        classification: {
          hazardCategory: 'FLOOD',
          confidence: 0.95,
          reasoning: 'Test reasoning',
          alternativeCategories: [],
          severityEstimate: 4,
          keywords: ['flood', 'water'],
        },
        extraction: {
          casualties: { deaths: 0, injured: 0, missing: 0 },
          affected: { families: 10, individuals: 50, households: 10 },
          infrastructure: {
            housesDestroyed: 0,
            housesDamaged: 5,
            roadsAffected: [],
            bridgesAffected: [],
            schoolsAffected: 0,
            healthFacilitiesAffected: 0,
          },
          locationDetails: {
            specificLocation: 'Test',
            coordinates: { lat: 27.7, lng: 85.3 },
          },
          responseActions: [],
          needs: [],
          language: 'en',
        },
        summary: {
          summaryEn: 'Test summary',
          summaryNe: 'परीक्षण सारांश',
          keyPoints: [],
          urgencyIndicators: [],
        },
        triage: {
          priority: 'CRITICAL',
          recommendedActions: [],
          riskFactors: [],
          confidence: 0.9,
          requiresHumanReview: true,
          reviewReason: 'Test',
        },
      },
      aiProcessedAt: '2026-07-15T07:20:00Z',
    },
    {
      id: 'test-2',
      title: 'Test Landslide',
      description: 'Landslide blocking road',
      hazardCategory: 'LANDSLIDE',
      severity: 3,
      status: 'PENDING' as IncidentStatus,
      urgency: 'HIGH' as UrgencyLevel,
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
        classification: {
          hazardCategory: 'LANDSLIDE',
          confidence: 0.98,
          reasoning: 'Test reasoning',
          alternativeCategories: [],
          severityEstimate: 3,
          keywords: ['landslide', 'road'],
        },
        extraction: {
          casualties: { deaths: 0, injured: 0, missing: 0 },
          affected: { families: 0, individuals: 100, households: 0 },
          infrastructure: {
            housesDestroyed: 0,
            housesDamaged: 0,
            roadsAffected: ['Highway'],
            bridgesAffected: [],
            schoolsAffected: 0,
            healthFacilitiesAffected: 0,
          },
          locationDetails: {
            specificLocation: 'Test',
            coordinates: { lat: 27.8, lng: 84.5 },
          },
          responseActions: [],
          needs: [],
          language: 'en',
        },
        summary: {
          summaryEn: 'Test summary 2',
          summaryNe: 'परीक्षण सारांश २',
          keyPoints: [],
          urgencyIndicators: [],
        },
        triage: {
          priority: 'HIGH',
          recommendedActions: [],
          riskFactors: [],
          confidence: 0.95,
          requiresHumanReview: true,
          reviewReason: 'Test',
        },
      },
      aiProcessedAt: '2026-07-14T14:50:00Z',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  describe('getAllIncidents', () => {
    it('should return incidents from file when file exists', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      // Re-import to get fresh module
      const { getAllIncidents } = await import('@/lib/data');
      const incidents = getAllIncidents();

      expect(incidents).toHaveLength(2);
      expect(incidents[0].id).toBe('test-1');
    });

    it('should return demo data when file does not exist', async () => {
      mockFsModule.existsSync.mockReturnValue(false);

      const { getAllIncidents } = await import('@/lib/data');
      const incidents = getAllIncidents();

      // Should return demo incidents (at least 6 from the data.ts file)
      expect(incidents.length).toBeGreaterThanOrEqual(6);
      expect(incidents[0]).toHaveProperty('id');
      expect(incidents[0]).toHaveProperty('title');
      expect(incidents[0]).toHaveProperty('hazardCategory');
    });
  });

  describe('getIncidentById', () => {
    it('should return incident by id', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { getIncidentById } = await import('@/lib/data');
      const incident = getIncidentById('test-1');

      expect(incident).toBeDefined();
      expect(incident?.id).toBe('test-1');
      expect(incident?.title).toBe('Test Flood');
    });

    it('should return undefined for non-existent id', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { getIncidentById } = await import('@/lib/data');
      const incident = getIncidentById('non-existent');

      expect(incident).toBeUndefined();
    });
  });

  describe('createIncident', () => {
    it('should create a new incident with generated id and timestamp', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { createIncident } = await import('@/lib/data');
      const newIncident = createIncident({
        title: 'New Incident',
        description: 'New description',
        hazardCategory: 'EARTHQUAKE',
        severity: 3,
        urgency: 'MODERATE',
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'New Location',
        province: 'Karnali',
        district: 'Surkhet',
        localLevel: 'Test Local',
        reporterName: 'Test Reporter',
        occurredAt: new Date().toISOString(),
      });

      expect(newIncident).toBeDefined();
      expect(newIncident.id).toMatch(/^inc-\d+-[a-z0-9]+$/);
      expect(newIncident.reportedAt).toBeDefined();
      expect(newIncident.status).toBe('PENDING');
      expect(newIncident.title).toBe('New Incident');
      expect(newIncident.hazardCategory).toBe('EARTHQUAKE');
    });

    it('should persist new incident to file', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { createIncident } = await import('@/lib/data');
      createIncident({
        title: 'New Incident',
        description: 'New description',
        hazardCategory: 'EARTHQUAKE',
        severity: 3,
        urgency: 'MODERATE',
        latitude: 28.0,
        longitude: 83.0,
        locationName: 'New Location',
        province: 'Karnali',
        district: 'Surkhet',
        localLevel: 'Test Local',
        reporterName: 'Test Reporter',
        occurredAt: new Date().toISOString(),
      });

      expect(mockFsModule.writeFileSync).toHaveBeenCalled();
      const writtenData = mockFsModule.writeFileSync.mock.calls[0][1] as string;
      const incidents = JSON.parse(writtenData);
      expect(incidents.length).toBe(3);
    });
  });

  describe('updateIncident', () => {
    it('should update an existing incident', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { updateIncident } = await import('@/lib/data');
      const updated = updateIncident('test-1', { status: 'VERIFIED', urgency: 'LOW' });

      expect(updated).toBeDefined();
      expect(updated?.status).toBe('VERIFIED');
      expect(updated?.urgency).toBe('LOW');
      expect(updated?.updatedAt).toBeDefined();
    });

    it('should return null for non-existent incident', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { updateIncident } = await import('@/lib/data');
      const updated = updateIncident('non-existent', { status: 'VERIFIED' });

      expect(updated).toBeNull();
    });

    it('should persist updates to file', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { updateIncident } = await import('@/lib/data');
      updateIncident('test-1', { status: 'VERIFIED' });

      expect(mockFsModule.writeFileSync).toHaveBeenCalled();
      const writtenData = mockFsModule.writeFileSync.mock.calls[0][1] as string;
      const incidents = JSON.parse(writtenData);
      expect(incidents[0].status).toBe('VERIFIED');
    });
  });

  describe('deleteIncident', () => {
    it('should delete an existing incident', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { deleteIncident } = await import('@/lib/data');
      const result = deleteIncident('test-1');

      expect(result).toBe(true);
    });

    it('should return false for non-existent incident', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { deleteIncident } = await import('@/lib/data');
      const result = deleteIncident('non-existent');

      expect(result).toBe(false);
    });

    it('should persist deletion to file', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { deleteIncident } = await import('@/lib/data');
      deleteIncident('test-1');

      expect(mockFsModule.writeFileSync).toHaveBeenCalled();
      const writtenData = mockFsModule.writeFileSync.mock.calls[0][1] as string;
      const incidents = JSON.parse(writtenData);
      expect(incidents.length).toBe(1);
      expect(incidents[0].id).toBe('test-2');
    });
  });

  describe('filterIncidents', () => {
    beforeEach(async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));
    });

    it('should filter by hazardCategory', async () => {
      const { filterIncidents } = await import('@/lib/data');
      const result = filterIncidents({ hazardCategory: 'FLOOD' });

      expect(result).toHaveLength(1);
      expect(result[0].hazardCategory).toBe('FLOOD');
    });

    it('should filter by urgency', async () => {
      const { filterIncidents } = await import('@/lib/data');
      const result = filterIncidents({ urgency: 'CRITICAL' });

      expect(result).toHaveLength(1);
      expect(result[0].urgency).toBe('CRITICAL');
    });

    it('should filter by single status', async () => {
      const { filterIncidents } = await import('@/lib/data');
      const result = filterIncidents({ status: 'PENDING' });

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('PENDING');
    });

    it('should filter by multiple statuses', async () => {
      const { filterIncidents } = await import('@/lib/data');
      const result = filterIncidents({ status: ['PENDING', 'VERIFIED'] });

      expect(result).toHaveLength(2);
    });

    it('should filter by province', async () => {
      const { filterIncidents } = await import('@/lib/data');
      const result = filterIncidents({ province: 'Bagmati' });

      expect(result).toHaveLength(1);
      expect(result[0].province).toBe('Bagmati');
    });

    it('should combine multiple filters', async () => {
      const { filterIncidents } = await import('@/lib/data');
      const result = filterIncidents({ hazardCategory: 'FLOOD', urgency: 'CRITICAL' });

      expect(result).toHaveLength(1);
    });
  });

  describe('getDashboardStats', () => {
    it('should compute correct statistics', async () => {
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { getDashboardStats } = await import('@/lib/data');
      const stats = getDashboardStats();

      expect(stats.totalIncidents).toBe(2);
      expect(stats.byHazard.FLOOD).toBe(1);
      expect(stats.byHazard.LANDSLIDE).toBe(1);
      expect(stats.byProvince.Bagmati).toBe(1);
      expect(stats.byProvince.Gandaki).toBe(1);
      expect(stats.critical).toBe(1);
      expect(stats.high).toBe(1);
      expect(stats.verified).toBe(1);
      expect(stats.pendingVerification).toBe(1);
    });
  });

  describe('Data persistence across restarts', () => {
    it('should load persisted data on module reinitialization', async () => {
      // Simulate first load
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { getAllIncidents: getAll1 } = await import('@/lib/data');
      const incidents1 = getAll1();
      expect(incidents1).toHaveLength(2);

      // Simulate restart - new module load with persisted data
      vi.resetModules();
      mockFsModule.existsSync.mockReturnValue(true);
      mockFsModule.readFileSync.mockReturnValue(JSON.stringify(mockIncidents));

      const { getAllIncidents: getAll2 } = await import('@/lib/data');
      const incidents2 = getAll2();

      expect(incidents2).toHaveLength(2);
      expect(incidents2[0].id).toBe('test-1');
      expect(incidents2[1].id).toBe('test-2');
    });
  });
});