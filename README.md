# TARZO TOPUP — Official Gaming Top-Up Storefront

Modern, responsive gaming top-up web application built with a **Black + Neon Purple + Neon Pink** theme, prepared for **Netlify** deployment and **Fury Store API** integration.

## Project Structure

```text
tarzo-topup/
├── index.html                          # Main storefront (deployment root)
├── styles.css                          # Black + Neon Purple + Pink responsive theme
├── app.js                              # Game selector, package rendering & WhatsApp order builder
├── netlify.toml                        # Netlify build, functions & security headers config
├── .env.example                        # Environment variable template (never commit real keys)
├── admin/
│   └── index.html                      # Admin architecture blueprint (games, packages, sync, orders)
└── netlify/
    └── functions/
        ├── fury-catalog.js             # Serverless proxy for Fury Store live catalog & prices
        └── fury-order.js               # Serverless endpoint scaffold for future automated orders
```

## Key Features & Compliance
- **Zero Fake Prices:** Never displays estimated or dummy prices. Until official Fury Store API credentials are configured, prices display cleanly as `Price Unavailable (Awaiting Fury Store API)`.
- **Direct WhatsApp Ordering:** Validates Player ID / UID and formats a clean order summary sent directly to `+94 70 448 6076` (`https://wa.me/94704486076`).
- **Secure API Architecture:** All Fury Store API credentials stay isolated in Netlify Environment Variables inside `netlify/functions/`.

## Deployment on Netlify
1. Upload the `tarzo-topup` folder (with `index.html` at the root) to GitHub or drag-and-drop directly into **Netlify Drop**.
2. Once you receive official Fury Store API documentation and credentials:
   - Go to **Netlify Dashboard → Site configuration → Environment variables**.
   - Add `FURY_STORE_API_KEY` and `FURY_STORE_BASE_URL`.
   - Update the endpoint mapping inside `netlify/functions/fury-catalog.js` according to the official Fury Store API specification and redeploy.
