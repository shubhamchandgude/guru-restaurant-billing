# GURU Restaurant Billing

A demo restaurant point-of-sale and billing application built with React, TypeScript, Redux Toolkit, and Vite.

## Submission links

- Application: https://shubhamchandgude.github.io/guru-restaurant-billing/
- Login: https://shubhamchandgude.github.io/guru-restaurant-billing/
- Source: https://github.com/shubhamchandgude/guru-restaurant-billing

The application and login use the same URL. The login screen is the entry point.

## Evaluator demo account

- Username / email: `evaluator@guru-demo.com`
- Password: `GuruDemo2026!`

These are public demo credentials for this assessment only. Authentication is client-side and is not suitable for production or sensitive data.

## Features

- Menu categories, search, item availability, and cart quantity controls
- Dine-in and takeaway orders, table selection, and customer names
- Tax calculation, payment-method recording, and printable kitchen tickets
- Saved drafts, order status workflow, customer summaries, and sales reports
- Today and current-week reporting based on checkout timestamps
- Browser persistence for menu, orders, cart, drafts, and settings

Payments are recorded as demo transactions; no payment provider is connected. Application data is stored in the browser's local storage and is not shared across devices.

## Run locally

Requirements: Node.js 22 or later and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite and sign in with the evaluator demo account above.

## Validate and build

```bash
npm run lint
npm run build
npm run preview
```

## Deployment

The `main` branch is configured to deploy to GitHub Pages using `.github/workflows/deploy.yml`. The workflow builds the app and publishes `dist/`; the Vite base path is configured for this repository.

To enable deployment in GitHub:

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions** and save.
3. Check the **Actions** tab for the "Deploy to GitHub Pages" workflow. A successful run publishes the site at the application URL above.

## Project structure

- `src/components/` - reusable user-interface components
- `src/store/` - Redux Toolkit slices, store, and typed hooks
- `src/data.ts` - demo menu catalogue
- `src/utils.ts` - currency and reporting-period helpers
