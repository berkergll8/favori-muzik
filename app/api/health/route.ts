export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export function GET() {
  const database = !!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) && !!(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN);
  const local = !process.env.VERCEL && process.env.ALLOW_LOCAL_DATABASE === 'true';
  const session = (process.env.SESSION_SECRET?.length || 0) >= 32;
  const admin = !!process.env.ADMIN_PASSWORD;
  return Response.json({ status: database && session && admin || local && session && admin ? 'ready' : 'setup_required', application: 'favori-muzik', databaseConfigured: database || local, sessionConfigured: session, adminConfigured: admin, storage: database ? 'redis' : local ? 'sqlite' : 'missing' }, { headers: { 'Cache-Control': 'no-store' } });
}
