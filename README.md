# How You Want It

Business website for **How You Want It: PC & Mobile Device Repair + Customs**.

## Business details

Phone, email, service area, and hours are kept in `site.config.ts` so they can be updated in one place.

## Local preview

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Recommended hosting: Cloudflare + GitHub

The domain `howyouwantyourtech.com` is already managed by Cloudflare. The recommended setup is to connect this repository to a Cloudflare Worker build so every push to `main` deploys automatically without a separate server.

Use these Cloudflare build settings:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy --config dist/server/wrangler.json`
- Production branch: `main`

After the first deployment, add `howyouwantyourtech.com` under the Worker's **Settings → Domains & Routes** as a custom domain.

## Production build on a private server

If self-hosting is preferred later, copy `.env.example` to `.env.production`, then run:

```bash
npm ci
npm run build
npm start
```

The default production port is `3000`. Point the domain or the server's existing reverse proxy to that port. Keep the process running with the server's preferred process manager or container platform.

## Contact requests

The site intentionally uses direct call, text, and email links, so it does not need a database, SMTP password, or third-party form service. Email requests open a visitor's configured email app.
