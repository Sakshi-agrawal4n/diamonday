import type { Request } from 'express';
import { getAuth } from '@/lib/auth/auth.ts';

/** Current signed-in user, or null (also null if auth is not configured). Never throws. */
export async function getSessionUser(req: Request): Promise<{ id: string; isAdmin?: boolean } | null> {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    const user = session?.user as { id: string; isAdmin?: boolean } | undefined;
    return user ?? null;
  } catch {
    return null;
  }
}
