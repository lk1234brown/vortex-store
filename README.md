# VORTEX website

A simple static VORTEX storefront with:
- Current Fortnite Item Shop data from `https://fortnite-api.com/v2/shop`
- Cosmetic request form
- Supabase `public.orders` insert
- Refresh on page load and every 15 minutes

## Before publishing

1. In `config.js`, replace `YOUR_SUPABASE_PROJECT_URL` with the Supabase API URL.
2. Replace `YOUR_SUPABASE_PUBLISHABLE_KEY` with the Supabase publishable key (`sb_publishable_...` or legacy anon/public key).
3. Do not use a Supabase secret or service_role key in browser code.
4. Keep Row Level Security enabled. Public users should only be allowed to INSERT new requests, never SELECT or UPDATE orders.
5. Have a parent/guardian help manage account access and any hosting or service billing.

## GitHub upload

Upload `index.html`, `styles.css`, `app.js`, `config.js`, and this README to the root of your `vortex-store` repository. Keep all files together at the root.

## Vercel

Import the GitHub repository into Vercel. Framework preset: Other. Build command: leave blank. Output directory: `.` (or leave the default for a static site). Deploy.

## Important

- The shop feed is from an independent third-party service, not Epic Games.
- Shop data can be temporarily unavailable or change. Always verify the item in Fortnite before confirming an order.
- This form only submits an order request; it does not take payment or guarantee a gift.
- Never request a customer's Epic password or 2FA code.
- This is not an official Epic Games store and must not be presented as affiliated with Epic Games.
