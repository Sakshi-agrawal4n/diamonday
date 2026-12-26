import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { products } from '../../db/schema.js';
import { eq, and, gte, lte, like, or, asc, desc, SQL } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';

export default async function handler(req: Request, res: Response) {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      goldPurity,
      goldColour,
      gemstone,
      badge,
      search,
      sort = 'popularity',
      page = '1',
      limit = '24',
    } = req.query as Record<string, string>;

    const conditions: SQL[] = [eq(products.isActive, true)];

    if (category === 'new-arrivals') {
      conditions.push(eq(products.isNewArrival, true));
    } else if (category === 'best-sellers') {
      conditions.push(eq(products.isBestSeller, true));
    } else if (category && category !== 'all') {
      conditions.push(eq(products.categorySlug, category));
    }

    if (minPrice) conditions.push(gte(products.basePrice, minPrice));
    if (maxPrice) conditions.push(lte(products.basePrice, maxPrice));
    if (goldPurity) conditions.push(like(products.goldPurity, `%${goldPurity}%`));
    if (goldColour) conditions.push(like(products.goldColour, `%${goldColour}%`));
    if (gemstone) conditions.push(like(products.gemstoneType, `%${gemstone}%`));
    if (badge) conditions.push(like(products.badge, `%${badge}%`));
    if (search) {
      conditions.push(
        or(
          like(products.name, `%${search}%`),
          like(products.categorySlug, `%${search}%`),
          like(products.badge, `%${search}%`)
        ) as SQL
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    let orderBy;
    if (sort === 'price-asc') orderBy = asc(products.basePrice);
    else if (sort === 'price-desc') orderBy = desc(products.basePrice);
    else if (sort === 'newest') orderBy = desc(products.createdAt);
    else orderBy = desc(products.popularity);

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10)));
    const offset = (pageNum - 1) * limitNum;

    const rows = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limitNum)
      .offset(offset);

    // Count total for pagination
    const allRows = await db
      .select({ id: products.id })
      .from(products)
      .where(whereClause);

    res.json({
      products: rows,
      total: allRows.length,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(allRows.length / limitNum),
    });
  } catch (error) {
    sendApiError(res, error, 'products.get.failed');
  }
}
