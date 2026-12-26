/**
 * Minimal in-memory, per-IP rate limiter.
 *
 * In-memory means it resets on restart and is per-process (not shared across
 * instances) – fine as a brake on coupon guessing, order-number probing and
 * checkout abuse. Swap for a Redis-backed limiter if you ever run >1 instance.
 */
import type { NextFunction, Request, Response } from 'express';

interface Bucket { count: number; resetAt: number }
const buckets = new Map<string, Bucket>();

setInterval(() => {
  const now = Date.now();
  for (const [key, b] of buckets) if (now > b.resetAt) buckets.delete(key);
}, 60_000).unref();

/** Best-effort visitor IP (same precedence the contact form uses). */
export function getClientIp(req: Request): string {
  const cf = req.headers['cf-connecting-ip'];
  if (typeof cf === 'string' && cf.trim()) return cf.trim();
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) return xff.split(',')[0]?.trim() ?? '';
  return req.socket?.remoteAddress ?? req.ip ?? 'unknown';
}

/** Returns true when the caller has exceeded `max` hits in `windowMs`. */
export function isRateLimited(bucket: string, key: string, max: number, windowMs: number): boolean {
  const id = `${bucket}:${key}`;
  const now = Date.now();
  const b = buckets.get(id);
  if (!b || now > b.resetAt) {
    buckets.set(id, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (b.count >= max) return true;
  b.count++;
  return false;
}

export function rateLimit(bucket: string, max: number, windowMs = 60_000) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (isRateLimited(bucket, getClientIp(req), max, windowMs)) {
      res.set('Retry-After', String(Math.ceil(windowMs / 1000)));
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    next();
  };
}
