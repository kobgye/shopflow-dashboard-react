# ShopFlow Dashboard — React + TypeScript

Admin dashboard for ShopFlow, built with **React, TypeScript, Vite and Tailwind CSS**.
It implements the ShopFlow API contract and works with **either** backend —
[shopflow-api-dotnet](https://github.com/kobgye/shopflow-api-dotnet) (ASP.NET Core) or
[shopflow-api-node](https://github.com/kobgye/shopflow-api-node) (NestJS) — switchable at runtime
from the sidebar, no rebuild needed.

## Features

- **Login** with JWT stored locally; protected routes
- **Demo mode** — one click on the login page runs the whole dashboard on realistic mock data, no backend required (perfect for a hosted live demo)
- **Dashboard** — revenue / orders / AOV / product stats, 14-day revenue chart (Recharts), recent orders
- **Products** — server-side pagination, live search, create / edit / delete (admin JWT on a real backend), loading / empty / error states
- **Orders** — paginated list, expandable line items, status badges
- **Dark mode** + fully responsive layout (collapsible sidebar on mobile)
- **Tests** — Vitest unit tests for formatting and pagination utilities
- **Docker** — multi-stage build served by nginx with SPA fallback

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173 — use "Try the live demo" on the login page
```

To use a real backend instead of demo mode, start `shopflow-api-dotnet` (port 8080) or
`shopflow-api-node` (port 3000), sign in with a registered account, and pick the backend in the sidebar.
You can also set `VITE_API_URL` at build time (see `.env.example`).

```bash
npm run build      # production build to dist/
npm test           # vitest
docker build -t shopflow-dashboard .
docker run -p 8081:80 shopflow-dashboard
```

## Project layout

```
src/
  lib/        API client (with demo-mode mock adapter), types, utils (+ tests), mock data
  context/    AuthContext (JWT session)
  components/ Layout (sidebar, backend switcher, theme toggle)
  pages/      Login, Dashboard, Products, Orders
```

## License
MIT
