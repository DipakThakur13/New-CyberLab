# CyberLab

The website of CyberLab, the security company of Boswas Group:
security audits and DPDP compliance for Indian small businesses.

Live at **https://cyberlab.boswas.co.in**

| Folder | What it is |
| --- | --- |
| [`frontend/`](frontend) | The website: React + Vite + Tailwind, prerendered to static HTML, with three small server functions. Deployed on Vercel. |
| [`studio/`](studio) | Sanity Studio: where articles are written and where website enquiries arrive. |

## What the site does

- **Company pages**: services, pricing and offers, DPDP Act guide, partner programme, Boswas Guard waitlist, about, contact, legal. Service names, contact details and the founder's credentials match the [Boswas Group website](https://www.boswas.co.in).
- **Cyber news** (`/news`): live cybercrime and security headlines merged from public RSS feeds of Indian and international publishers, sorted into topics.
- **Free instant check** (`/free-check`): a visitor types a domain and gets a plain-language report on HTTPS, security headers, SPF and DMARC. Passive only.
- **DPDP readiness self-check** (`/dpdp/readiness-check`): 13 questions, scored in the browser.
- **Insights** (`/articles`): the team's own guides, written in Sanity.
- **Enquiry forms** on most pages, stored privately in Sanity.

## Run it locally

```bash
cd frontend
npm install
cp .env.example .env.local   # optional: only needed to store enquiries
npm run dev                  # http://localhost:5173, API functions included
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload. The `/api` functions run too. |
| `npm run build` | Production build into `dist/`: client bundle, then every page prerendered to HTML, plus `sitemap.xml`. |
| `npm run preview` | Serves `dist/` the way Vercel does (same redirects, rewrites and security headers) on port 4173. |
| `npm test` | Unit tests for the server functions. |
| `npm run lint` | ESLint. |
| `npm run check` | Lint, test and build in one go. Run this before pushing. |

## Things you will want to change

Everything a non-developer might edit lives in a handful of plain files:

| To change… | Edit |
| --- | --- |
| Prices, audit plans, **offers and offer codes**, payment terms | `frontend/src/content/pricing.js` |
| Service descriptions, industries, process steps | `frontend/src/content/services.js` |
| DPDP guide text, timeline, penalties, checklist, FAQ | `frontend/src/content/dpdp.js` |
| Readiness-check questions and scoring | `frontend/src/content/assessment.js` |
| Contact email, phone, WhatsApp, social links, the DPDP deadline date | `frontend/src/config/site.js` |
| News sources | `frontend/api/_lib/feeds.js` |
| News topics and keywords | `frontend/api/_lib/classify.js` |
| Menu and footer links | `frontend/src/content/nav.js` |
| Privacy notice, terms, disclosure policy | `frontend/src/pages/Legal.jsx` |

An offer with an `endsAt` date disappears from the site by itself after that moment.

## Deploying (Vercel)

The Vercel project's **Root Directory** is `frontend`. `frontend/vercel.json` sets the build command, output folder, redirects and security headers. A push to `main` deploys to production.

Environment variables (Project Settings → Environment Variables):

| Variable | Needed? | Purpose |
| --- | --- | --- |
| `SANITY_WRITE_TOKEN` | **Yes, for the forms to deliver** | A Sanity API token with *Editor* rights. The enquiry function uses it to store each enquiry. Server-side only. |
| `LEAD_WEBHOOK_URL` | Optional | Slack/Discord/Zapier incoming-webhook URL. Gets a short message for every enquiry. |
| `VITE_SANITY_PROJECT_ID`, `VITE_SANITY_DATASET` | Optional | Default to `k6ix4pv9` / `production`. |
| `ALLOWED_ORIGINS` | Optional | Extra origins allowed to post the forms (comma separated). |

Until `SANITY_WRITE_TOKEN` (or the webhook) is set, the forms cannot deliver. They say so honestly and offer the visitor a ready-written email instead, so no enquiry is silently lost.

After changing a schema in `studio/`, run `npm run deploy` there to update the hosted studio.

### Articles and local development

The browser reads articles straight from Sanity, and Sanity only answers websites on its allow-list. At the moment that list holds `https://cyberlab.boswas.co.in` only, so on `localhost` and on Vercel preview addresses the article pages show "could not be loaded". To see articles locally, add `http://localhost:5173` (and `http://localhost:4173` for `npm run preview`) under **API → CORS origins** in the Sanity project settings. Do not tick "Allow credentials".

