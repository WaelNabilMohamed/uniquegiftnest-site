# UniqueGiftNest

A lightweight affiliate-discovery website for personalized gifts. Visitors browse curated gift ideas and continue to Zazzle; this site does not process payments or manage orders.

## Content management

The repository is configured for [Pages CMS](https://app.pagescms.org/). Sign in with GitHub, install its GitHub App for this repository, then open this repository. The `.pages.yml` file exposes:

- Products: create, edit, activate/deactivate and delete gift listings.
- Website pages: edit the copy and SEO fields for the main collections and static pages.
- Blog posts: create and manage gift guides.
- Site settings: brand name, tagline, canonical site URL and contact email.

Changes are committed to GitHub by Pages CMS. Cloudflare Pages can deploy every commit automatically.

## Cloudflare Pages build settings

- Production branch: `main` after the MVP is reviewed and merged.
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Environment variable (optional): `SITE_URL` set to the public site origin. The default is `https://uniquegiftnest.pages.dev`.

The build creates the homepage, Shop, Wedding, Birthday, New Baby, About, Blog and Contact pages, plus `robots.txt` and `sitemap.xml`.

## Images

The free hosted Pages CMS setup stores uploaded media in `assets/uploads` in this repository. The site is prepared to serve images from that path. Cloudflare R2 is not yet connected: Pages CMS hosted cloud-storage integration requires its Pro plan. Do not enter R2 credentials into GitHub or commit secrets. A separate R2 upload integration must be deployed and tested before switching the media library.

## Affiliate links

Only HTTPS links on `zazzle.com` domains are rendered as product links. Add the tracked Zazzle self-promotion/affiliate URL in the product's `Zazzle affiliate URL` field. Products appear publicly only when `Active` is enabled.

## Local build

Requires Node.js 20 or newer:

```bash
npm run build
```

The generated website is written to `dist/`. The source content remains in `content/`.
