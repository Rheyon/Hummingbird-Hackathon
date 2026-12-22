import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock environment variables
vi.stubGlobal('process', {
  ...process,
  env: {
    ...process.env,
    FREE_LLM_API_URL: 'http://127.0.0.1:31415/v1/chat/completions',
    FREE_LLM_API_KEY: 'test-key',
    ANTHROPIC_AUTH_TOKEN: 'test-token',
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