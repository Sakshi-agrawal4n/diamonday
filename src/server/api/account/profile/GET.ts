import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';
import { db } from '@/server/db/client';
import { addresses, orders } from '@/server/db/schema';
import { eq, desc } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorised' });

    const [userAddresses, recentOrders] = await Promise.all([
      db!.select().from(addresses).where(eq(addresses.userId, session.user.id)).orderBy(desc(addresses.createdAt)),
      db!.select().from(orders).where(eq(orders.userId, session.user.id)).orderBy(desc(orders.createdAt)).limit(10),
    ]);

    res.json({ user: session.user, addresses: userAddresses, recentOrders });
  } catch (err) {
    sendApiError(res, err, 'account.profile.get.failed');
  }
}
