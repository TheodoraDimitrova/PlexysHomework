# Plexys Support SPA

A single-page application built with **Vue 3 + Vite + TypeScript** that integrates with a Cortez backend for managing Support Tickets and Customers.

## Features

- **Support Tickets** — list, create, edit, delete with status/priority badges
- **Customers** — full CRUD with avatar initials and mailto links
- Tickets link to customers via a relation field
- Automatic JWT token refresh (no manual re-login needed)
- Loading, error, and empty states throughout
- Error boundary — no blank screens on unexpected crashes

## Tech stack

- Vue 3 (Composition API, `<script setup>`)
- Vite
- TypeScript
- Vue Router
- Axios (with interceptors for auth and error handling)

## Getting started

```bash
npm install
cp .env.example .env   # fill in your Corteza credentials
npm run dev            # → http://localhost:5174
```

## Environment variables

| Variable                  | Description                           |
| ------------------------- | ------------------------------------- |
| `VITE_BEARER_TOKEN`       | Initial JWT — auto-renewed at runtime |
| `VITE_API_BASE_URL`       | Corteza instance base URL             |
| `VITE_CLIENT_ID`          | OAuth2 client ID                      |
| `VITE_CLIENT_SECRET`      | OAuth2 client secret                  |
| `VITE_NAMESPACE_ID`       | Corteza namespace ID                  |
| `VITE_TICKET_MODULE_ID`   | Support Ticket module ID              |
| `VITE_CUSTOMER_MODULE_ID` | Customer module ID                    |

See `.env.example` for the full template.

## Production build

```bash
npm run build   # outputs to dist/
```

For detailed architecture, design patterns, user guide, and admin guide — see [DOCUMENTATION.md](./DOCUMENTATION.md).
