import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { products, orders, user, coupons } from '@/server/db/schema';
import { count, sum, eq } from 'drizzle-orm';

export default [requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  const [[prods], [ords], [users], [activeCoupons]] = await Promise.all([
    db.select({ count: count() }).from(products).where(eq(products.isActive, true)),
    // Only paid orders: pending rows are checkout attempts that may never be paid
    db.select({ count: count(), revenue: sum(orders.totalAmount) }).from(orders).where(eq(orders.paymentStatus, 'paid')),
    db.select({ count: count() }).from(user),
    db.select({ count: count() }).from(coupons).where(eq(coupons.isActive, true)),
  ]);
  res.json({ products: prods.count, orders: ords.count, revenue: ords.revenue ?? 0, customers: users.count, coupons: activeCoupons.count });
}];
