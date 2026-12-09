const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

async function sign(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function authorized(request, secret) {
  if (!secret) return false;
  const token = (request.headers.get("cookie") || "").split(";").map(v => v.trim()).find(v => v.startsWith("ug_admin="))?.slice(9);
  if (!token) return false;
  const [expires, signature, extra] = token.split(".");
  if (extra || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  return signature === await sign(secret, expires);
}

function imageType(bytes) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return ["image/png", "png"];
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return ["image/jpeg", "jpg"];
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return ["image/webp", "webp"];
  if (bytes.length >= 6 && ["GIF87a", "GIF89a"].includes(String.fromCharCode(...bytes.slice(0, 6)))) return ["image/gif", "gif"];
  return null;
}

export async function onRequestPost({ request, env }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Invalid request origin." }, 403);
  if (!(await authorized(request, env.ADMIN_PASSWORD))) return json({ error: "Please sign in again." }, 401);
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 9 * 1024 * 1024) return json({ error: "Upload request is too large." }, 413);
  if (!env.MEDIA_BUCKET) return json({ error: "R2 binding MEDIA_BUCKET is not configured." }, 503);
  let form;
  try { form = await request.formData(); } catch { return json({ error: "Invalid upload." }, 400); }
  const file = form.get("file");
  if (!file || typeof file.arrayBuffer !== "function") return json({ error: "Choose an image first." }, 400);
  if (file.size < 1 || file.size > 8 * 1024 * 1024) return json({ error: "Images must be 8 MB or smaller." }, 413);
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const detected = imageType(bytes);
  if (!detected) return json({ error: "Supported formats: JPG, PNG, WEBP and GIF. SVG is not accepted." }, 415);
  const now = new Date();
  const key = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${detected[1]}`;
  await env.MEDIA_BUCKET.put(key, file.stream(), { httpMetadata: { contentType: detected[0], cacheControl: "public, max-age=31536000, immutable" }, customMetadata: { originalName: String(file.name || "image").slice(0, 120) } });
  return json({ ok: true, key, url: `/media/${key}` });
}
