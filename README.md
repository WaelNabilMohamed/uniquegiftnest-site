# UniqueGiftNest

A clean rebuild of the UniqueGiftNest affiliate storefront.

## Stack

- Astro static site generator.
- Sveltia CMS for content editing through GitHub.
- Cloudflare R2 for product and editorial images.
- Cloudflare Pages for static hosting.

This is an affiliate catalog: product links open Zazzle. There is no cart, checkout, payment, or shipping system.

## Local development

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev
```

## Validation and production build

```sh
npm run check
npm run build
```

The production output is `dist/`.

## CMS

Open `/admin/` after deployment. The CMS stores content in this repository on the `rebuild-from-zero` branch.

Before first use, update `public/admin/config.yml`:

- `backend.repo` and `backend.branch` must match the GitHub repository and publishing branch.
- Replace the R2 access key ID, Cloudflare account ID, and public media URL placeholders.
- Never put the R2 secret access key in Git. The CMS asks for it during the R2 media connection flow.

The CMS manages:
- Products, Zazzle affiliate URLs, galleries, product descriptions and SEO fields.
- Blog posts and SEO fields.
- Pages and reorderable homepage sections.
- Navigation, footer text and the WhatsApp contact number.

The contact form opens a pre-filled WhatsApp message. Add the WhatsApp number in international format using digits only (country code included, no plus sign or spaces) under **Site Settings → Global Settings**.

## Cloudflare Pages deployment

Create or connect a Pages project from this GitHub repository. Use:

- Framework preset: Astro (or None).
- Build command: `npm run build`.
- Build output directory: `dist`.
- Node.js: 22.23.4 or newer.

Use the `rebuild-from-zero` branch for preview deployment until the new site is reviewed and accepted. Do not replace the existing live LXI site before that review.

## Cloudflare R2

The bucket name configured for this project is `uniquegiftnest-media`. The media library uses the R2 S3-compatible API. Keep the secret access key private. Configure the bucket's public media URL and CORS policy in Cloudflare before using image uploads from the CMS.

Product images are organized under a product-specific prefix so each product's main image and gallery stay together.

## Content folders

- `src/content/products/`: Zazzle affiliate products.
- `src/content/blog/`: blog posts.
- `src/content/pages/`: editable pages and homepage sections.
- `src/content/settings/global.json`: navigation, footer and contact settings.
