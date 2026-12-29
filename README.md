# CyberLab

The website of CyberLab, the security company of Boswas Group:
security audits and DPDP compliance for Indian small businesses.

Live at **https://cyberlab.boswas.co.in**

| Folder | What it is |
| --- | --- |
| [`frontend/`](frontend) | The website: React + Vite + Tailwind, prerendered to static HTML, with four small server functions. Deployed on Vercel. |
| [`studio/`](studio) | Sanity Studio: where articles are written and where website enquiries arrive. |

## What the site does

- **Company pages**: services, pricing and offers, DPDP Act guide, partner programme, Boswas Guard waitlist, about, contact, legal. Service names, contact details and the founder's credentials match the [Boswas Group website](https://www.boswas.co.in).
- **Cyber news** (`/news`): live cybercrime and security headlines merged from public RSS feeds of Indian and international publishers, sorted into topics.
- **Nine free tools** (`/tools`), none of which needs a sign-up:

  | Tool | Address | Where it runs |
  | --- | --- | --- |
  | Combined security & DPDP check: runs both server checks together with one scorecard, top priority fixes, share link and printable PDF | `/tools/combined-check` | Our server (`api/check.js` + `api/dpdp-scan.js`) |
  | Website security check: HTTPS, certificate, TLS version, security headers, SPF, DKIM, DMARC, MTA-STS, CAA, security.txt, graded A to F | `/tools/security-check` | Our server (`api/check.js`) |
  | DPDP website check: reads the home page and privacy notice and reports which things the DPDP Act expects are there (notice contents, consent prompt, trackers, forms) | `/tools/dpdp-website-check` | Our server (`api/dpdp-scan.js`) |
  | DPDP readiness self-check: 13 questions and a score | `/tools/dpdp-readiness` | Visitor's browser |
  | Privacy notice builder: a plain-language draft from a few answers | `/tools/privacy-notice` | Visitor's browser |
  | Breach response planner: the 72-hour deadline, CERT-In 6-hour clock, interactive checklist, PDF pack and draft notices | `/tools/breach-response` | Visitor's browser |
  | Vendor contract checklist: DPDP Section 8(2) & Rule 6 clause review, vendor confirmation email and starter addendum | `/tools/vendor-clauses` | Visitor's browser |
  | Suspicious link checker: where a link really goes and the signs of a scam | `/tools/link-check` | Visitor's browser |
  | Password strength: estimated time to guess, what gives it away, and a passphrase and password generator | `/tools/password-strength` | Visitor's browser |

  The five browser tools send nothing to any server. The old addresses `/free-check` and `/dpdp/readiness-check` forward to the new ones.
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
| `npm test` | Unit tests for the server functions and for the logic behind the tools. |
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
| The list of free tools and their descriptions | `frontend/src/content/tools.js` |
| Privacy notice builder: options and wording of the draft | `frontend/src/lib/notice.js` |
| Breach planner: steps and draft notices | `frontend/src/lib/breach.js` |
| Link checker: brand list and warning signs | `frontend/src/lib/linkcheck.js` |
| Copy-paste fixes shown under a finding (DNS records, server headers) | `frontend/src/lib/fixes.js` |
| Domain endings such as `co.in` that count as one unit | `frontend/api/_lib/registrable.js` |
| Colours, fonts, glass and neon effects | `frontend/src/styles/index.css` |
| The logo | `frontend/src/components/ui/Logo.jsx`, `frontend/public/favicon.svg`, `frontend/public/logo-mark.svg` |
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

### Design

The look follows three references: Apple's large type, black stages and frosted glass; Microsoft Fluent's soft surfaces and the light that follows the pointer across cards; and Google's neon gradients, used sparingly on the main call to action. It is all plain CSS in `src/styles/index.css` (`glass`, `neon`, `text-neon`, `aurora`, `[data-reveal]`), with no animation library. Visitors who ask their device for reduced motion get a still page.

Text uses the visitor's own system font (San Francisco on Apple devices, Segoe UI on Windows, Roboto on Android), so no font has to download before the page can be read. A self-hosted copy of Inter is the fallback.

### Prerendering and loading

`npm run build` renders every route in `src/pages/registry.js` to its own HTML file with its own title, description, canonical link, Open Graph tags and structured data. Search engines and link previews get real content; the browser then takes over as a single-page app.

- Each page's code is a separate file, loaded only when that page is opened. The prerendered HTML names the files its page needs (`modulepreload`), so they download in parallel with the main script.
- Articles get their head tags written at build time (fetched from Sanity); their body renders in the browser. Articles published after the last deploy still work through `shell.html`.
- Unknown addresses get `404.html` with a real 404 status.
- To add a page: add it to `loaders` and `ROUTES` in `src/pages/registry.js`, and to `src/routes.js` if it should be prerendered and listed in the sitemap.

### Cyber news (`api/news.js`)

Fetches every feed in `api/_lib/feeds.js` in parallel with a timeout, converts each item to plain text, drops duplicates, tags topics by keyword and returns one newest-first list. A publisher can have several feeds (for example its cybercrime and data-breach sections). A story is marked as India news only when its own text says so, not because of where the publisher is based. A feed that is down or slow is skipped and shown as "unavailable"; the rest still appear. All eleven publishers were fetched successfully on 11 December 2026. The response is cached by the CDN for 10 minutes, so publishers are contacted a few times an hour at most. Only the headline, a short excerpt and a link to the original are shown, with the publisher named.

### Website security check (`api/check.js`)

