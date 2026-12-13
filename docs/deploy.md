# Deploying to Vercel

This portfolio runs on **Next.js 16.5.1 (App Router)** with static page prerendering (`/`) and two serverless API Route Handlers (`/api/contact` and `/api/leetcode`).

> [!IMPORTANT]
> Do **not** add `output: "export"` to `next.config.ts`. Static HTML export disables Next.js Route Handlers (`/api/contact` and `/api/leetcode`). Deploy with standard Next.js serverless hosting on Vercel.

---

## 1. Pre-Deploy Verification

Run lint, TypeScript type checking, and the production build locally before pushing:

```bash
npm run lint && npx tsc --noEmit && npm run build
```

Expected routes from `next build`:
- `/` (`Static`)
- `/_not-found` (`Static`)
- `/api/contact` (`Dynamic`)
- `/api/leetcode` (`Dynamic`)

---

## 2. Environment Variables (Optional — Direct Contact Delivery)

By default, the contact form submits to `POST /api/contact` and falls back to copying the draft + opening `mailto:adityapraja07@gmail.com` if no mail provider key is configured.

To enable direct server-side email delivery without opening a local mail app, configure **one** of the following in **Vercel → Project Settings → Environment Variables**:

### Option A: Resend (Recommended)
| Variable | Required | Value / Example |
|---|---|---|
| `RESEND_API_KEY` | Yes | `re_xxxxxxxxxxxxx` |
| `CONTACT_FROM_EMAIL` | Optional | `Portfolio <contact@yourdomain.com>` (defaults to `Portfolio Contact <onboarding@resend.dev>`) |

> Note: With Resend's default `onboarding@resend.dev` sender, Resend only permits sending to your own verified Resend account email (`adityapraja07@gmail.com`). Verify a custom domain in Resend if you want a branded `From` address.

### Option B: Web3Forms
| Variable | Required | Value / Example |
|---|---|---|
| `WEB3FORMS_ACCESS_KEY` | Yes | `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` |

---

## 3. Deploy Method A: Vercel Dashboard (Recommended)

1. Commit and push your repository to GitHub:
   ```bash
   git add .
   git commit -m "chore: prepare portfolio for deployment"
   git push origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and import your `portfolio` GitHub repository.
3. Verify the build settings (auto-detected by Vercel):
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Install Command**: `npm install`
   - **Node.js Version**: `20.x` or `22.x` (Project Settings → General → Node.js Version)
4. Add `RESEND_API_KEY` or `WEB3FORMS_ACCESS_KEY` under **Environment Variables** (if using direct form delivery).
5. Click **Deploy**. Every future `git push` to `main` will automatically trigger a production deployment, and PRs will generate Preview URLs.

---

## 4. Deploy Method B: Vercel CLI

1. Install or run the Vercel CLI and authenticate:
   ```bash
   npx vercel login
   ```
2. Link the local workspace to a Vercel project (first time only):
   ```bash
   npx vercel link
   ```
3. Push any optional environment variables:
   ```bash
   npx vercel env add RESEND_API_KEY production
   ```
4. Deploy a preview build to test:
   ```bash
   npx vercel
   ```
5. Deploy to production:
   ```bash
   npx vercel --prod
   ```

---

## 5. Custom Domain Setup (`adityapraja.in`)

Since `studyforge.adityapraja.in` is already in use, keep its existing DNS record untouched and only configure the root (`@`) and `www` records for this portfolio.

1. Open **Vercel → Portfolio Project → Settings → Domains**.
2. Add `adityapraja.in` (Vercel will also offer to add `www.adityapraja.in` and redirect `www` → `adityapraja.in` — keep that redirect enabled).
3. Update DNS using the exact records Vercel displays in the Domains panel.

### GoDaddy DNS Steps (for `adityapraja.in`)

1. Sign in to [GoDaddy Domain Portfolio](https://dcc.godaddy.com/domains) → click **`adityapraja.in`** → open the **DNS** tab (**DNS Records**).
2. Check **Domain Forwarding** (scroll down under DNS): if **Forwarding** is active for `@` or `www`, delete/remove it so it does not override Vercel.
3. Keep default **GoDaddy Nameservers** (if you use Cloudflare nameservers instead, edit DNS records in Cloudflare rather than GoDaddy).
4. In the **DNS Records** table:
   - **Root / Apex (`@`)**: Delete any old `Parked` `A` record for `@`, then add or edit:
     - **Type**: `A`
     - **Name**: `@`
     - **Value**: `76.76.21.21` *(or the exact IPv4 address shown in Vercel → Domains)*
     - **TTL**: `Default` (`1 Hour` / `600 seconds`)
   - **WWW (`www`)**: Add or edit:
     - **Type**: `CNAME`
     - **Name**: `www`
     - **Value**: `cname.vercel-dns.com` *(or the exact CNAME target shown in Vercel → Domains)*
     - **TTL**: `Default`
   - **Verification (`TXT`, if prompted by Vercel)**: Click **Add New Record** → `TXT`, set **Name** to `_vercel` (or exact Host shown in Vercel), and paste the **Value** provided by Vercel.
   - **Keep `studyforge` untouched**: Do **not** edit or delete the existing `studyforge` record so `studyforge.adityapraja.in` stays live.
5. Go back to **Vercel → Project Settings → Domains** and click **Refresh** — HTTPS certificates provision automatically once DNS propagates (typically 2–15 minutes).
6. *(Optional)* If using Resend for `/api/contact`, you can verify `adityapraja.in` in **Resend → Domains** (by adding Resend's DKIM/SPF `TXT`/`MX` records in GoDaddy without touching `@`/`www`/`studyforge`) and set `CONTACT_FROM_EMAIL=Aditya <contact@adityapraja.in>`.

---

## 6. Post-Deploy Verification Checklist

- **Hero & TUI**: Verify `TechHalfGlobe`, `DecryptedText`, social links, and the `>_ Terminal` button (`whoami`, `about`, `projects`, `skills`, `theme gruvbox`).
- **Command Palette**: Press `Ctrl+K` (or `/`) and test section jumps and `theme` switching.
- **Projects**: Click the `Project` folder (`FolderFloat`), open a project modal, inspect both `Overview` and `Architecture` tabs, and verify `git log` entries load in `GitActivityStrip`.
- **Stats**: Confirm live GitHub metrics (`api.github.com`) and LeetCode metrics (`/api/leetcode`) populate cleanly.
- **Contact Form**: Submit a test message and confirm either direct delivery (`RESEND_API_KEY` / `WEB3FORMS_ACCESS_KEY`) or `mailto:` fallback triggers as expected.
