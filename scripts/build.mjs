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
  try { const url = new URL(raw); return url.protocol === "https:" ? url.href : PLACEHOLDER; }
  catch { return PLACEHOLDER; }
};
const safeProductUrl = (value) => {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" && (url.hostname === "zazzle.com" || url.hostname.endsWith(".zazzle.com")) ? url.href : "";
  } catch { return ""; }
};
const safeLink = (value) => {
  try { const url = new URL(value); return ["https:", "mailto:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
};
const slugify = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const mkdir = async (dir) => fs.mkdir(dir, { recursive: true });
const write = async (file, content) => { await mkdir(path.dirname(file)); await fs.writeFile(file, content); };

// Small, safe Markdown subset for CMS text fields. Raw HTML is always escaped.
function renderText(value = "") {
  const source = String(value ?? "").replace(/\r\n?/g, "\n").trim();
  if (!source) return "";
  const inline = (line) => {
    let html = esc(line);
    html = html.replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (_, label, url) => {
      const safe = safeLink(url);
      return safe ? `<a href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label;
    });
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return html;
  };
  const blocks = source.split(/\n\s*\n/);
  return blocks.map((block) => {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return "";
    if (lines.every((line) => /^[-*] /.test(line))) return `<ul>${lines.map((line) => `<li>${inline(line.replace(/^[-*] /, ""))}</li>`).join("")}</ul>`;
    if (lines.every((line) => /^\d+\. /.test(line))) return `<ol>${lines.map((line) => `<li>${inline(line.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
    return lines.map((line) => {
      const heading = line.match(/^(#{1,3})\s+(.+)$/);
      return heading ? `<h${heading[1].length + 1}>${inline(heading[2])}</h${heading[1].length + 1}>` : `<p>${inline(line)}</p>`;
    }).join("");
  }).join("\n");
};

const pages = await readCollection(path.join(ROOT, "content/pages"));
const products = (await readCollection(path.join(ROOT, "content/products"))).filter((item) => item.active === true);
const posts = (await readCollection(path.join(ROOT, "content/blog"))).filter((item) => item.published === true);
const pageBySlug = new Map(pages.filter((page) => page.published !== false).map((page) => [page.slug, page]));
const brand = esc(settings.brand || "UniqueGiftNest");
const tagline = esc(settings.tagline || "Personalized gifts made meaningful.");

await fs.rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
await fs.cp(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
// Keep the private media uploader available as a Pages static route.
await fs.cp(path.join(ROOT, "admin"), path.join(OUT, "admin"), { recursive: true });

function productCard(product) {
  const title = esc(product.title || "Personalized gift");
  const image = esc(safeImage(product.image));
  const description = renderText(product.description || "");
  const url = safeProductUrl(product.zazzle_url);
  const action = url
    ? `<a class="product-action" href="${esc(url)}" target="_blank" rel="sponsored noopener noreferrer">View on Zazzle <span aria-hidden="true">↗</span></a>`
    : `<span class="product-action muted">Link coming soon</span>`;
  return `<article class="product-card">
    <div class="product-image"><img src="${image}" alt="${title}" loading="lazy"></div>
    <div class="product-info"><h3>${title}</h3><div class="product-description">${description}</div>${action}</div>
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
  return `<div class="product-grid">${[...items].sort((a,b) => Number(b.sort_order || 0) - Number(a.sort_order || 0)).map(productCard).join("")}</div>`;
}

const categories = [
  { slug: "wedding", label: "Wedding", icon: "♡", text: "Celebrate their story with a personal touch." },
  { slug: "birthday", label: "Birthday", icon: "✷", text: "Make their day feel one of a kind." },
  { slug: "new-baby", label: "New Baby", icon: "☾", text: "Welcome a little one with something special." }
];
const homeTitle = settings.home_heading || "Make every gift feel uniquely theirs.";
const homeIntro = settings.home_intro || "Thoughtful personalized gifts for the moments that matter — chosen to make someone feel truly special.";
const homeEyebrow = settings.home_eyebrow || "Gifts with a personal touch";
const homeAboutHeading = settings.home_about_heading || "Thoughtful finds. Personal memories.";
const homeAboutText = settings.home_about_text || "UniqueGiftNest helps you discover personalized gifts for the people and milestones you treasure. Browse our collections and find inspiration for your next meaningful surprise.";
const homeProducts = products.filter((item) => item.featured);
const home = `
<section class="hero">
  <div class="hero-copy"><p class="eyebrow">${esc(homeEyebrow)}</p>
    <h1>${esc(homeTitle)}</h1>
    <p class="intro">${esc(homeIntro)}</p>
    <a class="button" href="/shop/">Explore gift ideas</a>
  </div>
  <div class="hero-art" aria-hidden="true"><div class="gift gift-one">♡</div><div class="gift gift-two">✦</div><div class="gift gift-three">U</div><span class="spark spark-one">✧</span><span class="spark spark-two">✦</span></div>
</section>
<section class="section" id="collections"><p class="eyebrow">Find the perfect occasion</p><h2>Gifts for life's lovely moments</h2>
  <div class="category-grid">${categories.map((item) => `<a class="category-card" href="/${item.slug}/"><span class="card-icon">${item.icon}</span><h3>${item.label} Gifts</h3><p>${item.text}</p><span class="card-link">Explore ${item.label.toLowerCase()} gifts →</span></a>`).join("")}</div>
</section>
<section class="section soft-section"><p class="eyebrow">Handpicked inspiration</p><h2>Featured personalized gifts</h2>${productGrid(homeProducts)}</section>
<section class="about-band"><div><p class="eyebrow">A little more meaningful</p><h2>${esc(homeAboutHeading)}</h2></div><p>${esc(homeAboutText)}</p></section>`;
await write(path.join(OUT, "index.html"), shell({ title: settings.home_seo_title || "Personalized Gifts Made Meaningful", description: settings.home_seo_description || "Discover thoughtful personalized gifts for weddings, birthdays and new babies.", slug: "", content: home }));

for (const slug of ["wedding", "birthday", "new-baby", "shop", "about", "contact"]) {
  const page = pageBySlug.get(slug) || { title: slug, heading: slug, intro: "", description: "" };
  const category = slug === "shop" ? null : categories.find((item) => item.slug === slug);
  const matching = category ? products.filter((item) => item.category === category.label) : products;
  const body = slug === "about"
    ? `<section class="page-hero"><p class="eyebrow">Our story</p><h1>${esc(page.heading || page.title)}</h1><p>${esc(page.intro || "")}</p></section><section class="prose">${renderText(page.body || "")}</section>`
    : slug === "contact"
      ? `<section class="page-hero"><p class="eyebrow">Say hello</p><h1>${esc(page.heading || page.title)}</h1><p>${esc(page.intro || "")}</p></section><section class="prose contact-panel">${renderText(page.body || "")}${settings.contact_email ? `<a class="button" href="mailto:${esc(settings.contact_email)}">Email us</a>` : '<p class="muted">Contact email will be added soon.</p>'}</section>`
      : `<section class="page-hero"><p class="eyebrow">Thoughtful gifts for every moment</p><h1>${esc(page.heading || page.title)}</h1><p>${esc(page.intro || "")}</p></section><section class="section collection-section"><div class="section-intro">${renderText(page.body || page.description || "")}</div>${productGrid(matching)}</section>`;
  await write(path.join(OUT, slug, "index.html"), shell({ title: page.seo_title || page.title, description: page.seo_description || page.description, slug, content: body }));
}

const blogCards = posts.length ? `<div class="post-grid">${posts.map((post) => {
  const postSlug = slugify(post.slug || post.title);
  return `<article class="post-card"><a href="/blog/${esc(postSlug)}/"><img src="${esc(safeImage(post.cover))}" alt="" loading="lazy"><div><p class="eyebrow">${esc(post.date || "")}</p><h2>${esc(post.title)}</h2><p>${esc(post.excerpt || "")}</p><span class="card-link">Read more →</span></div></a></article>`;
}).join("")}</div>` : `<div class="empty-state"><span class="empty-icon">✧</span><h2>Gift guides are coming soon</h2><p>We're putting together inspiration to help you find the perfect personal touch.</p></div>`;
await write(path.join(OUT, "blog", "index.html"), shell({ title: "Gift Guides & Inspiration", description: "Gift guides and inspiration from UniqueGiftNest.", slug: "blog", content: `<section class="page-hero"><p class="eyebrow">Ideas worth sharing</p><h1>Gift Guides & Inspiration</h1><p>Thoughtful ideas for the moments that matter.</p></section><section class="section">${blogCards}</section>` }));

for (const post of posts) {
  const postSlug = slugify(post.slug || post.title);
  if (!postSlug) continue;
  const article = `<article class="article"><header class="page-hero"><p class="eyebrow">${esc(post.date || "Gift guide")}</p><h1>${esc(post.title)}</h1><p>${esc(post.excerpt || "")}</p></header>${post.cover ? `<img class="article-cover" src="${esc(safeImage(post.cover))}" alt="">` : ""}<div class="prose article-body">${renderText(post.body || "")}</div></article>`;
  await write(path.join(OUT, "blog", postSlug, "index.html"), shell({ title: post.seo_title || post.title, description: post.seo_description || post.excerpt, slug: `blog/${postSlug}`, content: article }));
}

await write(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const sitemapPaths = ["", "shop/", "wedding/", "birthday/", "new-baby/", "about/", "blog/", "contact/", ...posts.map((post) => `blog/${slugify(post.slug || post.title)}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(sitemapPaths)].map((p) => `  <url><loc>${SITE_URL}/${p}</loc></url>`).join("\n")}\n</urlset>\n`;
await write(path.join(OUT, "sitemap.xml"), sitemap);
console.log(`Built UniqueGiftNest: ${products.length} active products, ${pages.length} CMS pages, ${posts.length} published posts.`);
