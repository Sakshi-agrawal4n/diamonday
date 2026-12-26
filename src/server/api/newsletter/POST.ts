import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { newsletterSubscribers } from '@/server/db/schema';
import { sendApiError } from '@/server/api-errors';

/** Saves a newsletter signup. Re-subscribing an existing email is a no-op success. */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const email = String((req.body ?? {}).email ?? '').trim().toLowerCase();
    if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address' }); return;
    }
    await db!.insert(newsletterSubscribers).values({ email }).onDuplicateKeyUpdate({ set: { email } });
    res.json({ subscribed: true });
  } catch (err) {
    sendApiError(res, err, 'newsletter.post.failed');
  }
}
