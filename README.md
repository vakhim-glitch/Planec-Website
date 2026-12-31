# PLANEC Co., Ltd.

Clean full-stack project structure organized into **Backend**, **Frontend**, and **API**.

```text
.
├── Backend/        # Laravel REST API, MySQL models, migrations, seeders & Telegram services
├── Frontend/       # Vue.js 3 + Vite + Pinia + Tailwind CSS SPA & active public assets
└── README.md       # Project documentation (Backend, Frontend, API)
```

---

## Backend (`Backend/`)

Laravel 11/12 REST API powered by **MySQL (`planec_db`)**, **Laravel Sanctum**, and **Telegram Bot notifications**.

### Folder Structure
```text
Backend/
├── app/
│   ├── Http/Controllers/   # Auth, Catalog, Quotations, Partners, Solutions, About, FAQ, Telegram
│   ├── Jobs/               # Async Telegram notification dispatch jobs
│   ├── Models/             # Eloquent models for planec_db
│   └── Services/           # Telegram Bot, Routing, Message Formatter, Order Notifier
├── config/                 # cors.php, services.php
├── database/
│   ├── migrations/         # Non-destructive MySQL schema migrations
│   └── seeders/            # DatabaseSeeder, PlanecCatalogSeeder, data/db.json
├── routes/
│   ├── api.php             # /api/* and /api/v1/* REST routes
│   ├── console.php         # Artisan commands
│   └── web.php             # Root status route
├── tests/                  # PHPUnit feature tests
├── .env.example            # Backend environment template
├── artisan
└── composer.json
```

### Environment (`Backend/.env`)
Copy `Backend/.env.example` to `Backend/.env` and configure local values (never commit `.env` or real tokens):

```env
APP_URL=http://127.0.0.1:8000
FRONTEND_URL=http://localhost:3000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=planec_db
DB_USERNAME=root
DB_PASSWORD=

TELEGRAM_ENABLED=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
TELEGRAM_INTERNAL_GROUP_ID=
TELEGRAM_GROUP_NAME="PLANEC | Internal Sales & Orders"
TELEGRAM_INTERNAL_GROUP_URL=https://t.me/+kfp5NJ6pR-QwMTI1
TELEGRAM_BOT_USERNAME=@PLANEC_Cambodia_Bot
```

### Run Backend
```bash
cd Backend
composer install
php artisan key:generate   # only if APP_KEY is empty
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

> Do not run `php artisan migrate:fresh` or `db:wipe` on existing `planec_db` data. Seeders use `firstOrCreate` safely.

---

## Frontend (`Frontend/`)

Vue.js 3 + Vite 6 + Vue Router 4 + Pinia + Tailwind CSS v4 storefront, quotation workflow, and Admin CMS.

### Folder Structure
```text
Frontend/
├── public/                 # Active brand logos, product & category photos, banners, PDFs
├── src/
│   ├── components/         # Header, Footer, CartDrawer, NotificationDropdown, Modals, CMS
│   ├── composables/        # Shared Vue composables
│   ├── data/               # Fallback catalog, technical documents, solutions & events data
│   ├── layouts/            # Shared page layout
│   ├── pages/              # Home, Shop, Products, Solutions, Partnership, Events, About, Admin
│   ├── router/             # Vue Router routes & role guards
│   ├── services/           # Axios API client (api.js)
│   ├── stores/             # Pinia stores (auth, catalog, cart, notifications, ui, cms)
│   ├── utils/              # Pricing, quotation, Telegram dispatch, exports & unit tests
│   ├── App.vue
│   └── main.js
├── .env.example            # Frontend environment template
├── index.html
├── package.json
└── vite.config.js          # Vite config + server-side /api/telegram/* & /api/maps/* routes
```

### Environment (`Frontend/.env`)
Copy `Frontend/.env.example` to `Frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
VITE_GOOGLE_MAPS_API_KEY=
```

### Run Frontend
```bash
# From Frontend/ (runs on http://localhost:3000)
cd Frontend
npm install
npm run dev

# Or from repository root (also runs on http://localhost:3000 with /api proxy)
npm run dev
npm run build
npm test
```

---

## API

Base URL: `http://127.0.0.1:8000/api` (also mirrored at `/api/v1/*`). Authenticated routes require `Authorization: Bearer <token>`.

### Public Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API & database health check |
| `POST` | `/api/auth/register` | Register customer or reseller account |
| `POST` | `/api/auth/login` | Sign in and receive Sanctum bearer token |
| `GET` | `/api/products` | List catalog products (filters, search, category, brand) |
| `GET` | `/api/products/{identifier}` | Product detail by ID or part number |
| `GET` | `/api/categories` | List product categories |
| `GET` | `/api/brands` | List authorized brands |
| `GET` | `/api/partners` | List authorized distributor partners |
| `POST` | `/api/partners/apply` | Submit partnership inquiry |
| `GET` | `/api/documents` | List technical datasheets & PDF directory |
| `GET` | `/api/documents/{id}/file` | Stream or download a stored PDF document |
| `GET` | `/api/solutions` | List technology solutions & project showcases |
| `GET` | `/api/about` | Company overview, milestones, values, strengths & industries |
| `GET` | `/api/faqs` | Knowledge base FAQs and categories |
| `POST` | `/api/contact` | Submit customer contact inquiry |
| `POST` | `/api/quotations` | Submit product order / RFQ quotation |

### Authenticated & Admin Endpoints (`auth:sanctum`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/auth/me` | Get authenticated user profile & role |
| `POST` | `/api/auth/logout` | Revoke active bearer token |
| `GET` / `PUT` | `/api/profile` | View or update account profile |
| `POST` | `/api/profile/change-password` | Update account password |
| `GET` / `PUT` / `DELETE` | `/api/quotations/{id}` | Manage quotations & status updates |
| `POST` | `/api/quotations/{id}/retry-telegram` | Retry Telegram group delivery for a quotation |
| `POST` / `PUT` / `DELETE` | `/api/products/{identifier}` | Admin/Staff product CRUD, image, 3D model & stock updates |
| `POST` / `PUT` / `DELETE` | `/api/partners/{id}` | Admin/Staff partner & logo management |
| `POST` / `PUT` / `DELETE` | `/api/documents/{id}` | Admin/Staff technical document management & bulk import |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/admin/users/{id}` | Admin user & reseller approval management |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/admin/solutions/*` | Admin/Staff solutions & project showcase CMS |
| `GET` / `PUT` | `/api/admin/contact-inquiries` | Admin/Staff customer inquiry management |
| `GET` / `POST` | `/api/admin/telegram/*` | Admin Telegram group status, test message, logs & retry |

### Server-Side Vite Proxy Endpoints (`/api/*`)
Handled server-side in `Frontend/vite.config.js` so secrets stay off the browser:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/telegram/status` | Check server Telegram bot & internal group readiness |
| `POST` | `/api/telegram/send-order` | Send formatted order request to **PLANEC \| Internal Sales & Orders** |
| `GET` | `/api/maps/geocode` | Server-proxied Google Maps address geocoding |
| `GET` | `/api/maps/reverse-geocode` | Server-proxied coordinate-to-address lookup |
| `GET` | `/api/maps/geolocate` | Network geolocation fallback for delivery pin |
| `GET` | `/api/maps/cambodia-address` | Cambodia administrative address resolution |
