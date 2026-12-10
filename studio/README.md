# CyberLab Studio

The content studio for [cyberlab.boswas.co.in](https://cyberlab.boswas.co.in), built on Sanity.

| In the sidebar | What it is |
| --- | --- |
| Articles, Categories, Authors | Everything shown under **Insights** on the website. |
| Enquiries | Messages sent through the website's forms. Private. |

## Run it

```bash
npm install
npm run dev      # http://localhost:3333
npm run deploy   # publish the hosted studio after changing a schema
```

## Enquiries are private — keep them that way

The website stores each enquiry with an ID beginning `lead.`. Sanity does not
serve documents whose ID contains a dot to anonymous visitors, so enquiries are
readable only by people logged in to this studio (and by API tokens).

- Do not create enquiries by hand in the studio: those get a plain ID and
  would be publicly readable. The "new document" menu hides the option.
- Delete enquiries you no longer need. The website's privacy notice promises
  deletion within 12 months of the last contact.

## Publishing an article

1. Create the **Author** and any **Categories** first (press *Generate* on the
   category slug).
2. Create the article, fill in the summary (it is used in listings, search
   results and link previews) and publish.
3. New articles appear on the site immediately. To give a new article its own
   link-preview tags, redeploy the website — or add a Sanity webhook that calls
   a Vercel deploy hook on publish, so this happens automatically.
