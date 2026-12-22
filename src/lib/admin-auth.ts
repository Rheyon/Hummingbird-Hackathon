// Admin Authorization Middleware for JEEVAN
// Provides simple API key-based admin authentication for protected endpoints
import { timingSafeEqual } from 'crypto';

function constantTimeEqual(a: string, b: string): boolean {
  // Convert strings to buffers for timing-safe comparison
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);

  // If lengths differ, still do a constant-time comparison of the longer buffer
  // against a buffer of the same length to avoid early return based on length
  if (bufferA.length !== bufferB.length) {
    // Create a buffer of the same length as the longer one
    const maxLength = Math.max(bufferA.length, bufferB.length);
    const paddedA = Buffer.alloc(maxLength);
    const paddedB = Buffer.alloc(maxLength);
    bufferA.copy(paddedA);
    bufferB.copy(paddedB);
    return timingSafeEqual(paddedA, paddedB);
  }

  return timingSafeEqual(bufferA, bufferB);
}

export function isAdminRequest(request: Request): boolean {
  const adminApiKey = process.env.ADMIN_API_KEY;

  // If no admin key is configured, deny all admin operations
  if (!adminApiKey) {
    console.warn('ADMIN_API_KEY not configured - admin operations disabled');
    return false;
  }

  // Check Authorization header
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }

  const providedKey = authHeader.substring(7); // Remove 'Bearer ' prefix
  return constantTimeEqual(providedKey, adminApiKey);
}

export function requireAdminAuth(request: Request): { authorized: boolean; error?: string } {
  if (!isAdminRequest(request)) {
    return {
      authorized: false,
      error: 'Unauthorized: Admin API key required. Provide Authorization: Bearer <ADMIN_API_KEY> header.'
    };
  }
  return { authorized: true };
}

// Rate limiting for public incident creation
// NOTE: This implementation uses an in-memory Map which is NOT reliable for Vercel multi-instance deployments.
// In production on Vercel (or any horizontally scaled environment), each instance has its own memory,
// so rate limits won't be shared across instances. For production use, replace with a distributed
// rate limiter using Vercel KV (Upstash Redis), Vercel Edge Config, or an external Redis instance.
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(identifier: string, maxRequests: number = 10, windowMs: number = 60000): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });
    return { allowed: true };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, retryAfter: Math.ceil((record.resetTime - now) / 1000) };
  }

  record.count++;
  return { allowed: true };
}

export function getClientIdentifier(request: Request): string {
  // Use IP address as identifier (in production, use proper IP detection with proxy headers)
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() :
             request.headers.get('x-real-ip') ||
             'unknown';
  return ip;
}