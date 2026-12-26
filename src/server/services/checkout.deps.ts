/**
 * Production wiring for the checkout service: real database, live gold rates
 * and the same price calculator the product page uses. Kept in its own file so
 * checkout.service.ts stays free of database imports and is trivial to unit test.
 */
import { eq, inArray } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { products, coupons } from '@/server/db/schema';
import { getGoldRates } from './gold-rate.service';
import { calculatePrice, getGstPercent } from './pricing-calculator.service';
import type { QuoteDeps } from './checkout.service';

export function defaultQuoteDeps(): QuoteDeps {
  // Fetch gold rates once per quote so every line is priced at the same rate.
  let ratesPromise: ReturnType<typeof getGoldRates> | null = null;

  return {
    loadProducts: (slugs) => db.select().from(products).where(inArray(products.slug, slugs)),

    async priceProduct(product, goldPurity) {
      ratesPromise ??= getGoldRates();
      const rates = await ratesPromise;
      const result = await calculatePrice(
        {
          metalWeight: product.metalWeight ? Number(product.metalWeight) : null,
          goldPurity,
          diamondCarat: product.diamondCarat ? Number(product.diamondCarat) : null,
          gemstoneCarat: product.gemstoneCarat ? Number(product.gemstoneCarat) : null,
          basePrice: product.basePrice ? Number(product.basePrice) : null,
        },
        rates,
      );
      return result.displayPrice;
    },

    async loadCoupon(code) {
      const [row] = await db.select().from(coupons).where(eq(coupons.code, code));
      return row ?? null;
    },

    gstPercent: getGstPercent,
    now: () => new Date(),
  };
}