## How the pieces work

### Prerendering

`npm run build` renders every route in `src/routes.js` to its own HTML file with its own title, description, canonical link, Open Graph tags and structured data. Search engines and link previews get real content; the browser then takes over as a single-page app.

- Articles get their head tags written at build time (fetched from Sanity); their body renders in the browser. Articles published after the last deploy still work through `shell.html`.
- Unknown addresses get `404.html` with a real 404 status.

### Cyber news (`api/news.js`)

Fetches every feed in `api/_lib/feeds.js` in parallel with a timeout, converts each item to plain text, drops duplicates, tags topics by keyword and returns one newest-first list. A publisher can have several feeds (for example its cybercrime and data-breach sections). A story is marked as India news only when its own text says so, not because of where the publisher is based. A feed that is down or slow is skipped and shown as "unavailable"; the rest still appear. All eleven publishers were fetched successfully on 11 December 2026. The response is cached by the CDN for 10 minutes, so publishers are contacted a few times an hour at most. Only the headline, a short excerpt and a link to the original are shown, with the publisher named.

### Instant check (`api/check.js`)

Reads public DNS records (MX, SPF, DMARC) and makes one ordinary request to the site's front page to read its response headers and certificate. It never scans ports or sends payloads.

Because the function connects to a hostname typed by a visitor, it is guarded against server-side request forgery: only public domain names are accepted, every address the name resolves to must be a public IP (checked at connect time, so DNS rebinding cannot bypass it), redirects are re-validated hop by hop, and ports are fixed. See `api/_lib/netguard.js`.

### Enquiries (`api/lead.js`)

- Accepts JSON only, from this site's own origin only.
- Validates and trims every field on the server; unknown fields are dropped.
- Stores a Sanity document whose ID starts with `lead.`. Sanity does not serve documents with a dot in their ID to anonymous visitors, so enquiries are private even though the dataset is public. They appear under **Enquiries** in the studio.
- Stores what the visitor typed and nothing else: no IP address, no browser details.
- A honeypot field and a timing check stop simple bots; a per-IP limit slows repeat submissions. For hard limits, add a Vercel Firewall rate-limit rule on `/api/*`.

To confirm privacy after the first real enquiry, open this address in a private browser window; it must return an empty list:
`https://k6ix4pv9.api.sanity.io/v2024-06-01/data/query/production?query=*[_type=="lead"]`

### Security headers

Set in `frontend/vercel.json`: a strict Content-Security-Policy (no inline scripts, no third-party scripts), HSTS, `nosniff`, frame blocking, a locked-down Permissions-Policy. Fonts are self-hosted and there are no analytics or tracking scripts.

## Before promoting the site

A short list of things only the business can decide:

- [ ] Confirm the **prices and offers** in `frontend/src/content/pricing.js`. The audit prices follow the ₹15,000–₹50,000 range in the growth plan; the discount percentages, the referral amount and the end dates are starting suggestions.
- [ ] Read the **privacy notice and terms** in `frontend/src/pages/Legal.jsx`. They contain commitments (reply within 30 days, delete unused enquiries within 12 months) that you must be willing to keep.
- [ ] Set `SANITY_WRITE_TOKEN` in Vercel and send a test enquiry.
- [ ] Check that `contact@boswas.co.in` and the phone number in `frontend/src/config/site.js` are the ones CyberLab enquiries should go to. They are copied from the Boswas Group website. Add a WhatsApp number there if you want one shown.
- [ ] Look at `/news` now and then: a publisher marked "unavailable" in the **Publishers** list for more than a day has probably moved its feed; fix or remove it in `api/_lib/feeds.js`.
- [ ] Have the DPDP guide read by someone legally qualified before relying on it in sales conversations.
