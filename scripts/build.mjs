import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "dist");
const PLACEHOLDER = "/assets/images/gift-placeholder.svg";

const readJson = async (file, fallback = {}) => {
  try { return JSON.parse(await fs.readFile(file, "utf8")); }
  catch { return fallback; }
};
const settings = await readJson(path.join(ROOT, "content/settings.json"), {});
const SITE_URL = (process.env.SITE_URL || settings.site_url || "https://uniquegiftnest.pages.dev").replace(/\/$/, "");
const readCollection = async (dir) => {
  try {
    const names = (await fs.readdir(dir)).filter((name) => name.endsWith(".json")).sort();
    return Promise.all(names.map((name) => readJson(path.join(dir, name))));
  } catch { return []; }
};
const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const safeImage = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return PLACEHOLDER;
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.href : PLACEHOLDER;
  } catch { return PLACEHOLDER; }
};
const safeProductUrl = (value) => {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" && (url.hostname === "zazzle.com" || url.hostname.endsWith(".zazzle.com")) ? url.href : "";
  } catch { return ""; }
};
const slugify = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const mkdir = async (dir) => fs.mkdir(dir, { recursive: true });
const write = async (file, content) => {
  await mkdir(path.dirname(file));
  await fs.writeFile(file, content);
};

const pages = await readCollection(path.join(ROOT, "content/pages"));
const products = (await readCollection(path.join(ROOT, "content/products"))).filter((item) => item.active === true);
const posts = (await readCollection(path.join(ROOT, "content/blog"))).filter((item) => item.published === true);
const pageBySlug = new Map(pages.map((page) => [page.slug, page]));
const brand = esc(settings.brand || "UniqueGiftNest");
const tagline = esc(settings.tagline || "Personalized gifts made meaningful.");

await fs.rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
await fs.cp(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });

function productCard(product) {
  const title = esc(product.title || "Personalized gift");
  const image = esc(safeImage(product.image));
  const description = esc(product.description || "");
  const url = safeProductUrl(product.zazzle_url);
  const action = url
    ? `<a class="product-action" href="${esc(url)}" target="_blank" rel="sponsored noopener noreferrer">View on Zazzle <span aria-hidden="true">↗</span></a>`
    : `<span class="product-action muted">Link coming soon</span>`;
  return `<article class="product-card">
    <div class="product-image"><img src="${image}" alt="${title}" loading="lazy"></div>
    <div class="product-info"><h3>${title}</h3><p>${description}</p>${action}</div>
  </article>`;
}

