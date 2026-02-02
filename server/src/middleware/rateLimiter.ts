import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';
import { createLogger } from '../utils/logger';

const logger = createLogger('rate-limiter');

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store (use Redis in production for distributed systems)
const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}, 60000); // Clean every minute

function getClientIdentifier(req: Request): string {
  // Use user ID if authenticated, otherwise use IP
  const userId = (req as any).user?.userId;
  if (userId) {
    return `user:${userId}`;
  }
  
  const forwarded = req.headers['x-forwarded-for'];
  const ip = forwarded 
    ? (Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0])
    : req.ip || req.socket.remoteAddress || 'unknown';
  
  return `ip:${ip}`;
}

export function rateLimiter(
  windowMs: number = config.RATE_LIMIT_WINDOW_MS,
  maxRequests: number = config.RATE_LIMIT_MAX_REQUESTS
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const clientId = getClientIdentifier(req);
    const now = Date.now();
    
    let entry = rateLimitStore.get(clientId);
    
    if (!entry || entry.resetTime < now) {
      // Create new entry or reset expired one
      entry = {
        count: 1,
        resetTime: now + windowMs,
      };
      rateLimitStore.set(clientId, entry);
    } else {
      entry.count++;
    }
    
    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - entry.count));
    res.setHeader('X-RateLimit-Reset', Math.ceil(entry.resetTime / 1000));
    
    if (entry.count > maxRequests) {
      logger.warn('Rate limit exceeded', { clientId, count: entry.count });
      
      res.status(429).json({
        error: 'Too many requests',
        retryAfter: Math.ceil((entry.resetTime - now) / 1000),
      });
      return;
    }
    
    next();
  };
}

// Stricter rate limiter for auth endpoints
export const authRateLimiter = rateLimiter(
  15 * 60 * 1000, // 15 minutes
  10 // 10 attempts
);

// Stricter rate limiter for search
export const searchRateLimiter = rateLimiter(
  60 * 1000, // 1 minute
  30 // 30 searches per minute
);

export default rateLimiter;
