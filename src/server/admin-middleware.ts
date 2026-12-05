import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: new Headers(req.headers as Record<string, string>) });
    if (!session?.user) { res.status(401).json({ error: 'Unauthorised' }); return; }
    if (!(session.user as { isAdmin?: boolean }).isAdmin) { res.status(403).json({ error: 'Forbidden' }); return; }
    (req as Request & { adminUser: typeof session.user }).adminUser = session.user;
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorised' });
  }
}
