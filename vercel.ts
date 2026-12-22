import { routes, deploymentEnv, type VercelConfig } from '@vercel/config/v1';

export const config: VercelConfig = {
  buildCommand: 'pnpm run build',
  devCommand: 'pnpm run dev',
  framework: 'nextjs',
  installCommand: 'pnpm install',
  regions: ['sin1'],
  functions: {
    'src/app/api/**/*.ts': {
      maxDuration: 30,
    },
  },
  headers: [
    routes.header('/api/(.*)', [
      { key: 'Access-Control-Allow-Origin', value: '*' },
      { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PATCH, OPTIONS' },
      { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
    ]),
  ],
  env: {
    // Core Supabase (required for data persistence)
    NEXT_PUBLIC_SUPABASE_URL: deploymentEnv('NEXT_PUBLIC_SUPABASE_URL'),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: deploymentEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
    SUPABASE_SERVICE_ROLE_KEY: deploymentEnv('SUPABASE_SERVICE_ROLE_KEY'),

    // LLM API (optional - AI features fall back to templates if not available)
    FREE_LLM_API_URL: deploymentEnv('FREE_LLM_API_URL'),
    FREE_LLM_API_KEY: deploymentEnv('FREE_LLM_API_KEY'),
    FREE_LLM_API_MODEL: deploymentEnv('FREE_LLM_API_MODEL'),
    FREE_LLM_API_ENABLED: deploymentEnv('FREE_LLM_API_ENABLED'),

    // MapTiler (required for vector map tiles with Nepali language support)
    NEXT_PUBLIC_MAPTILER_API_KEY: deploymentEnv('NEXT_PUBLIC_MAPTILER_API_KEY'),

    // Discord Notifications (optional)
    OPENCLAW_WEBHOOK_URL: deploymentEnv('OPENCLAW_WEBHOOK_URL'),
    OPENCLAW_TEST_MODE: deploymentEnv('OPENCLAW_TEST_MODE'),

    // Feature flags
    NEXT_PUBLIC_VERCEL_ENV: deploymentEnv('NEXT_PUBLIC_VERCEL_ENV'),
  },
};