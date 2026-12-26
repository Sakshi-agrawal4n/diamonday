import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';
import { db } from '@/server/db/client';
import { wishlist, products } from '@/server/db/schema';
import { eq, desc, inArray } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorised' });

    const items = await db!.select().from(wishlist).where(eq(wishlist.userId, session.user.id)).orderBy(desc(wishlist.addedAt));
    if (items.length === 0) return res.json([]);

    const slugs = items.map((i) => i.productSlug);
    const prods = await db!.select().from(products).where(inArray(products.slug, slugs));
    res.json(prods);
  } catch (err) {
    sendApiError(res, err, 'account.wishlist.get.failed');
  }
}
