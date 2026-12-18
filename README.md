# RoofQuote Engine

A lightweight, zero-build, multi-tenant **Instant Roof Quote & Inspection Booking** portal designed for Vercel deployment.

## What it does

- Loads a tenant by `?id=client-slug`.
- Uses a safe public-config API so Gumroad license keys never reach the browser.
- Checks paid tenants against Gumroad's license-verification API.
- Pauses a paid tenant's portal when its subscription is refunded, chargebacked, cancelled, failed, or missing.
- Provides a mobile-first four-step estimator for roof material, issue, payment type, and contact details.
- Calculates a planning-only ballpark range and embeds the tenant's Cal.com booking page when configured.
- Supports demo fallback and URL overrides for fast prospect demos:
  `?name=Apex+Roofing&city=Dallas,+TX&phone=555-0199&calLink=your-slug/inspection`

## Structure

```text
roofquote-engine/
├── index.html
├── app.js
├── vercel.json
├── .env.example
├── api/
│   ├── _config.js
│   ├── check-license.js
│   └── config.js
└── clients/
    ├── demo/config.json
    └── lonestar-roofing/config.json
```

## Run locally

The frontend is static. For the serverless API routes, use Vercel CLI:

```bash
npm i -g vercel
vercel dev
```

For a quick frontend-only preview, serve the directory with any static server, but tenant license checks require Vercel's function runtime.

## Vercel setup

1. Import the repository into Vercel.
2. Add `GUMROAD_PRODUCT_ID` in Project Settings → Environment Variables.
3. Replace the sample `gumroadLicenseKey` in each paid tenant config. Never put this key in `app.js` or a public client config.
4. Set each tenant's `calLink` to a Cal.com event path or full URL.
5. Use `/` for the demo or `/?id=lonestar-roofing` for a licensed tenant.

`api/config.js` strips `gumroadLicenseKey` before returning config to the browser. `api/check-license.js` reads it server-side and caches the license result for six hours as requested.

## Important limitations

The estimate is a marketing/demo range, not a construction quote. Production use should add a real CRM or lead store, consent and privacy notices, spam protection, server-side lead delivery, observability, and a formal tenant administration workflow.

## Deploy from the Vercel website

1. Open [Vercel](https://vercel.com/new) and sign in with GitHub.
2. Find `Perfex-3437/roofquote-engine` under **Import Git Repository**.
3. Click **Import**.
4. Keep the **Root Directory** as `./`.
5. Leave **Framework Preset** as `Other`.
6. Keep the build command as `npm run build`.
7. Leave the output directory empty.
8. Add the production environment variable:

   ```text
   GUMROAD_PRODUCT_ID=your_product_id_here
   ```

9. Click **Deploy**.

Vercel will serve `index.html` as the frontend and automatically deploy the JavaScript files inside `api/` as Node.js serverless functions. The helper module lives in `lib/`, so it is not exposed as a separate API route.

For later updates, push commits to the `main` branch. Vercel will automatically create a new deployment when the GitHub integration is connected.
