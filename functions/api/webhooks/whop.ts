// Bot Fight Mode on camadepilates.com challenges Whop's servers, so Whop posts to this route on
// camadepilates.pages.dev and it is passed on. The handler trusts nothing in the body: it looks the
// payment up at Whop before acting.
export const onRequestPost = async ({ request }: { request: Request }) => {
  const res = await fetch('https://convex-site.camadepilates.com/api/webhooks/whop', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: await request.text(),
  });
  return new Response(res.body, {
    status: res.status,
    headers: { 'content-type': res.headers.get('content-type') || 'application/json' },
  });
};
