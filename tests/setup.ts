import '@testing-library/jest-dom';
import { vi, beforeAll, afterAll } from 'vitest';

// Mock environment variables
vi.stubGlobal('process', {
  ...process,
  env: {
    ...process.env,
    FREE_LLM_API_URL: 'http://127.0.0.1:31415/v1/chat/completions',
    FREE_LLM_API_KEY: 'test-key',
    ANTHROPIC_AUTH_TOKEN: 'test-token',
    NEXT_PUBLIC_SUPABASE_URL: 'https://test.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
    ADMIN_API_KEY: 'test-admin-key',
  },
});

// Mock Next.js server components
vi.mock('next/server', () => ({
  NextRequest: class MockNextRequest {
    constructor(public url: string, public init?: RequestInit) {}
    json() { return Promise.resolve(JSON.parse(this.init?.body as string || '{}')); }
    get headers() {
      const h = new Headers(this.init?.headers);
      return h;
    }
  },
  NextResponse: {
    json: (data: any, init?: { status?: number }) => ({
      status: init?.status || 200,
      json: () => Promise.resolve(data),
      ok: (init?.status || 200) < 400,
    }),
  },
}));

// Mock Supabase server client to avoid initialization errors
vi.mock('@/lib/supabase/server', () => {
  // Mock data that simulates database rows (snake_case columns)
  const mockVerifiedIncident = {
    id: 'test-1',
    title: 'Test Verified Incident',
    description: 'A verified incident for testing',
    hazard_category: 'EARTHQUAKE',
    severity: 3,
    status: 'VERIFIED',
    urgency: 'MODERATE',
    latitude: 27.7172,
    longitude: 85.3240,
    location_name: 'Kathmandu',
    province: 'Bagmati',
    district: 'Kathmandu',
    local_level: 'Kathmandu Metropolitan City',
    ward_number: 1,
    image_url: null,
    occurred_at: '2024-01-15T10:00:00Z',
    reported_at: '2024-01-15T10:05:00Z',
    updated_at: '2024-01-15T10:05:00Z',
    verified_at: '2024-01-15T11:00:00Z',
    verification_status: 'APPROVED',
    verification_notes: 'Verified by admin',
    ai_analysis: null,
    ai_processed_at: null,
  };

  const mockPendingIncident = {
    id: 'test-2',
    title: 'Test Pending Incident',
    description: 'A pending incident for testing',
    hazard_category: 'FLOOD',
    severity: 2,
    status: 'PENDING',
    urgency: 'LOW',
    latitude: 28.2096,
    longitude: 83.9856,
    location_name: 'Pokhara',
    province: 'Gandaki',
    district: 'Kaski',
    local_level: 'Pokhara Metropolitan City',
    ward_number: 5,
    image_url: null,
    occurred_at: '2024-01-16T10:00:00Z',
    reported_at: '2024-01-16T10:05:00Z',
    updated_at: '2024-01-16T10:05:00Z',
    verified_at: null,
    verification_status: 'PENDING',
    verification_notes: null,
    ai_analysis: null,
    ai_processed_at: null,
  };

  // RLS simulation: public client only returns VERIFIED incidents
  const publicSelectMock = vi.fn(() => ({
    order: vi.fn(() => Promise.resolve({ data: [mockVerifiedIncident], error: null })),
    eq: vi.fn(() => ({
      single: vi.fn(() => Promise.resolve({ data: mockVerifiedIncident, error: null })),
    })),
    in: vi.fn(() => ({
      order: vi.fn(() => Promise.resolve({ data: [mockVerifiedIncident], error: null })),
    })),
  }));

  // Admin client returns all incidents (including PENDING)
  const adminSelectMock = vi.fn(() => ({
    order: vi.fn(() => Promise.resolve({ data: [mockVerifiedIncident, mockPendingIncident], error: null })),
    eq: vi.fn(() => ({
      single: vi.fn(() => Promise.resolve({ data: mockVerifiedIncident, error: null })),
    })),
    in: vi.fn(() => ({
      order: vi.fn(() => Promise.resolve({ data: [mockVerifiedIncident, mockPendingIncident], error: null })),
    })),
  }));

  // For stats queries (count only)
  const countMock = vi.fn(() => Promise.resolve({ count: 1, error: null }));
  const countAllMock = vi.fn(() => Promise.resolve({ count: 2, error: null }));

  return {
    supabaseAdmin: {
      from: vi.fn((table: string) => {
        if (table === 'incidents') {
          return {
            select: vi.fn((columns?: string) => {
              if (columns === '*' || !columns) {
                return adminSelectMock;
              }
              // For count queries with head: true
              if (columns.includes('count')) {
                return countAllMock;
              }
              return adminSelectMock;
            }),
            insert: vi.fn(() => ({ select: vi.fn(() => ({ single: vi.fn(() => Promise.resolve({ data: mockVerifiedIncident, error: null })) })) })),
            update: vi.fn(() => ({ eq: vi.fn(() => ({ select: vi.fn(() => ({ single: vi.fn(() => Promise.resolve({ data: mockVerifiedIncident, error: null })) })) })) })),
            delete: vi.fn(() => ({ eq: vi.fn(() => Promise.resolve({ error: null })) })),
          };
        }
        return {
          select: vi.fn(() => ({ order: vi.fn(() => Promise.resolve({ data: [], error: null })) })),
          insert: vi.fn(() => ({ select: vi.fn(() => ({ single: vi.fn(() => Promise.resolve({ data: null, error: null })) })) })),
          update: vi.fn(() => ({ eq: vi.fn(() => ({ select: vi.fn(() => ({ single: vi.fn(() => Promise.resolve({ data: null, error: null })) })) })) })),
          delete: vi.fn(() => ({ eq: vi.fn(() => Promise.resolve({ error: null })) })),
        };
      }),
    },
    supabasePublic: {
      from: vi.fn((table: string) => {
        if (table === 'incidents') {
          return {
            select: vi.fn((columns?: string) => {
              if (columns && columns.includes('count')) {
                return countMock;
              }
              return publicSelectMock;
            }),
          };
        }
        return {
          select: vi.fn(() => ({ order: vi.fn(() => Promise.resolve({ data: [], error: null })) })),
        };
      }),
    },
  };
});

// Mock fetch globally
global.fetch = vi.fn();

// Suppress console.error in tests
const originalError = console.error;
beforeAll(() => {
  console.error = vi.fn();
});
afterAll(() => {
  console.error = originalError;
});