import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const keyId = getSecret('RAZORPAY_KEY_ID');
    const keySecret = getSecret('RAZORPAY_KEY_SECRET');

    if (!keyId || !keySecret) {
      res.status(503).json({ error: 'Payment gateway not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings → Secrets.' });
      return;
    }

    const { amount, currency = 'INR', receipt } = req.body as { amount: number; currency?: string; receipt?: string };
    if (!amount || amount < 100) { res.status(400).json({ error: 'Invalid amount' }); return; }

    const credentials = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${credentials}` },
      body: JSON.stringify({ amount: Math.round(amount), currency, receipt: receipt ?? 'rcpt_' + Date.now() }),
    });

    if (!rzpRes.ok) {
      const err = await rzpRes.json();
      res.status(400).json({ error: err.error?.description ?? 'Razorpay error' }); return;
    }

    const order = await rzpRes.json();
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}
