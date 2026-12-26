import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';
import { db } from '@/server/db/client';
import { wishlist } from '@/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorised' });

    const { productSlug } = req.body;
    if (!productSlug) return res.status(400).json({ error: 'productSlug required' });

    // Toggle: if already wishlisted, remove it
    const existing = await db!.select().from(wishlist)
      .where(and(eq(wishlist.userId, session.user.id), eq(wishlist.productSlug, productSlug)));

    if (existing.length > 0) {
      await db!.delete(wishlist).where(and(eq(wishlist.userId, session.user.id), eq(wishlist.productSlug, productSlug)));
      return res.json({ wishlisted: false });
    }

    await db!.insert(wishlist).values({ userId: session.user.id, productSlug });
    res.json({ wishlisted: true });
  } catch (err) {
    sendApiError(res, err, 'account.wishlist.post.failed');
  }
}
