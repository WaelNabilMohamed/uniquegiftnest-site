const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });

async function sign(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export async function onRequestPost({ request, env }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Invalid request origin." }, 403);
  if (!env.ADMIN_PASSWORD) return json({ error: "Admin password is not configured." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const supplied = String(body.password || "");
  const expected = String(env.ADMIN_PASSWORD);
  const a = new TextEncoder().encode(supplied);
  const b = new TextEncoder().encode(expected);
  let mismatch = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) mismatch |= (a[i] || 0) ^ (b[i] || 0);
  if (mismatch !== 0) return json({ error: "Incorrect password." }, 401);
  const expires = String(Math.floor(Date.now() / 1000) + 8 * 60 * 60);
  const token = expires + "." + await sign(expected, expires);
  return json({ ok: true }, 200, { "set-cookie": `ug_admin=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800` });
}

export async function onRequestDelete() {
  return new Response(null, { status: 204, headers: { "set-cookie": "ug_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" } });
}
