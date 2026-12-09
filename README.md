# UniqueGiftNest

A lightweight affiliate-discovery website for personalized gifts. Visitors browse curated gift ideas and continue to Zazzle; this site does not process payments or manage orders.

## Website Studio

Open **/admin/** on the deployed website and sign in with the Cloudflare Pages secret named `ADMIN_PASSWORD`.

- **Page Builder:** a real visual drag-and-drop editor powered by the open-source Puck editor. Add, remove, duplicate, edit and reorder page sections; preview responsive layouts; publish each page.
- **Pages:** edit the existing Home, Shop, Wedding, Birthday, New Baby, About and Contact pages, or create/delete additional pages with their own URL slugs.
- **Products:** add, edit, activate/deactivate, feature and delete Zazzle product links; assign Wedding, Birthday or New Baby categories.
- **Blog & Guides:** create, edit, publish/unpublish and delete articles.
- **Contact Messages:** receive contact-form submissions in a private R2 inbox and reply using your email application.
- **Site Settings:** manage brand name, tagline, canonical website URL, contact email and Google Search Console verification token.
- **Media Library:** upload JPG, PNG, WEBP and GIF images (maximum 8 MB) to the private R2 bucket and use the generated same-site image paths in page, product and article fields.

The visual editor stores page layouts as JSON in R2. Publishing is immediate; it does not require a Git commit or a new Pages deployment. The initial R2 content is seeded from the existing repository content on first sign-in. The Contact page stores form submissions (name, email, topic and message) in a private R2 inbox; replies are sent from your email application. It does not send automatic email notifications. A WhatsApp button appears when a number is entered in Site Settings.

## Cloudflare Pages deployment

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Node.js: 20 or newer

Create an R2 bucket named **uniquegiftnest-media** and bind it to the Pages project with the variable name **MEDIA_BUCKET**. The binding is declared in `wrangler.toml`; confirm it is present under Pages **Settings → Bindings → R2 bucket**, for both production and preview if you use previews, then redeploy.

Add an encrypted Pages secret named **ADMIN_PASSWORD**. Use a long, unique password and never commit it to GitHub. The admin login session is HttpOnly, Secure, SameSite=Strict and expires after eight hours.

The public pages are rendered from the saved R2 content through Pages Functions. Static assets (CSS, JavaScript and the admin app) are served as static files. The content API, page rendering and media delivery require the R2 binding.


## Free-tier capacity notes

Cloudflare's published Free limits currently include:

- Pages builds: up to 500 per month. Normal page edits and product/article publishing are saved to R2 and do not trigger a build.
- Workers/Pages Functions: 100,000 invocations per day and 10 ms CPU time per request. Dynamic HTML page requests, admin API calls and R2 media requests routed through Functions share this account-level daily request allowance. Requests for static CSS, JavaScript and other assets that bypass Functions are free and unlimited.
- R2 Standard: 10 GB-month storage, 1 million Class A operations and 10 million Class B operations per month; internet egress is free.

These are account-wide limits and can change. Monitor Cloudflare usage; usage beyond the included R2 allowance can be billable. [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/) · [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/) · [R2 pricing](https://developers.cloudflare.com/r2/pricing/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)

## Domain and search

Set the canonical URL in **Site Settings**. For a later custom-domain move, update it to the new HTTPS origin and set the Pages variable `CANONICAL_HOST` to the new hostname only (no protocol). The included middleware issues permanent 301 redirects from the old host while preserving the requested path and query string.

The sitemap is generated from the current published pages and articles. The Google Search Console verification token can be entered in **Site Settings**.

## Affiliate links

Only HTTPS links on `zazzle.com` and its subdomains are rendered as product links. Add the tracked Zazzle self-promotion/affiliate URL in the product's **Zazzle affiliate URL** field. Only active products are shown publicly. The site does not accept payments or handle fulfilment.

## Local build

```bash
npm install
npm run build
```

The generated website is written to `dist/`. The initial editable content model is generated from the existing `content/pages`, `content/products`, `content/blog` and `content/settings.json` files during the build.
