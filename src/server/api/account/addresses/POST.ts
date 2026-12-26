import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';
import { db } from '@/server/db/client';
import { addresses } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorised' });

    const { label, fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body;
    if (!fullName || !phone || !line1 || !city || !state || !pincode) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // If setting as default, clear existing defaults
    if (isDefault) {
      await db!.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, session.user.id));
    }

    const [result] = await db!.insert(addresses).values({
      userId: session.user.id,
      label: label ?? 'Home',
      fullName, phone, line1, line2: line2 ?? null,
      city, state, pincode,
      country: 'India',
      isDefault: isDefault ?? false,
    });

    res.status(201).json({ id: result.insertId });
  } catch (err) {
    sendApiError(res, err, 'account.addresses.post.failed');
  }
}
