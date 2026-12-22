// Server-only Supabase client for JEEVAN
// This file must only be imported in server-side code (API routes, server actions, etc.)

import { createClient, SupabaseClient } from '@supabase/supabase-js';

let _supabaseAdmin: SupabaseClient | null = null;
let _supabasePublic: SupabaseClient | null = null;

// Detect if we're using placeholder credentials (local development)
function isUsingPlaceholderCredentials(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !url || url.includes('placeholder.supabase.co');
}

function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable');
  }
  return url;
}

function getServiceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
  }
  return key;
}

function getAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || getServiceRoleKey();
}

// Create a mock Supabase client that returns empty data for placeholder credentials
function createMockClient(): SupabaseClient {
  const mockQuery = {
    select: () => mockQuery,
    eq: () => mockQuery,
    in: () => mockQuery,
    order: () => mockQuery,
    limit: () => mockQuery,
    single: () => Promise.resolve({ data: null, error: { code: 'PGRST116', message: 'Not found' } }),
    then: (resolve: (value: any) => any) => resolve({ data: [], error: null }),
  };

  return {
    from: () => mockQuery,
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    },
  } as unknown as SupabaseClient;
}

// Lazy initialization of supabaseAdmin client
export function getSupabaseAdmin(): SupabaseClient {
  if (!_supabaseAdmin) {
    if (isUsingPlaceholderCredentials()) {
      _supabaseAdmin = createMockClient();
    } else {
      _supabaseAdmin = createClient(getSupabaseUrl(), getServiceRoleKey(), {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    }
  }
  return _supabaseAdmin;
}

// Lazy initialization of supabasePublic client
export function getSupabasePublic(): SupabaseClient {
  if (!_supabasePublic) {
    if (isUsingPlaceholderCredentials()) {
      _supabasePublic = createMockClient();
    } else {
      _supabasePublic = createClient(getSupabaseUrl(), getAnonKey(), {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    }
  }
  return _supabasePublic;
}

// For backward compatibility - these will throw at runtime if env vars missing
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    return getSupabaseAdmin()[prop as keyof SupabaseClient];
  },
});

export const supabasePublic = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    return getSupabasePublic()[prop as keyof SupabaseClient];
  },
});