# UniqueGiftNest

A clean rebuild of UniqueGiftNest.

## Stack

- Astro for the public storefront.
- Sveltia CMS for content management through GitHub.
- Cloudflare R2 for product and editorial media.
- Cloudflare Pages for static hosting.

The site is an affiliate catalog. Product calls to action lead to Zazzle; there is no cart, checkout, payment, or shipping system.

## Local development

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev
```

## Build

```sh
npm run check
npm run build
```

## Admin

The CMS interface is served at `/admin/`. Configure the GitHub backend and Cloudflare R2 values in `public/admin/config.yml` before using it.

The R2 secret access key is entered in the CMS interface and must never be committed to this repository.

## Cloudflare

The project is a static Astro build and can be deployed to Cloudflare Pages. The Cloudflare account, Pages project, R2 bucket permissions, public media URL, and CORS policy are configured separately by the site owner.

## Content

- `src/content/products/`: Zazzle affiliate products.
- `src/content/blog/`: blog posts.
- `src/content/pages/`: editable pages and homepage sections.
- `src/content/settings/`: site-wide navigation and footer settings.