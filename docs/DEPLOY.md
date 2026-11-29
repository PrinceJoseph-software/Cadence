# Deploying Cadence

Cadence is a standard Next.js app with no database and no required secrets, so it deploys to Vercel
in a few minutes. Docker instructions for self-hosting are at the end.

## Before you start

- The code is on GitHub (public or private).
- You have a Vercel account. Signing up with GitHub is easiest, because Vercel can then see your
  repositories.
- **Plans.** Vercel's free Hobby plan is for personal, non-commercial use. If Cadence will make money
  (ads, paid features, a business using it), use the Pro plan. Plan terms change, so check
  Vercel's pricing page before you launch.
- **Private repositories.** A private repository under your personal GitHub account can be deployed
  on Hobby. Repositories owned by a GitHub organization generally need a team on a paid plan.

## 1. Import the project

1. Go to **vercel.com/new** and choose **Import Git Repository**.
2. If the repository is not listed, choose **Adjust GitHub App Permissions** and give Vercel access
   to it.
3. Select **Cadence** and click **Import**.
4. Vercel detects **Next.js**. Leave the defaults:

   | Setting | Value |
   |---|---|
   | Framework preset | Next.js |
   | Root directory | `./` |
   | Build command | `npm run build` (default) |
   | Install command | `npm install` (default; it uses `package-lock.json`) |
   | Output directory | default (leave empty) |

5. **Node.js version.** Cadence needs Node 20 or newer. Vercel's default for new projects is a
   current LTS version, which is fine. You can check it under **Settings → Build and Deployment →
   Node.js Version**.

## 2. Environment variables

None are required. Add them under **Settings → Environment Variables**. They take effect on the
**next** deployment, so redeploy after changing them.

| Variable | When to set it | Example |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | When you use a custom domain. Canonical links, the sitemap, `llms.txt` and share images use it. Without it, Vercel's production domain is used automatically. | `https://cadence.example` |
| `CADENCE_API_KEYS` | To stop strangers using your API (the website itself keeps working). Comma-separated. Callers send `Authorization: Bearer <key>`. | `k_live_8f2…,k_partner_31c…` |
| `CADENCE_ALLOWED_ORIGINS` | Only if other websites should call your API from the browser. | `https://myapp.example` |
| `CADENCE_RATE_LIMIT_PER_MIN` | To change the per-IP API limit (default 60). It is per server instance; see step 5. | `30` |
| `CADENCE_TRUSTED_PROXY_HOPS` | Leave at the default `1` on Vercel. | `1` |

Generate API keys with a password manager, or with `openssl rand -hex 24`. Never commit keys to
the repository.

## 3. Deploy and check

Click **Deploy**. The build takes a couple of minutes. Then open your `*.vercel.app` address and
check:

| URL | Expect |
|---|---|
| `/` | Landing page with the opening animation |
| `/ja`, `/ar` | Landing page in Japanese, and Arabic right-to-left |
| `/workbench` | The workbench, with the guided tour on first visit |
| `/workbench?sample=group` | The sample group chat in the Group view |
| `/api/v1/health` | JSON with `"status": "ok"` |
| `/sitemap.xml`, `/robots.txt` | Both load and use your domain |
| `/llms.txt` | The plain-text summary for AI assistants |
| `/manifest.webmanifest` | The app manifest |

In Chrome on a phone or a desktop, an **Install app** button appears on the landing page. Once the
app is installed, turn on airplane mode and open it: the workbench still works.

From now on, every push to `main` deploys to production. Every other branch and pull request gets
its own preview URL.

## 4. Custom domain

1. **Settings → Domains → Add**, and type your domain (for example `cadence.example`). Add the
   `www.` version as well and let Vercel redirect one to the other.
2. Vercel shows the exact DNS records to create at your domain registrar. Typically these are an
   **A** record for the apex domain and a **CNAME** for `www`. Copy the values from the dashboard
   rather than from any guide, because Vercel may show values specific to your project.
3. Wait for the domain to show **Valid Configuration**. HTTPS is set up automatically.
4. Set `NEXT_PUBLIC_SITE_URL=https://cadence.example` and **redeploy**, so canonical links and the
   sitemap use the new domain.

## 5. Protect the API

The website runs the engine in the visitor's browser, so it does not need the API. The API only
matters if you or others call it from code.

- **Keep it private:** set `CADENCE_API_KEYS`. Requests without a valid key get `401`.
- **Rate limiting:** Cadence's built-in limiter counts per server instance, and Vercel runs many
  instances, so treat it as a backstop only. For a real limit, add a rule in Vercel's **Firewall**
  tab (for example: path starts with `/api/`, 60 requests per minute per IP). Which firewall
  features your plan includes is shown in that tab.
- **Spending:** under **Settings → Billing** (Pro), set a spend limit or alerts.

## 6. Get found on search engines

1. **Google Search Console** (search.google.com/search-console): add a **Domain** property, verify
   it with the DNS TXT record it gives you, then go to **Sitemaps** and submit
   `https://your-domain/sitemap.xml`. The sitemap lists every page in all 10 languages, linked to
   each other, so Google can show the right language to each visitor.
2. **Bing Webmaster Tools** (bing.com/webmasters): choose **Import from Google Search Console**.
   Bing also powers several AI assistants' search.
3. Share the link. Links from other sites (GitHub, Product Hunt, articles, Reddit) are what make it
   rank; the technical SEO is already done.

## 7. Deploy from the command line (optional)

```bash
npm i -g vercel
vercel login
vercel          # creates a preview deployment and links the folder to a project
vercel --prod   # deploys to production
```

`.vercelignore` keeps the Python port, tests and demo media out of command-line uploads; deployments
from GitHub ignore it.

## Troubleshooting

| Problem | Fix |
|---|---|
| The build fails on type or lint errors | Run `npm run typecheck && npm run lint && npm run build` locally and fix what they report. |
| The sitemap or canonical links show the wrong domain | Set `NEXT_PUBLIC_SITE_URL` and redeploy (it is read at build time). |
| `/en` redirects to `/` | Expected: English lives at the root so each page has one address. |
| You still see an old version after deploying | The installed app updates in the background; close and reopen it, or hard-refresh the page. |
| Changed text doesn't appear in another language | Run `npm run locales:build`, commit the regenerated files and push. CI checks this. |
| API returns `401` | `CADENCE_API_KEYS` is set: send `Authorization: Bearer <key>` or `X-API-Key: <key>`. |
| API returns `429` | The rate limit was hit; wait a minute or raise `CADENCE_RATE_LIMIT_PER_MIN`. |

## Self-hosting with Docker

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://cadence.example -t cadence .
docker run -p 3000:3000 cadence
```

The image is the Next.js standalone build, runs as a non-root user and has a health check. Put it
behind a reverse proxy that terminates HTTPS. If the proxy adds an `X-Forwarded-For` entry, keep
`CADENCE_TRUSTED_PROXY_HOPS=1`, and set it to the number of proxies if there are several.
`NEXT_PUBLIC_SITE_URL` is a **build** argument because the pages are generated when the image is
built; the `CADENCE_*` variables are read at runtime (`docker run -e CADENCE_API_KEYS=…`).
