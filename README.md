# Diamonday

Online diamond jewellery store: React 19 + Vite + Express (server-side rendered), MySQL (Drizzle ORM),
Better Auth login, an admin panel, live gold-rate pricing and Razorpay checkout.

Exported from GoDaddy Airo and adapted to run anywhere.

## Run it locally

See **[SETUP.md](SETUP.md)** for the full guide. Short version (Node 22.22+ and Docker):

```bash
docker compose up -d      # MySQL
npm install
npm run db:setup          # tables + sample catalogue
npm run dev               # http://localhost:5173
```

## Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm test` | Unit tests (checkout pricing, payment verification) |
| `npm run lint` / `npm run type-check` | Lint and TypeScript checks |
| `npm run build` then `npm start` | Production build and server |
| `npm run make-admin -- you@email.com` | Give a user admin access |

## Configuration

Copy `env.example` to `.env` and fill in the values. Never commit `.env`.
