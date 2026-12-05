import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { products } from '@/server/db/schema';

export default [requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { name, slug, categorySlug, basePrice, originalPrice, description, goldPurity, goldColour,
    diamondCarat, diamondQuality, gemstoneType, gemstoneCarat, metalWeight,
    availablePurities, availableColours, availableSizes, images, badge,
    isNewArrival, isBestSeller, isFeatured, isActive, inStock } = req.body;
  if (!name || !slug || !categorySlug || !basePrice || !images?.length) {
    res.status(400).json({ error: 'name, slug, categorySlug, basePrice, images required' }); return;
  }
  const [result] = await db.insert(products).values({
    name, slug, categorySlug, basePrice, originalPrice: originalPrice || null, description,
    goldPurity, goldColour, diamondCarat: diamondCarat || null, diamondQuality: diamondQuality || null,
    gemstoneType: gemstoneType || null, gemstoneCarat: gemstoneCarat || null, metalWeight: metalWeight || null,
    availablePurities: availablePurities || ['14K','18K'], availableColours: availableColours || ['Yellow','White','Rose'],
    availableSizes: availableSizes || null, images, badge: badge || null,
    isNewArrival: !!isNewArrival, isBestSeller: !!isBestSeller, isFeatured: !!isFeatured,
    isActive: isActive !== false, inStock: inStock !== false,
  });
  res.status(201).json({ id: result.insertId });
}];
