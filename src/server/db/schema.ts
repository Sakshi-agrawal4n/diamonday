import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  timestamp,
  decimal,
  json,
} from 'drizzle-orm/mysql-core';

// ─── Categories ───────────────────────────────────────────────────────────────

export const categories = mysqlTable('categories', {
  id: int('id').primaryKey().autoincrement(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  image: varchar('image', { length: 500 }),
  displayOrder: int('display_order').default(0),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// ─── Products ─────────────────────────────────────────────────────────────────

export const products = mysqlTable('products', {
  id: int('id').primaryKey().autoincrement(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  categorySlug: varchar('category_slug', { length: 100 }).notNull(),

  // Pricing (base price in INR, before customisation)
  basePrice: decimal('base_price', { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal('original_price', { precision: 10, scale: 2 }),

  // Product attributes
  goldPurity: varchar('gold_purity', { length: 20 }).default('18K'),
  goldColour: varchar('gold_colour', { length: 20 }).default('Yellow'),
  diamondCarat: decimal('diamond_carat', { precision: 5, scale: 3 }),
  diamondQuality: varchar('diamond_quality', { length: 20 }),
  gemstoneType: varchar('gemstone_type', { length: 50 }),
  gemstoneCarat: decimal('gemstone_carat', { precision: 5, scale: 3 }),
  metalWeight: decimal('metal_weight', { precision: 6, scale: 3 }),

  // Available options (JSON arrays)
  availablePurities: json('available_purities').$type<string[]>().default(['14K', '18K']),
  availableColours: json('available_colours').$type<string[]>().default(['Yellow', 'White', 'Rose']),
  availableSizes: json('available_sizes').$type<string[]>(),

  // Images
  images: json('images').$type<string[]>().notNull(),
  badge: varchar('badge', { length: 50 }),

  // Flags
  isNewArrival: boolean('is_new_arrival').default(false),
  isBestSeller: boolean('is_best_seller').default(false),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  inStock: boolean('in_stock').default(true),

  // Popularity for sorting
  popularity: int('popularity').default(0),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;

// ─── Auth (BetterAuth) ────────────────────────────────────────────────────────

export const user = mysqlTable('user', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 255 }),
  email: varchar('email', { length: 255 }).notNull().unique(),
  emailVerified: boolean('email_verified').default(false),
  image: text('image'),
  isAdmin: boolean('is_admin').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const session = mysqlTable('session', {
  id: varchar('id', { length: 36 }).primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const account = mysqlTable('account', {
  id: varchar('id', { length: 36 }).primaryKey(),
  accountId: varchar('account_id', { length: 255 }).notNull(),
  providerId: varchar('provider_id', { length: 255 }).notNull(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: varchar('password', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const verification = mysqlTable('verification', {
  id: varchar('id', { length: 36 }).primaryKey(),
  identifier: varchar('identifier', { length: 255 }).notNull(),
  value: varchar('value', { length: 255 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ─── Customer Addresses ───────────────────────────────────────────────────────

export const addresses = mysqlTable('addresses', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  label: varchar('label', { length: 50 }).default('Home'),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  line1: varchar('line1', { length: 255 }).notNull(),
  line2: varchar('line2', { length: 255 }),
  city: varchar('city', { length: 100 }).notNull(),
  state: varchar('state', { length: 100 }).notNull(),
  pincode: varchar('pincode', { length: 10 }).notNull(),
  country: varchar('country', { length: 50 }).default('India'),
  isDefault: boolean('is_default').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// ─── Newsletter ───────────────────────────────────────────────────────────────

export const newsletterSubscribers = mysqlTable('newsletter_subscribers', {
  id: int('id').primaryKey().autoincrement(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow(),
});

// ─── Wishlist ─────────────────────────────────────────────────────────────────

export const wishlist = mysqlTable('wishlist', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  productSlug: varchar('product_slug', { length: 200 }).notNull(),
  addedAt: timestamp('added_at').defaultNow(),
});

// ─── Orders ───────────────────────────────────────────────────────────────────

export const orders = mysqlTable('orders', {
  id: int('id').primaryKey().autoincrement(),
  orderNumber: varchar('order_number', { length: 50 }).notNull().unique(),
  userId: varchar('user_id', { length: 36 })
    .references(() => user.id, { onDelete: 'set null' }),
  guestEmail: varchar('guest_email', { length: 255 }),
  status: varchar('status', { length: 50 }).default('pending'),
  paymentStatus: varchar('payment_status', { length: 50 }).default('pending'),
  paymentId: varchar('payment_id', { length: 255 }),
  // Razorpay order this DB order was created for; set before payment, used to confirm it
  razorpayOrderId: varchar('razorpay_order_id', { length: 64 }).unique(),
  couponId: int('coupon_id'),
  discountAmount: decimal('discount_amount', { precision: 10, scale: 2 }).default('0'),
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }).notNull(),
  shippingAmount: decimal('shipping_amount', { precision: 10, scale: 2 }).default('0'),
  gstAmount: decimal('gst_amount', { precision: 10, scale: 2 }).default('0'),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  shippingAddress: json('shipping_address').$type<{
    fullName: string; phone: string; line1: string; line2?: string;
    city: string; state: string; pincode: string; country: string;
  }>(),
  items: json('items').$type<Array<{
    productSlug: string; productName: string; image: string;
    basePrice: number; goldPurity: string; goldColour: string;
    size?: string; quantity: number;
  }>>().notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type User = typeof user.$inferSelect;
export type Address = typeof addresses.$inferSelect;
export type Order = typeof orders.$inferSelect;

// ─── Coupons ──────────────────────────────────────────────────────────────────

export const coupons = mysqlTable('coupons', {
  id: int('id').primaryKey().autoincrement(),
  code: varchar('code', { length: 50 }).notNull().unique(),
  description: varchar('description', { length: 255 }),
  type: varchar('type', { length: 20 }).notNull().default('percent'),
  value: decimal('value', { precision: 10, scale: 2 }).notNull(),
  minOrderAmount: decimal('min_order_amount', { precision: 10, scale: 2 }).default('0'),
  maxDiscount: decimal('max_discount', { precision: 10, scale: 2 }),
  usageLimit: int('usage_limit'),
  usageCount: int('usage_count').default(0),
  isActive: boolean('is_active').default(true),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export type Coupon = typeof coupons.$inferSelect;

// ─── Pricing Config ───────────────────────────────────────────────────────────

export const pricingConfig = mysqlTable('pricing_config', {
  id: int('id').primaryKey().autoincrement(),
  key: varchar('key', { length: 100 }).notNull().unique(),
  value: varchar('value', { length: 255 }).notNull(),
  label: varchar('label', { length: 255 }),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type PricingConfig = typeof pricingConfig.$inferSelect;

// ─── Banners ──────────────────────────────────────────────────────────────────

export const banners = mysqlTable('banners', {
  id: int('id').primaryKey().autoincrement(),
  title: varchar('title', { length: 255 }).notNull(),
  subtitle: varchar('subtitle', { length: 255 }),
  ctaText: varchar('cta_text', { length: 100 }),
  ctaLink: varchar('cta_link', { length: 500 }),
  image: varchar('image', { length: 500 }),
  placement: varchar('placement', { length: 50 }).default('hero'),
  isActive: boolean('is_active').default(true),
  displayOrder: int('display_order').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export type Banner = typeof banners.$inferSelect;
