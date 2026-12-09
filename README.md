# UniqueGiftNest

A lightweight affiliate-discovery website for personalized gifts. Visitors browse curated gift ideas and continue to Zazzle; this site does not process payments or manage orders.

## Content management

The repository is configured for [Pages CMS](https://app.pagescms.org/). Sign in with GitHub, authorize the repository, then open it in Pages CMS.

- **Products:** create, edit, activate/deactivate and delete gift listings.
- **Website pages:** edit page copy, visibility and SEO fields.
- **Blog:** create gift guides, control publication and edit SEO fields.
- **Site settings:** brand, tagline, canonical URL, contact email and Google Search Console verification token.

Each save is committed to GitHub. Cloudflare Pages can automatically rebuild from commits on the production branch.

## Cloudflare Pages deployment

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Node.js: 20 or newer
- Set `SITE_URL` to the final public origin after deployment (for example, `https://uniquegiftnest-site.pages.dev`). For a later custom-domain move, set `SITE_URL` to the new origin and add `CANONICAL_HOST` as the new hostname only (no protocol). The included Pages middleware then issues permanent 301 redirects from the old host while preserving each path and query string; rebuild after changing `SITE_URL`.

The build generates Home, Shop, Wedding, Birthday, New Baby, About, Blog and Contact pages, plus canonical tags, robots.txt and sitemap.xml.

## R2 media library

A private upload tool is included at **/admin/media/**. It uploads JPG, PNG, WEBP and GIF images (maximum 8 MB) to an R2 bucket and serves them through same-origin URLs such as `/media/uploads/2026/12/<id>.webp`. SVG uploads are rejected. The R2 bucket is private; visitors receive images through the Pages Function route.

The R2 binding is already declared in `wrangler.toml` as `MEDIA_BUCKET`, pointing to a bucket named **uniquegiftnest-media**. Create that bucket in Cloudflare R2 before the first Pages deployment; Wrangler will attach the binding during deployment. After creating the Pages project, add an encrypted Pages secret named **ADMIN_PASSWORD** (use a long, unique password; never put it in this repository), then redeploy so the Functions receive the secret.

Then open `/admin/media/`, sign in, upload an image and copy its returned path into the product **R2 image path** or blog **R2 cover image path** field in Pages CMS. The session cookie is HttpOnly, Secure, SameSite=Strict and expires after eight hours.

The static website can build without Cloudflare credentials. The media endpoints require the named R2 bucket and the `ADMIN_PASSWORD` secret to be configured in Cloudflare.

## Affiliate links

Only HTTPS links on `zazzle.com` and its subdomains are rendered as product links. Add the tracked Zazzle self-promotion/affiliate URL in the product's **Zazzle affiliate URL** field. Products appear publicly only when **Active** is enabled. The site does not accept payments or handle fulfilment.

## Local build

```bash
npm run build
```

The generated website is written to `dist/`; source content remains in `content/`.
