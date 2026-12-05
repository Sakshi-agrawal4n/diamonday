import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import { and, eq, ne, desc } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorised' });
    const rows = await db!.select().from(orders).where(and(eq(orders.userId, session.user.id), ne(orders.paymentStatus, 'pending'))).orderBy(desc(orders.createdAt));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}