Reads public DNS records (MX, SPF, DMARC, DKIM at the common selectors, MTA-STS, CAA), makes one ordinary request to the site's front page to read its response headers and certificate, and asks for `/.well-known/security.txt`. It never scans ports or sends payloads. DKIM can only be confirmed, never ruled out, from outside: a domain may use a selector name the check does not try, so "not found" is shown as information, not as a failure.

**Names under the main domain.** Email belongs to the organisation's domain, not to every name under it. When a visitor types `www.example.in` or `shop.example.in` and that name has no mail records of its own, the email checks run for `example.in`, and the report says so. A subdomain that does send or receive mail is checked in its own right; if it has no DMARC record, the main domain's applies (its `sp=` tag, or `p=` when there is none), as mail servers themselves do. Without this, the same business scored A as `example.in` and D as `www.example.in`. Which part of a name is "the main domain" is decided by `api/_lib/registrable.js`, a short list of endings such as `co.in`; add an ending there if a customer's is missing.

**Copy-paste fixes.** A finding can come with a ready-made DNS record or server setting (`src/lib/fixes.js`). People paste these into live DNS, so three rules hold: build on the record that is already published instead of replacing it (existing SPF senders are always kept), never suggest a weaker setting than the one in place (a DMARC policy is only ever tightened), and show nothing at all when the right fix needs a person's judgement (an SPF record over its lookup limit, for example). A CAA record names the certificate authority the site actually uses, with a warning that leaving one out blocks renewals.

### DPDP website check (`api/dpdp-scan.js`)

Makes at most four ordinary page requests: the home page, the privacy notice it links to, and the two usual addresses for a notice if no link is found. It then reports:

- whether a notice exists, is linked from the home page, and says what the Act expects it to say (what is collected and why, how to withdraw consent, how to see, correct or erase data, how to complain, a contact, how long data is kept, who it is shared with);
- which advertising and analytics tools the page loads, and whether a consent prompt is present;
- whether forms that ask for personal details carry a consent line or a link to the notice;
- a few security safeguards visible from outside.

It finds signals, not compliance. It cannot tell whether a notice is true, whether trackers really wait for consent, or what happens to data after it is collected, and the result page says so. Pages drawn entirely by JavaScript give it little to read; the report is marked as partial when that happens. The detection rules are in `api/_lib/dpdp-site.js`.

Both functions connect to a hostname typed by a visitor, so they are guarded against server-side request forgery: only public domain names are accepted, every address the name resolves to must be a public IP (checked at connect time, so DNS rebinding cannot bypass it), redirects are re-validated hop by hop, ports are fixed and the amount read from any page is capped. See `api/_lib/netguard.js` and `api/_lib/probe.js`.

### Passphrase generator (`src/lib/password.js`)

A passphrase is only as strong as the number of words in it times the size of the list they are drawn from. The generator draws six words, using the browser's cryptographic random source, from the Electronic Frontier Foundation's large word list (7,776 words, `src/lib/wordlist.js`, Creative Commons Attribution 3.0 US, https://www.eff.org/dice): about 78 bits, which the page states exactly instead of estimating. The list is a separate file that the password page fetches in the background, so the generator also works after the visitor goes offline. Do not shorten the list: four words from a list of 96 look long but can be guessed in a fraction of a second. The strength meter counts a passphrase by its words, not its letters, for the same reason.

### Enquiries (`api/lead.js`)

- Accepts JSON only, from this site's own origin only.
- Validates and trims every field on the server; unknown fields are dropped.
- Stores a Sanity document whose ID starts with `lead.`. Sanity does not serve documents with a dot in their ID to anonymous visitors, so enquiries are private even though the dataset is public. They appear under **Enquiries** in the studio.
- Stores what the visitor typed and nothing else: no IP address, no browser details.
- A honeypot field and a timing check stop simple bots; a per-IP limit slows repeat submissions. For hard limits, add a Vercel Firewall rate-limit rule on `/api/*`.

To confirm privacy after the first real enquiry, open this address in a private browser window; it must return an empty list:
`https://k6ix4pv9.api.sanity.io/v2024-06-01/data/query/production?query=*[_type=="lead"]`

### Security headers

Set in `frontend/vercel.json`: a strict Content-Security-Policy (no inline scripts, no third-party scripts), HSTS, `nosniff`, frame blocking, a locked-down Permissions-Policy. The fallback font is self-hosted and there are no analytics or tracking scripts.

## Before promoting the site

A short list of things only the business can decide:

- [ ] Confirm the **prices and offers** in `frontend/src/content/pricing.js`. The audit prices follow the ₹15,000–₹50,000 range in the growth plan; the discount percentages, the referral amount and the end dates are starting suggestions.
- [ ] Read the **privacy notice and terms** in `frontend/src/pages/Legal.jsx`. They contain commitments (reply within 30 days, delete unused enquiries within 12 months) that you must be willing to keep.
- [ ] Set `SANITY_WRITE_TOKEN` in Vercel and send a test enquiry.
- [ ] Check that `contact@boswas.co.in` and the phone number in `frontend/src/config/site.js` are the ones CyberLab enquiries should go to. They are copied from the Boswas Group website. Add a WhatsApp number there if you want one shown.
- [ ] Look at `/news` now and then: a publisher marked "unavailable" in the **Publishers** list for more than a day has probably moved its feed; fix or remove it in `api/_lib/feeds.js`.
- [ ] Have the DPDP guide, the wording of the **privacy notice builder** (`frontend/src/lib/notice.js`) and the **breach planner's draft notices** (`frontend/src/lib/breach.js`) read by someone legally qualified. Visitors will copy these drafts into their own documents.
- [ ] Run both website checks on your own domains after the first deploy. They cannot be exercised end to end before that, because they need a server with open internet access.
