export async function onRequest({ request, env, next }) {
  const canonicalHost = String(env.CANONICAL_HOST || "").trim().toLowerCase();
  if (canonicalHost) {
    if (!/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(canonicalHost) || canonicalHost.includes("..")) {
      return new Response("Invalid CANONICAL_HOST configuration.", { status: 500 });
    }
    const url = new URL(request.url);
    if (url.hostname.toLowerCase() !== canonicalHost) {
      url.protocol = "https:";
      url.hostname = canonicalHost;
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }
  }
  return next();
}
