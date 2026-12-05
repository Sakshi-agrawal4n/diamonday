import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { getAuth } from '@/lib/auth/auth.ts';

/**
 * Public order lookup for the confirmation page. Order numbers are guessable, so
 * the full shipping address and phone are only returned to the signed-in owner;
 * anyone else gets the city/state only. Unpaid (pending) orders are not exposed.
 */
export default async function handler(req: Request<{ orderNumber: string }>, res: Response): Promise<void> {
  try {
    const { orderNumber } = req.params;
    const [order] = await db!.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    if (!order || order.paymentStatus === 'pending') { res.status(404).json({ error: 'Order not found' }); return; }

    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers }).catch(() => null);
    const isOwner = !!order.userId && session?.user?.id === order.userId;
    const addr = order.shippingAddress;

    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      items: order.items,
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      shippingAmount: order.shippingAmount,
      gstAmount: order.gstAmount,
      totalAmount: order.totalAmount,
      shippingAddress: addr && (isOwner ? addr : { city: addr.city, state: addr.state, country: addr.country }),
      createdAt: order.createdAt,
    });
  } catch (err) {
    console.error('order lookup failed', err);
    res.status(500).json({ error: 'Could not load this order' });
  }
}
