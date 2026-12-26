// Only production Pages can call the existing Worker. Keep the original
// request URL and Origin intact for the Worker's CSRF and Turnstile checks.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (url.hostname !== 'maletalista.pages.dev' || !env.MALETA_API) {
      return new Response(JSON.stringify({error:'unavailable'}), {
        status:503, headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}
      });
    }
    return env.MALETA_API.fetch(request);
  }
};
