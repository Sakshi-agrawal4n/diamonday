import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';
import { getSessionUser } from '@/server/session';
import { isLegacyOrderNumber } from '@/server/services/checkout.service';

export default async function handler(req: Request<{ orderNumber: string }>, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber ?? '').toUpperCase();
    if (!/^[A-Z0-9]{6,30}$/.test(orderNumber)) { res.status(404).json({ error: 'Order not found' }); return; }

    const [order] = await db!.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }

    const user = await getSessionUser(req);
    const isOwner = !!user && order.userId === user.id;
    const isAdmin = !!user?.isAdmin;

    // Old-style order numbers (DM + date + 4 digits) can be guessed in a few
    // thousand requests, so those orders are only visible to their owner/admin.
    if (isLegacyOrderNumber(orderNumber) && !isOwner && !isAdmin) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const address = order.shippingAddress;
    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      items: order.items,
      subtotal: order.subtotal,
      shippingAmount: order.shippingAmount,
      gstAmount: order.gstAmount,
      totalAmount: order.totalAmount,
      // Anyone with the order number can open this page, so only the owner (or an
      // admin) sees the name, street, pincode and phone; others get city/state.
      shippingAddress: address && !isOwner && !isAdmin
        ? { city: address.city, state: address.state, country: address.country }
        : address,
      createdAt: order.createdAt,
    });
  } catch (err) {
    sendApiError(res, err, 'orders.lookup.failed');
  }
}
