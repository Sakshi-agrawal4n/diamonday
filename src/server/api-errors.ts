import type { Response } from 'express';
import { CheckoutError } from '@/server/services/checkout.service';

/**
 * Send an error response without leaking internals.
 *
 * - CheckoutError  → its own message + status (written for customers)
 * - anything else  → generic 500; only the error name/code is logged, never
 *                    the message (it can contain SQL or request content)
 */
export function sendApiError(res: Response, err: unknown, event: string): void {
  if (err instanceof CheckoutError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  const code = (err as { code?: unknown } | null)?.code;
  console.error(event, {
    name: err instanceof Error ? err.name : typeof err,
    ...(typeof code === 'string' ? { code } : {}),
  });
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
}
