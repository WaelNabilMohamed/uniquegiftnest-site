# UniqueGiftNest

A lightweight affiliate-discovery website for personalized gifts. Visitors browse curated gift ideas and continue to Zazzle; this site does not process payments or manage orders.

## Content management

Open **/admin/** on the deployed website to use **Sveltia CMS**.

- **Products:** create, edit, publish, feature, sort and remove Zazzle products; manage category, description, product image and tracked Zazzle URL.
- **Website Pages:** edit the existing Shop, Wedding, Birthday, New Baby, About and Contact pages, including headings, page copy and SEO title/description.
- **Blog & Gift Guides:** create, edit, publish/unpublish and delete articles with cover images and SEO fields.
- **Site Settings:** manage the brand, tagline, homepage hero and about content, canonical URL, contact email and Google Search Console verification.
- **Images:** upload and select images in the CMS. Files are stored in `assets/uploads` in the GitHub repository. The separate **/admin/media/** tool remains available for uploads to the Cloudflare R2 media bucket.

### Sign-in

Sveltia CMS uses the GitHub backend and the production branch `cloudflare-mvp`. On the sign-in screen choose **Sign in with GitHub token** and paste a fine-grained GitHub personal access token restricted to this repository, with **Contents: Read and write** permission and Metadata read access. The token stays in the browser; never put it in this repository or in a public config file.

This token-based sign-in avoids requiring a paid service or another server. A dedicated OAuth authenticator can be added later if multiple editors need a simpler sign-in.

### Publishing

Sveltia CMS commits content changes directly to `cloudflare-mvp`. Cloudflare Pages then builds and deploys the updated site through its existing Git integration. Changes reach the live site after that deployment succeeds.

## Cloudflare Pages deployment

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Node.js: 20 or newer
- Production branch: `cloudflare-mvp`

Create an R2 bucket named **uniquegiftnest-media** and bind it to the Pages project with the variable name **MEDIA_BUCKET**. The binding is declared in `wrangler.toml`; confirm it is present under Pages **Settings → Bindings → R2 bucket** for production and preview if previews are used.

Keep the encrypted Pages secret **ADMIN_PASSWORD** for the separate R2 Media Library at `/admin/media/`. Use a long, unique password and never commit it to GitHub.

## Free-tier notes

CMS content edits commit to GitHub and trigger the existing Pages build/deploy pipeline, so repeated edits can use the monthly Pages build allowance. Monitor current Cloudflare usage and limits:
- [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [R2 pricing](https://developers.cloudflare.com/r2/pricing/)

## Domain and search

Set the canonical URL in **Site Settings**. For a later custom-domain move, update it to the new HTTPS origin and set the Pages variable `CANONICAL_HOST` to the new hostname only (no protocol).

The sitemap is generated from the current published pages and articles. Enter the Google Search Console verification token in **Site Settings**.

## Affiliate links

Only HTTPS links on `zazzle.com` and its subdomains are rendered as product links. Add the tracked Zazzle self-promotion/affiliate URL in the product's **Zazzle Affiliate URL** field. Only active products are shown publicly. The site does not accept payments or handle fulfilment.

## Local build

```bash
npm install
npm run build
```

The generated website is written to `dist/`.
