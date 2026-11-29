import { findEntry, saveEntry, sameOrigin, visitor } from '@/lib/records';
import { normalizeTrack } from '@/lib/music.mjs';
export const runtime = 'nodejs';
export async function GET() {
  try { return Response.json({ entry: await findEntry(await visitor()) }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return Response.json({ error: 'Kayıt bağlantısı hazır değil. Lütfen daha sonra tekrar dene.' }, { status: 503 }); }
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({error: 'Geçersiz istek.'}, {status:403});
  try {
    const body = await request.json(); const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 60 || !Number.isSafeInteger(body.trackId)) return Response.json({error: 'Adını ve şarkını kontrol et.'}, {status:400});
    const id = await visitor(); const previous = await findEntry(id);
    if (previous) return Response.json({error:'Bu tarayıcıdan zaten katıldın.',entry:previous},{status:409});
    const upstream = await fetch(`https://itunes.apple.com/lookup?id=${body.trackId}&country=TR`, {signal:AbortSignal.timeout(10000)});
    if (!upstream.ok) throw new Error(); const data = await upstream.json(); const track = data.results?.[0] && normalizeTrack(data.results[0]);
    if (!track) return Response.json({error:'Şarkı doğrulanamadı.'},{status:400});
    const entry = {id,name,track,createdAt:new Date().toISOString()};
    if (!await saveEntry(entry)) return Response.json({error:'Bu tarayıcıdan zaten katıldın.'},{status:409});
    return Response.json({entry});
  } catch { return Response.json({error:'Kaydedilemedi. Lütfen yeniden dene.'},{status:503}); }
}
