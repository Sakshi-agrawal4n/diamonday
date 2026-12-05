import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request<{ orderNumber: string }>, res: Response): Promise<void> {
  try {
    const { orderNumber } = req.params;
    const [order] = await db!.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
    // Return safe subset only
    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      items: order.items,
      subtotal: order.subtotal,
      shippingAmount: order.shippingAmount,
      gstAmount: order.gstAmount,
      totalAmount: order.totalAmount,
      shippingAddress: order.shippingAddress,
      createdAt: order.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}
