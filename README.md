# MarketingPop — website

Creative marketing agency website: React 19 + TypeScript + Vite, Tailwind CSS v4, Framer Motion,
Three.js (React Three Fiber) for the soft-3D scenes, Lenis smooth scroll.

Pages: Home · About · Services (5 service pages) · Contact · Mini Marketing Game.
All "contact" buttons, the contact form and the game result open WhatsApp with a prefilled message.

---

## Deploy to Vercel

**Requirements:** a free Vercel account. Node.js 20.19+ only if you want to run it locally.

### Option A — Upload with Git (recommended)
1. Create a new repository on GitHub and upload the contents of this folder (not the ZIP itself).
2. In Vercel: **Add New → Project → Import** the repository.
3. Vercel detects **Vite** automatically (settings are also in `vercel.json`):
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: `dist`
4. Click **Deploy**. Your site is live at `https://<project>.vercel.app`.

### Option B — Vercel CLI (no GitHub)
```bash
npm i -g vercel
cd marketingpop
vercel          # first deploy (preview)
vercel --prod   # production
```

### Custom domain
Vercel → Project → **Settings → Domains** → add your domain and follow the DNS instructions.

---

## Run locally
```bash
npm ci            # install exact dependency versions from package-lock.json
npm run dev       # http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build at http://localhost:4173
```

## Change the WhatsApp number
Default: **918448646690** (in `src/config.ts`). To change it without editing code, set the
environment variable `VITE_WHATSAPP_NUMBER` (digits only, with country code — see `.env.example`).
On Vercel: Settings → Environment Variables → add it → redeploy.

## Where things are
| Path | What it is |
|---|---|
| `index.html` | Page shell, fonts (Google Fonts: Anton, Archivo, Inter), favicon |
| `src/main.tsx`, `src/App.tsx` | App entry, routes (hash routing: `/#/about` etc.), page transitions |
| `src/index.css` | Brand colours, fonts, soft-3D surface styles, animations |
| `src/config.ts` | WhatsApp number, brand name, default message |
| `src/data/services.ts` | All service page copy (headlines, lists, buttons) |
| `src/data/faq.ts` | FAQ questions and answers |
| `src/data/game.ts` | Mini Marketing Game problems, diagnoses and WhatsApp message |
| `src/pages/` | Home, About, Services, ServicePage, Contact, Game |
| `src/components/home/` | Homepage sections (hero, services showcase, finder, philosophy, FAQ, final CTA) |
| `src/components/three/` | 3D scenes (Three.js / React Three Fiber) — shapes are built in code, no model files |
| `src/components/characters/Mascot.tsx` | POP the mascot and its poses |
| `src/components/ui/` | Buttons, loader, cursor, smooth scroll, logo, motion helpers |
| `public/brand/` | Mascot and logo images used by the site (background removed) |
| `public/favicon.png` | Browser tab icon |
| `brand-src/` | Original uploaded mascot/logo files (source for `public/brand/`) |
| `scripts/process-brand.mjs` | Re-generates `public/brand/` from `brand-src/` (`npm run brand`, uses `sharp`) |

## Notes
- Hash routing (`/#/contact`) means every page works on any static host with no rewrite rules.
- 3D scenes fall back gracefully when WebGL is unavailable; animations respect
  "reduce motion" system settings.
- `sharp` is an optional dependency used only by `scripts/process-brand.mjs`, never by the website build.
