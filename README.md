# Addis Eats - NestJS Backend

A professional NestJS backend for an Ethiopian food ordering platform. It provides JWT authentication, role-based authorization, server-calculated prices, dish management, order tracking, notifications, image uploads, real-time updates, Swagger docs, and an AI summary integration.

The project uses a JSON file store for the capstone demo. It can be reset by deleting `data/db.json`; the seed is rebuilt from `public/menu-data.json`.

## Technology

- NestJS 11, TypeScript and modular dependency injection
- JWT + Passport, bcrypt password hashing and role guards
- class-validator DTO validation and global validation pipe
- Helmet, CORS and request throttling
- Custom middleware, interceptor, guard and exception filter
- Multer, Sharp and real image format detection
- Socket.IO WebSocket order updates
- AI HTTP integration with timeout and graceful failure
- Swagger at `/api/docs`

## Install and run

Requires Node.js 18 or newer.

```bash
npm install
cp .env.example .env
npm start
```

Development mode:

```bash
npm run start:dev
```

The API listens on `http://127.0.0.1:4000` by default. Set `PORT` to change it.

Admin login: `admin / addis2024`. These credentials can be overridden with `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `JWT_SECRET` | development fallback | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | `1h` | JWT lifetime |
| `ADMIN_USERNAME` | `admin` | Administrator username |
| `ADMIN_PASSWORD` | `addis2024` | Administrator password before bcrypt hashing |
| `CORS_ORIGINS` | localhost origins | Comma-separated browser origins |
| `AI_API_URL` | empty | Optional external AI endpoint |
| `AI_API_KEY` | empty | Optional bearer key for the AI endpoint |
| `AI_TIMEOUT_MS` | `8000` | External AI timeout |

Use `.env.example` as the template. Never commit `.env` or real secrets.

## Endpoints

Public:

- `GET /api/health`
- `GET /api/areas`
- `GET /api/dishes?category=&search=`
- `GET /api/dishes/:id`
- `POST /api/auth/signin`
- `POST /api/auth/admin/login`
- `POST /api/ai/summarize`
- `GET /api/docs`

Authenticated:

- `POST /api/auth/logout`
- `GET /api/auth/me`

Customer:

- `POST /api/orders`
- `GET /api/orders/mine`
- `GET /api/orders/:id`
- `GET /api/notifications`
- `PATCH /api/notifications/read-all`
- `PATCH /api/notifications/:id/read`
- `DELETE /api/notifications`

Admin:

- `POST /api/dishes`
- `PUT /api/dishes/:id`
- `DELETE /api/dishes/:id`
- `POST /api/dishes/upload` multipart field `file`
- `GET /api/orders`
- `PATCH /api/orders/:id/status`
- `DELETE /api/orders/:id`
- `GET /api/admin/stats`

## Request lifecycle

- `RequestLoggerMiddleware` assigns and logs request IDs.
- `RolesGuard` centralizes role authorization.
- DTO classes plus `ValidationPipe` validate and strip input.
- `LoggingInterceptor` measures response handling.
- `HttpExceptionFilter` converts all errors to one JSON shape.
- All HTTP modules use dependency-injected services; controllers contain no business logic.

## Security and threat modeling

- **Plain-text passwords:** bcrypt hashes administrator and optional customer passwords; hashes are never returned.
- **JWT forgery:** JWTs are signed with `JWT_SECRET`, require a valid expiry, and are extracted only from bearer headers.
- **Authorization bypass:** Passport verifies identity and `RolesGuard` verifies `admin` or `customer` role.
- **Cross-origin abuse:** CORS allows only explicitly configured origins.
- **Brute force/spam:** global request throttling limits traffic by request window.
- **Browser attacks:** Helmet adds HTTP security headers.
- **Payload abuse:** Nest JSON and multipart limits reject oversized request bodies and images over 5 MB.
- **Invalid DTO input:** class-validator rejects unknown fields and malformed values.
- **Malicious uploads:** Sharp decodes image bytes and checks the actual format; only JPEG, PNG and WebP are retained, renamed and resized.
- **Price tampering:** order totals, item prices and delivery fees are recalculated from server data.
- **Secret leaks:** environment secrets are in `.env`, while `.env.example` contains placeholders only.
- **Information leakage:** the global exception filter returns consistent JSON and logs unexpected server errors.
- **AI outages:** the AI request is aborted after `AI_TIMEOUT_MS`, and failures return 503 instead of hanging or exposing provider details.

## Real-time feature

Socket.IO is exposed with CORS. The server emits `order:update` whenever an order is created or status changes.

## AI feature

`POST /api/ai/summarize` accepts `{ "text": "..." }`. With `AI_API_URL` configured, it calls the external provider within a timeout. Without configuration, it uses a local fallback summary so the project remains self-contained.

## Architecture

```text
src/
  app.module.ts
  app.controller.ts
  main.ts
  common/       store, middleware, guard, filter, interceptor
  auth/         JWT auth, DTOs, login and identity
  dishes/       menu CRUD and image processing
  orders/       orders, status, areas and admin stats
  notifications/feed management
  ai/           resilient AI integration
```
