# Installation

Requires Node.js 20+, npm, and MongoDB access. Copy the server environment template to `.env` and privately configure the database URI, `JWT_SECRET`, `DEMO_ACCOUNT_PASSWORD`, and `CLIENT_ORIGIN`. Never commit `.env`.

Install dependencies in `server` and `client`. Seed with `npm run seed` from the server folder. Start backend with `npm run dev` in `server`, frontend with `npm run dev` in `client`. Defaults: API 5007, Vite 5179. Health endpoint: `/api/health`.
