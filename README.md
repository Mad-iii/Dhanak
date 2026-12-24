# Dhanak

A desi pop accessories store: browse the catalogue, sign in with Google or email, and order with cash on delivery.

Live site: https://dhanak.vercel.app

## How it works

- **Storefront:** React, Vite and Tailwind CSS, hosted on Vercel.
- **Sign-in:** Supabase Auth (Google and email).
- **Products, orders and reviews:** come from and go to [Owner-portal](https://github.com/Mad-iii/Owner-portal), the store owner's dashboard.
- **Server routes:** `api/` holds small Vercel functions that talk to the portal, so its secrets never reach the browser. An order is accepted only from a signed-in shopper.

## Architecture

```mermaid
flowchart LR
    S[Shopper] --> W[Dhanak storefront]
    W <--> A[Supabase Auth<br/>Google or email]
    W -->|browse products| P[Owner Portal]
    W -->|order with sign-in token| O[api/orders]
    O -->|check the shopper| A
    O -->|secret stays on the server| P
    P --> D[(Database)]
```

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

`npm run dev` starts `server.ts`, which serves the site and the API routes. It does not read `.env.local` for the server-only values, so set those in your shell.

| Variable | Used for |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Sign-in |
| `VITE_PORTAL_URL`, `VITE_STORE_SLUG`, `VITE_STORE_ID` | Which portal and store to use |
| `INGEST_SECRET`, `STORE_ID` | Sending orders to the portal (server only) |
| `DHANAK_API_SECRET` | Submitting reviews (server only) |
| `OWNER_PORTAL_URL` | Portal address for the server routes (optional) |
| `SAFEPAY_SECRET_KEY` | Safepay sandbox payments, local only |

Never give a server-only value a `VITE_` prefix: Vite puts those in the public JavaScript.

## Scripts

- `npm run build` builds the site into `dist/`
- `npm run lint` checks types

## Not finished

Card and online banking payments are hidden at checkout until Safepay is set up on the live site.

## License

MIT. See [LICENSE](LICENSE).
