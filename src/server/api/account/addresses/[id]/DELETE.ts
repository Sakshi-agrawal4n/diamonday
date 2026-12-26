import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';
import { db } from '@/server/db/client';
import { addresses } from '@/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';

export default async function handler(req: Request<{ id: string }>, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorised' });
    await db!.delete(addresses).where(and(eq(addresses.id, parseInt(req.params.id)), eq(addresses.userId, session.user.id)));
    res.json({ ok: true });
  } catch (err) {
    sendApiError(res, err, 'account.addresses.id.delete.failed');
  }
}