function shell({ title, description, slug, content }) {
  const canonical = slug ? `${SITE_URL}/${slug}/` : `${SITE_URL}/`;
  const verification = settings.google_site_verification ? `<meta name="google-site-verification" content="${esc(settings.google_site_verification)}">` : "";
  const nav = [
    ["Shop", "/shop/"], ["Wedding", "/wedding/"], ["Birthday", "/birthday/"],
    ["New Baby", "/new-baby/"], ["About", "/about/"], ["Blog", "/blog/"], ["Contact", "/contact/"]
  ];
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(description || tagline)}">
  <meta name="theme-color" content="#6b4ce6">
  ${verification}
  <title>${esc(title)} | ${brand}</title>
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
  <header class="site-header">
    <a class="brand" href="/" aria-label="${brand} home"><span class="brand-mark">U</span><span>${brand}</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button>
    <nav id="main-nav" aria-label="Main navigation">${nav.map(([label, href]) => `<a href="${href}" ${slug === href.replaceAll("/", "") ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
  </header>
  <main>${content}</main>
  <footer>
    <a class="brand" href="/"><span class="brand-mark">U</span><span>${brand}</span></a>
    <p>${tagline}</p>
    <div class="footer-links"><a href="/about/">About</a><a href="/blog/">Blog</a><a href="/contact/">Contact</a></div>
    <small>© ${new Date().getFullYear()} ${brand}. Some links may be affiliate links.</small>
  </footer>
  <script>
    const toggle = document.querySelector(".menu-toggle");
    const navElement = document.querySelector("#main-nav");
    toggle?.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      navElement.classList.toggle("is-open", !open);
    });
  </script>
</body>
</html>`;
}

function productGrid(items) {
  if (!items.length) return `<div class="empty-state"><span class="empty-icon">✦</span><h3>Lovely finds are on their way</h3><p>We're curating thoughtful personalized gifts for this collection. Check back soon.</p></div>`;
  return `<div class="product-grid">${items.sort((a,b) => Number(b.sort_order || 0) - Number(a.sort_order || 0)).map(productCard).join("")}</div>`;
}

const categories = [
  { slug: "wedding", label: "Wedding", icon: "♡", text: "Celebrate their story with a personal touch." },
  { slug: "birthday", label: "Birthday", icon: "✷", text: "Make their day feel one of a kind." },
  { slug: "new-baby", label: "New Baby", icon: "☾", text: "Welcome a little one with something special." }
];

const homeProducts = products.filter((item) => item.featured);
const home = `
<section class="hero">
  <div class="hero-copy"><p class="eyebrow">Gifts with a personal touch</p>
    <h1>Make every gift feel <em>uniquely theirs.</em></h1>
    <p class="intro">Thoughtful personalized gifts for the moments that matter — chosen to make someone feel truly special.</p>
    <a class="button" href="/shop/">Explore gift ideas</a>
  </div>
  <div class="hero-art" aria-hidden="true"><div class="gift gift-one">♡</div><div class="gift gift-two">✦</div><div class="gift gift-three">U</div><span class="spark spark-one">✧</span><span class="spark spark-two">✦</span></div>
</section>
<section class="section" id="collections"><p class="eyebrow">Find the perfect occasion</p><h2>Gifts for life's lovely moments</h2>
  <div class="category-grid">${categories.map((item) => `<a class="category-card" href="/${item.slug}/"><span class="card-icon">${item.icon}</span><h3>${item.label} Gifts</h3><p>${item.text}</p><span class="card-link">Explore ${item.label.toLowerCase()} gifts →</span></a>`).join("")}</div>
</section>
<section class="section soft-section"><p class="eyebrow">Handpicked inspiration</p><h2>Featured personalized gifts</h2>${productGrid(homeProducts)}</section>
<section class="about-band"><div><p class="eyebrow">A little more meaningful</p><h2>Thoughtful finds. Personal memories.</h2></div><p>UniqueGiftNest helps you discover personalized gifts for the people and milestones you treasure. Browse our collections and find inspiration for your next meaningful surprise.</p></section>`;

await write(path.join(OUT, "index.html"), shell({ title: "Personalized Gifts Made Meaningful", description: "Discover thoughtful personalized gifts for weddings, birthdays and new babies.", slug: "", content: home }));

for (const slug of ["wedding", "birthday", "new-baby", "shop", "about", "contact"]) {
  const page = pageBySlug.get(slug) || { title: slug, heading: slug, intro: "", description: "" };
  const category = slug === "shop" ? null : categories.find((item) => item.slug === slug);
  const matching = category ? products.filter((item) => item.category === category.label) : products;
  const body = slug === "about"
    ? `<section class="page-hero"><p class="eyebrow">Our story</p><h1>${esc(page.heading || page.title)}</h1><p>${esc(page.intro || "")}</p></section><section class="prose"><p>${esc(page.body || "")}</p></section>`
    : slug === "contact"
      ? `<section class="page-hero"><p class="eyebrow">Say hello</p><h1>${esc(page.heading || page.title)}</h1><p>${esc(page.intro || "")}</p></section><section class="prose contact-panel"><p>${esc(page.body || "")}</p>${settings.contact_email ? `<a class="button" href="mailto:${esc(settings.contact_email)}">Email us</a>` : '<p class="muted">Contact email will be added soon.</p>'}</section>`
      : `<section class="page-hero"><p class="eyebrow">Thoughtful gifts for every moment</p><h1>${esc(page.heading || page.title)}</h1><p>${esc(page.intro || "")}</p></section><section class="section collection-section"><p class="section-intro">${esc(page.body || page.description || "")}</p>${productGrid(matching)}</section>`;
  const html = shell({ title: page.seo_title || page.title, description: page.seo_description || page.description, slug, content: body });
  const outDir = path.join(OUT, slug);
  await write(path.join(outDir, "index.html"), html);
}

const blogCards = posts.length ? `<div class="post-grid">${posts.map((post) => `<article class="post-card"><img src="${esc(safeImage(post.cover))}" alt="" loading="lazy"><div><p class="eyebrow">${esc(post.date || "")}</p><h2>${esc(post.title)}</h2><p>${esc(post.excerpt || "")}</p></div></article>`).join("")}</div>` : `<div class="empty-state"><span class="empty-icon">✧</span><h2>Gift guides are coming soon</h2><p>We're putting together inspiration to help you find the perfect personal touch.</p></div>`;
await write(path.join(OUT, "blog", "index.html"), shell({ title: "Gift Guides & Inspiration", description: "Gift guides and inspiration from UniqueGiftNest.", slug: "blog", content: `<section class="page-hero"><p class="eyebrow">Ideas worth sharing</p><h1>Gift Guides & Inspiration</h1><p>Thoughtful ideas for the moments that matter.</p></section><section class="section">${blogCards}</section>` }));

await write(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const sitemapPaths = ["", "shop/", "wedding/", "birthday/", "new-baby/", "about/", "blog/", "contact/"];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapPaths.map((p) => `  <url><loc>${SITE_URL}/${p}</loc></url>`).join("\n")}\n</urlset>\n`;
await write(path.join(OUT, "sitemap.xml"), sitemap);
console.log(`Built UniqueGiftNest: ${products.length} active products, ${pages.length} pages, ${posts.length} published posts.`);
