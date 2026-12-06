export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 307) return res;
    const loc = res.headers.get('location');
    if (!loc) return res;
    const from = new URL(request.url);
    const to = new URL(loc, from);
    if (to.pathname !== from.pathname + '/') return res;
    to.protocol = 'https:';
    to.host = from.host;
    to.search = from.search;
    return new Response(null, { status: 301, headers: { location: to.toString() } });
  },
};
