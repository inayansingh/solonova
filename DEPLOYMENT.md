# SoloNova Deployment Guide

**Target Deployment:** GitHub Repository (`https://github.com/inayansingh/solonova`) → Vercel (`https://solonovaai.vercel.app`)  
**Custom Domain (Future):** `solonova.ai` (connect only after domain purchase and authorisation)

> [!IMPORTANT]
> **Commercial Terms Check:** Vercel's **Hobby** tier is restricted to personal, non-commercial projects. Before opening SoloNova to commercial customers or paid traffic, upgrade the Vercel project to **Vercel Pro** (and review **Supabase Pro** for commercial backups and no auto-pausing).

---

## 1. Create GitHub Repository & Push Code

Since `gh` CLI is not installed locally and no `origin` remote is configured yet:

1. Create a new **private** repository named `solonova` on GitHub (`https://github.com/new`).
2. Add the remote and push `main` from `/Users/nayansingh/Desktop/SoloNova`:
   ```bash
   git remote add origin https://github.com/<your-username>/solonova.git
   git push -u origin main
   ```
3. Confirm `.env.local` is **not** committed (`git status` must never show `.env.local`).

---

## 2. Create & Configure Vercel Project (`solonova.vercel.app`)

1. In Vercel Dashboard → **Add New → Project**, import the `solonova` GitHub repository.
2. Set Project Name to `solonova` (so the default deployment URL is `https://solonova.vercel.app`).
3. Framework Preset: **Next.js** (Build Command: `npm run build`, Install Command: `npm install`).
4. Add the following **Environment Variables** in Vercel Project Settings (Production & Preview):

| Variable | Value / Source |
|---|---|
| `NEXT_PUBLIC_APP_NAME` | `SoloNova` |
| `NEXT_PUBLIC_APP_URL` | `https://solonovaai.vercel.app` |
| `NEXT_PUBLIC_DEMO_MODE` | `true` (until live verification providers are connected) |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xelcuvlhkivljhtdqvra.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | From `.env.local` |
| `SUPABASE_SERVICE_ROLE_KEY` | From `.env.local` (mark as Sensitive) |
| `VERIFICATION_PROVIDER` | `demo` |
| `GSTIN_PROVIDER` | `demo` |
| `AI_PROVIDER` | `none` |

5. Deploy and verify `https://solonovaai.vercel.app/api/health` returns HTTP `200`.

---

## 3. Supabase Production Auth Configuration

In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://solonovaai.vercel.app`
- **Additional Redirect URLs:**
  - `https://solonovaai.vercel.app/auth/callback`
  - `https://solonovaai.vercel.app/reset-password`
  - `http://localhost:3000/auth/callback`

---

## 4. Launch Readiness Checklist

- [x] All 8 SQL migrations (`20261221000001` through `20261221000008`) applied in Supabase SQL Editor and verified via REST/RLS checks
- [x] `npm test` (10/10), `npm run typecheck`, `npm run lint`, and `npm run build` (42 routes + middleware) passing
- [x] `.env.local` gitignored and `.env.example` free of secrets
- [x] `PRODUCTION_QA_REPORT.md`, `PRODUCTION_READINESS_CHECKLIST.md`, and `RELEASE_NOTES.md` updated
- [ ] Push `qa/production-readiness` / merge to `main` on `https://github.com/inayansingh/solonova`
- [ ] Verify preview deployment & promote to production on `https://solonovaai.vercel.app`
- [ ] Confirm `https://solonovaai.vercel.app/auth/callback` is listed in Supabase Auth Redirect URLs
- [ ] Verify `/register`, `/login`, `/onboarding/role`, `/creator/onboarding`, `/business/onboarding`, `/intelligence`, and `/admin` on `https://solonovaai.vercel.app`
- [ ] Assign initial `admin` role in `public.user_roles` via Supabase SQL Editor for internal operator account
- [ ] Confirm Vercel Pro & Supabase Pro billing before commercial launch; connect `solonova.ai` when authorised
