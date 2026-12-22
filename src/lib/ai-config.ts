/**
 * AI Configuration for JEEVAN
 * Determines whether to use FreeLLMAPI (local development) or fallbacks (production/Vercel)
 */

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_VERCEL_ENV === 'development';
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_VERCEL_ENV === 'production';
}

export function isPreview(): boolean {
  return process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview';
}

/**
 * Checks if FreeLLMAPI should be used
 * Only enabled in local development environment
 * Disabled in production (Vercel) and preview deployments
 */
export function shouldUseFreeLLMAPI(): boolean {
  // Explicit override via env var
  if (process.env.FREE_LLM_API_ENABLED === 'true') {
    return true;
  }
  if (process.env.FREE_LLM_API_ENABLED === 'false') {
    return false;
  }

  // Default: only in development
  return isDevelopment();
}

/**
 * Gets the FreeLLMAPI configuration
 * Returns null if FreeLLMAPI should not be used
 */
export function getFreeLLMConfig(): { url: string; key: string; model: string } | null {
  if (!shouldUseFreeLLMAPI()) {
    return null;
  }

  const url = process.env.FREE_LLM_API_URL || 'http://127.0.0.1:31415/v1/chat/completions';
  const key = process.env.FREE_LLM_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN;
  const model = process.env.FREE_LLM_API_MODEL || 'auto';

  if (!key) {
    console.warn('FreeLLMAPI key not configured, falling back to local methods');
    return null;
  }

  return { url, key, model };
}