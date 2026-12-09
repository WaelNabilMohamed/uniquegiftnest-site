export async function onRequestGet({ params, env }) {
  if (!env.MEDIA_BUCKET) return new Response("Media storage is not configured.", { status: 503 });
  const key = Array.isArray(params.path) ? params.path.join("/") : String(params.path || "");
  if (!key || key.includes("..") || key.startsWith("/")) return new Response("Not found.", { status: 404 });
  const object = await env.MEDIA_BUCKET.get(key);
  if (!object) return new Response("Not found.", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("x-content-type-options", "nosniff");
  headers.set("content-security-policy", "default-src 'none'; sandbox");
  return new Response(object.body, { headers });
}
