# Chaeulso Baileys — Documentation site

Docs for [`@chaeulso/baileys`](https://github.com/chaeulso/baileys). Next.js (App Router), fully static, purple/pink/black theme.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build      # outputs a static site to out/
```

## Deploy to Vercel

The project is already a static export — Vercel detects Next.js automatically.

1. Push this folder to a git repository (GitHub/GitLab/Bitbucket).
2. In Vercel: **Add New → Project → Import**.
3. Framework is auto-detected as **Next.js**; leave the defaults (`Build: next build`, no Output override needed).
4. Deploy.

No environment variables, no server runtime, no `vercel.json` required.

### Deploy without git

```bash
npm run build
npx vercel deploy --prebuilt   # or: vercel deploy out --prod
```

Dropping the `out/` directory onto any static host works too — it's plain HTML/CSS/JS.
