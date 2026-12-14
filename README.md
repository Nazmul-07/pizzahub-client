# PizzaHub

PizzaHub is a pizza marketplace connecting customers with verified local kitchens. Customers can discover available menu items and place scheduled orders, while vendors manage menus and incoming orders through a dedicated dashboard.

## Live Demo

[Visit PizzaHub](https://pizzahub-client-tau.vercel.app)

## Features

- Browse approved pizzas, sides, beverages, and desserts.
- Search and filter menu items by keyword, category, location, and price; sort results and navigate pages.
- Register and sign in as a customer or vendor, with optional Google sign-in.
- Place orders for a selected delivery date and review order status.
- Vendor dashboard for submitting and managing menu items, handling orders, and viewing transactions.
- Admin dashboard for reviewing menu submissions, managing users, and monitoring subscription transactions.
- Free and Premium vendor plans, with Premium checkout through Stripe.
- Responsive interface with customer, vendor, and admin areas.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19
- **Language:** TypeScript
- **Styling and UI:** Tailwind CSS 4, Base UI, shadcn/ui components
- **Authentication:** Better Auth with MongoDB and optional Google OAuth
- **Icons and notifications:** Lucide React, Sonner
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- MongoDB database
- The PizzaHub API server (defaults to `http://localhost:5000`)

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment variables

Create a `.env.local` file in the project root and configure the required values:

```env
DATABASE_URL=your-mongodb-connection-string
DATABASE_NAME=your-database-name
BETTER_AUTH_SECRET=your-long-random-secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

`NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL` default to the local URLs shown above. To enable Google sign-in, also set both server-side variables:

```env
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
```

Configure the Google OAuth authorized redirect URI as `<BETTER_AUTH_URL>/api/auth/callback/google`. Keep secrets server-side; do not use `NEXT_PUBLIC_` prefixes for credentials.

To bootstrap an administrator account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then run `node scripts/bootstrap-admin.mjs`. Optionally set `ADMIN_NAME` (defaults to `PizzaHub Admin`).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## License

No license is currently specified for this project.
