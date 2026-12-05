import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { newsletterSubscribers } from '@/server/db/schema';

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
    console.error('newsletter signup failed', err);
    res.status(500).json({ error: 'Could not subscribe. Please try again.' });
  }
}
