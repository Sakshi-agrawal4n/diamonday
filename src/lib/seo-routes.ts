/**
 * Auto-synced registry of publicly-crawlable routes. Consumed by the
 * /sitemap.xml handler in src/server/entry.ts.
 *
 * DO NOT add or remove paths by hand. Static paths are mirrored here from
 * src/routes.tsx automatically whenever that file is edited (any manual
 * path edit would be overwritten on the next routes.tsx change). For sync
 * to pick up a route, its `path` must be a literal string starting with "/";
 * template literals and identifier refs are skipped, and dynamic-param routes
 * like "/products/:id" are excluded. The legal pages "/privacy" and "/terms"
 * are never listed here.
 *
 * The only fields safe to hand-edit are the per-entry metadata below, after a
 * sync:
 * - `priority` (0.0–1.0): Home = 1.0, main sections = 0.8, deep pages = 0.5.
 * - `changefreq` and `lastmod`.
 */

export interface SeoRoute {
  path: string;
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
  lastmod?: string;
}

export const seoRoutes: SeoRoute[] = [
  { path: "/", changefreq: "weekly", priority: 1.0 },
  { path: "/shop", changefreq: "monthly", priority: 0.8 },
  { path: "/earrings", changefreq: "monthly", priority: 0.8 },
  { path: "/rings", changefreq: "monthly", priority: 0.8 },
  { path: "/necklaces", changefreq: "monthly", priority: 0.8 },
  { path: "/bracelets", changefreq: "monthly", priority: 0.8 },
  { path: "/bangles", changefreq: "monthly", priority: 0.8 },
  { path: "/anklets", changefreq: "monthly", priority: 0.8 },
  { path: "/toe-rings", changefreq: "monthly", priority: 0.8 },
  { path: "/kamarbandh", changefreq: "monthly", priority: 0.8 },
  { path: "/armlets", changefreq: "monthly", priority: 0.8 },
  { path: "/body-chains", changefreq: "monthly", priority: 0.8 },
  { path: "/mangalsutra", changefreq: "monthly", priority: 0.8 },
  { path: "/nose-pins", changefreq: "monthly", priority: 0.8 },
  { path: "/sets", changefreq: "monthly", priority: 0.8 },
  { path: "/gemstone", changefreq: "monthly", priority: 0.8 },
  { path: "/bridal", changefreq: "monthly", priority: 0.8 },
  { path: "/personalized", changefreq: "monthly", priority: 0.8 },
  { path: "/new-arrivals", changefreq: "monthly", priority: 0.8 },
  { path: "/best-sellers", changefreq: "monthly", priority: 0.8 },
  { path: "/seven-moods", changefreq: "monthly", priority: 0.8 },
  { path: "/cart", changefreq: "monthly", priority: 0.8 },
  { path: "/login", changefreq: "monthly", priority: 0.8 },
  { path: "/signup", changefreq: "monthly", priority: 0.8 },
  { path: "/account", changefreq: "monthly", priority: 0.8 },
  { path: "/admin", changefreq: "monthly", priority: 0.8 },
  { path: "/checkout", changefreq: "monthly", priority: 0.8 },
  { path: "/about", changefreq: "monthly", priority: 0.8 },
  { path: "/contact", changefreq: "monthly", priority: 0.8 },
  { path: "/faq", changefreq: "monthly", priority: 0.8 },
];
