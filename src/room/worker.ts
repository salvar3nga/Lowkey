export default {
  fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/health') return new Response('ok');
    return new Response('Not found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
