# Pizza Mont Royal

## 1. Project Title and Description

Pizza Mont Royal is a responsive pizza-ordering Progressive Web Application built as a college final project. Customers can browse a live menu, customize pizzas, place pickup or delivery orders as guests, and follow order progress. Authorized restaurant employees manage menu items and orders through a protected dashboard.

## 2. Project Objectives

- Build a mobile-friendly ordering experience that works across desktop and mobile browsers.
- Support menu discovery, pizza customization, cart management, and pickup or delivery checkout.
- Persist orders safely and calculate prices using current server-side menu data.
- Provide staff tools for menu maintenance and order-status updates.
- Demonstrate secure authentication, role-based access, database-backed features, and PWA installation.

## 3. Live Website

[https://pizzamontroyal.org](https://pizzamontroyal.org)

## 4. Main Application Features

| Area | Available features |
| --- | --- |
| Menu | Browse pizzas, sides, drinks, desserts, and combos; search and filter drinks by brand. |
| Pizza customization | Select a size and crust, add toppings, or remove listed ingredients. |
| Cart | Review items, update quantities, remove items, and retain the cart on the current device. |
| Checkout | Place guest orders for pickup or delivery, enter contact details, and review tax, delivery fee, and total. |
| Order confirmation | View a receipt and order progress; print or download the receipt as a PDF. |
| Staff dashboard | View orders, advance order statuses, edit the menu, and upload product images. |
| PWA | Install the site on a mobile device and receive a basic offline navigation fallback. |

The menu and order totals use Supabase-backed data. Checkout validates the current prices and item availability on the server rather than trusting prices supplied by the browser.

## 5. Technologies and Frameworks

| Technology | Use |
| --- | --- |
| React and TypeScript/JavaScript | User interface and application logic |
| TanStack Start and TanStack Router | Server-rendered application, file-based routes, and server functions |
| TanStack Query | Menu and staff-dashboard data fetching and caching |
| Vite and Nitro | Development server and production build for Cloudflare Workers |
| Cloudflare Workers and Wrangler | Application runtime, local Worker development, and deployment |
| Supabase | PostgreSQL database, authentication, private object storage, and Realtime |
| Drizzle Kit and SQL migrations | Database migration tooling and versioned SQL migrations |
| Tailwind CSS, Radix UI, and Lucide | Styling, accessible UI primitives, and icons |
| Vitest and Testing Library | Automated unit and UI tests |
| jsPDF | Downloadable order receipts |

## 6. Project Architecture and Folder Structure

TanStack Start uses file-based routing: page modules live directly in `src/routes/`, while reusable interface elements live in `src/components/`.

```text
.
├── drizzle/
│   └── migrations/       # Versioned PostgreSQL schema and security migrations
├── public/
│   ├── manifest.json     # PWA name, display settings, and icons
│   ├── sw.js             # Service worker and offline fallback
│   └── icon-*.png        # Install and home-screen icons
├── scripts/
│   └── dev-wrangler.mjs  # Local Wrangler launcher using root .dev.vars
└── src/
    ├── assets/           # Local menu imagery
    ├── components/       # Shared UI, menu, cart-related, receipt, and staff components
    ├── data/             # Shared menu constants and drink-photo metadata
    ├── hooks/            # Reusable React hooks, including order-progress polling
    ├── integrations/
    │   └── supabase/     # Browser/server clients and authentication middleware
    ├── lib/              # Server functions, order rules, receipt helpers, and validation
    ├── routes/           # Home, cart, checkout, order, authentication, and staff routes
    ├── test/             # Vitest tests
    ├── CartContext.jsx   # Device-local cart and guest-order history
    ├── router.tsx        # TanStack Router and query hydration
    └── server.ts         # Server entry and error handling
```

The editable catalog is stored in Supabase `menu_items`; `src/data/` supplies shared ordering constants and image metadata. The generated route tree is maintained by TanStack tooling.

## 7. Customer Ordering Process

1. Browse or search the menu and select an item.
2. For a pizza, choose its size and crust, add extra toppings, and optionally remove listed ingredients.
3. Add items to the cart, adjust quantities, and proceed to checkout.
4. Choose pickup or delivery. Delivery orders require a street address, city, and postal code.
5. Review the order summary, including tax and any delivery fee, and submit the order as a guest.
6. The server rechecks item availability and prices, calculates the total, and saves the order and its initial tracking status.
7. Use the confirmation page to view order progress and the receipt. Guest receipt access uses a random token stored with the order only as a hash; the browser retains the token for access on that device.

Available progress stages differ by order type: pickup orders end at **Picked Up**, while delivery orders end at **Delivered**. The customer page refreshes progress periodically; staff order updates are also shared through Supabase Realtime.

## 8. Employee and Administrator Functionality

Staff can create an account, verify their email, sign in, and request password-reset or verification emails. Creating an account alone does not grant dashboard access: a verified account must also be approved by restaurant administration.

Authorized employees can:

- View recent orders and customer/order details.
- Advance an order through its allowed status stages.
- Edit menu products, prices, availability, drink sizes, and product images.
- Print receipts or download them as PDFs.
- Update their staff display name.

Administrators have an additional **Staff Access Administration** panel to approve, reject, or revoke staff access. Role checks are enforced by Supabase database functions and server functions, not by editable profile fields.

## 9. Database and Authentication with Supabase

- **PostgreSQL:** Stores the editable menu, staff profiles and roles, orders, and order-progress records. SQL migrations are in `drizzle/migrations/`.
- **Authentication:** Supabase Auth handles staff sign-in, email verification, and password recovery. Customer checkout is guest-based and does not require an account.
- **Authorization:** Row Level Security and database functions enforce staff/admin permissions. Employee access requires both a confirmed email and an approved role.
- **Order privacy:** Customer contact details are kept in the staff-only `pizza_orders` table. Tracking data is separate, and a guest must present the random receipt capability token to access private receipt details.
- **Checkout integrity:** A server-side function validates order input and prices items against the current database menu before saving an order atomically.
- **Menu images:** Stored in the private `menu-images` bucket. Public menu reads use scoped, short-lived signed image links; employee image writes require staff authorization.
- **Live updates:** Supabase Realtime notifies the application of menu revisions and staff order-progress changes.

The service-role or secret key is used only by server-side code for privileged operations. Never put it in a `VITE_` variable or browser code.

## 10. PWA, Service Worker, and Offline Behavior

The application links to `public/manifest.json`, provides 192 × 192 and 512 × 512 PNG icons, and registers `public/sw.js` in production. Its standalone display mode supports installation from compatible mobile browsers.

The service worker pre-caches the manifest, favicon, and app icons. It can cache same-origin static assets under `/assets/` as they are requested. Navigations use the network first; if the network request fails, the worker returns a small offline message with a retry button.

**Offline support is limited:** the app does not provide offline menu browsing, checkout, order submission, or live tracking. Those features require connectivity to the application server and Supabase. The cart and local guest-order history are stored in the browser on the current device.

## 11. Installing on iOS and Android

Use the secure live website, or another HTTPS deployment, for installation.

### iOS / iPadOS

1. Open [pizzamontroyal.org](https://pizzamontroyal.org) in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen**, then confirm with **Add**.

### Android

1. Open [pizzamontroyal.org](https://pizzamontroyal.org) in Chrome.
2. Open the browser menu and choose **Install app** or **Add to Home screen**.
3. Confirm the prompt.

The exact menu wording can vary by browser and operating-system version.

## 12. Local Development and Installation

Prerequisites: Node.js **20.19+** or **22.12+**, plus npm. Bun can also be used with the included `bun.lock`.

```bash
git clone <repository-url>
cd <repository-directory>
npm ci
npm run dev
```

Create a local, untracked `.env` file for Vite development and provide the required public and server environment variables listed below. To test the built Cloudflare Worker locally, create the root `.dev.vars` file, then run:

```bash
npm run build
npm run dev:wrangler
```

`dev:wrangler` uses the generated Nitro configuration under `.output/server` and explicitly passes the root `.dev.vars` file. Do not commit `.env` or `.dev.vars`.

Equivalent Bun dependency installation is available with:

```bash
bun install --frozen-lockfile
bun run dev
```

## 13. Required Environment Variable Names

Set values through local environment files or the appropriate Cloudflare/Supabase secret settings. This README intentionally contains no credential values.

| Variable name | Purpose and handling |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase URL included in the browser build; public configuration. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key used by the browser; public, and still subject to database policies. |
| `SUPABASE_URL` | Supabase URL used by server-side functions and Worker runtime. |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key used by server-side authenticated/public Supabase clients. |
| `SUPABASE_SERVICE_ROLE_KEY` **or** `SUPABASE_SECRET_KEY` | Privileged server-only key for protected database/storage operations. Configure one; never expose it to client code. |
| `LOVABLE_DB_MIGRATION_URL` | Optional migration-tool connection string read by `drizzle.config.ts`; not required to run the application. Keep it private. |

Obtain the Supabase URL and API keys from the project dashboard under **Settings → API Keys**. For production, configure ordinary runtime variables in the Cloudflare Worker settings and store the privileged key as a Worker secret. Never commit credentials or place privileged keys in `VITE_` variables.

## 14. Testing and Validation

The project uses Vitest and Testing Library. The existing tests cover routing, order rules, staff-access rules, opening-screen behavior, and drink-photo matching.

```bash
npm test                 # Run the test suite
npx tsc --noEmit         # TypeScript check
npm run lint             # ESLint
npm run build            # Production build
npm audit --omit=dev     # Audit production dependencies
```

To preview a production build locally, run `npm run build` followed by `npm run preview`.

## 15. Cloudflare Workers Deployment

The Vite/Nitro configuration targets Cloudflare Workers. A production build generates the Worker and Wrangler configuration at `.output/server/wrangler.json`; no root Wrangler configuration file is required.

1. Install dependencies using the lockfile and build the application:

   ```bash
   bun install --frozen-lockfile
   bun run build
   ```

2. In Cloudflare Worker settings, configure `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as runtime variables. Add either `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` using Cloudflare’s secret storage.
3. Authenticate Wrangler with the intended Cloudflare account and deploy the generated Worker:

   ```bash
   npx wrangler deploy --config .output/server/wrangler.json
   ```

Review the generated Worker configuration and Cloudflare project settings before deployment. Do not place secret values in source control or publish them as browser variables.

## 16. Current Limitations and Future Improvements

### Current limitations

- **Online payment is a simulation only.** “Pay Online (Demo Only)” does not connect to a payment processor, collect card details, or charge money. The other option records payment as due at pickup or delivery.
- Offline support is limited to cached static resources and a navigation fallback; ordering still requires a network connection.
- Guest cart and order-history conveniences are stored locally on one device. They are not a cross-device customer account or synchronized order history.
- The customer tracking view periodically requests progress from the server and cannot update while offline.

### Possible future improvements

- Integrate a payment provider with server-side payment confirmation and webhook handling.
- Add a richer offline experience for viewing previously loaded menu content.
- Add end-to-end tests for checkout, authentication, and employee workflows.
- Expand accessibility, localization, and operational reporting features.

## 17. Screenshot Placeholders

Replace these placeholders with screenshots from the final deployed application before submitting the project.

| Screen | Screenshot placeholder |
| --- | --- |
| Home page and menu | *Add a screenshot showing menu categories, search, and product cards.* |
| Pizza customization and cart | *Add a screenshot showing customization choices and the cart summary.* |
| Checkout and confirmation | *Add a screenshot showing pickup/delivery checkout and the order confirmation.* |
| Employee dashboard | *Add a screenshot with sample or suitably redacted staff/order data.* |
| Installed PWA / offline fallback | *Add a screenshot of the installed app or offline message.* |

## 18. Developer

**Shakil Rahman Joy**  
College final project
